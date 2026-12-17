interface Env {
  DB: D1Database;
  FILES: R2Bucket;
  ALLOWED_ORIGINS: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  REGISTRATION_ENABLED?: string;
}
type User = { id:string; email:string; display_name:string };
const headers = { "content-type":"application/json; charset=utf-8", "cache-control":"no-store" };
const encoder = new TextEncoder();
const maxBody = 64_000;
const response = (body:unknown,status=200) => new Response(JSON.stringify(body),{status,headers});
const id = () => crypto.randomUUID();
const b64 = (bytes:Uint8Array) => {
  let raw=""; bytes.forEach(b=>raw+=String.fromCharCode(b));
  return btoa(raw).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
};
async function digest(value:string) {
  const result=await crypto.subtle.digest("SHA-256",encoder.encode(value));
  return b64(new Uint8Array(result));
}
async function derive(password:string,salt:string) {
  const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(atob(salt.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(salt.length/4)*4,"=")),c=>c.charCodeAt(0)),iterations:310000,hash:"SHA-256"},key,256);
  return b64(new Uint8Array(bits));
}
async function body(request:Request):Promise<Record<string,unknown>> {
  const text=await request.text();
  if(text.length>maxBody) throw new Error("too_large");
  const value=JSON.parse(text);
  if(!value||typeof value!=="object"||Array.isArray(value)) throw new Error("invalid");
  return value as Record<string,unknown>;
}
const str=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
const emailOk=(v:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<=254;
async function limited(db:D1Database,key:string,max:number,seconds:number) {
  const now=Math.floor(Date.now()/1000);
  const row=await db.prepare("SELECT count,window_started_at FROM auth_rate_limits WHERE key=?").bind(key).first<{count:number;window_started_at:number}>();
  if(!row||now-row.window_started_at>=seconds) {
    await db.prepare("INSERT INTO auth_rate_limits(key,count,window_started_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=1,window_started_at=excluded.window_started_at").bind(key,now).run();
    return true;
  }
  if(row.count>=max)return false;
  await db.prepare("UPDATE auth_rate_limits SET count=count+1 WHERE key=?").bind(key).run();
  return true;
}
async function session(userId:string,env:Env) {
  const token=b64(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime('now','+14 days'))").bind(id(),userId,await digest(token)).run();
  return token;
}
async function authenticate(request:Request,env:Env) {
  const token=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
  if(!token||token.length>256)return null;
  return env.DB.prepare("SELECT u.id,u.email,u.display_name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now')").bind(await digest(token)).first<User>();
}
async function route(request:Request,env:Env):Promise<Response> {
  const url=new URL(request.url), path=url.pathname.replace(/\/$/,"")||"/";
  if(request.method==="GET"&&path==="/health")return response({ok:true,service:"learninghub-api"});
  if(request.method==="POST"&&path==="/auth/register") {
    if(env.REGISTRATION_ENABLED!=="true")return response({error:"O cadastro está temporariamente desativado enquanto a plataforma passa por revisão de segurança e privacidade."},403);
    let data:Record<string,unknown>; try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    const email=str(data.email,254).toLowerCase(),name=str(data.name,70),password=typeof data.password==="string"?data.password:"";
    if(!emailOk(email)||name.length<2||password.length<12||password.length>128)return response({error:"Informe nome, e-mail válido e senha com pelo menos 12 caracteres."},400);
    if(!await limited(env.DB,"reg:"+await digest(email),5,3600))return response({error:"Muitas tentativas. Tente mais tarde."},429);
    const salt=b64(crypto.getRandomValues(new Uint8Array(16))),hash=await derive(password,salt),userId=id();
    try{await env.DB.prepare("INSERT INTO users(id,email,display_name,password_hash,password_salt) VALUES(?,?,?,?,?)").bind(userId,email,name,hash,salt).run()}
    catch{return response({error:"Não foi possível criar a conta. Verifique se o e-mail já está cadastrado."},409)}
    return response({token:await session(userId,env),user:{id:userId,email,name}},201);
  }
  if(request.method==="POST"&&path==="/auth/login") {
    let data:Record<string,unknown>;try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    const email=str(data.email,254).toLowerCase(),password=typeof data.password==="string"?data.password:"";
    if(!emailOk(email)||!password||password.length>128)return response({error:"E-mail ou senha inválidos."},400);
    if(!await limited(env.DB,"login:"+await digest(email),8,900))return response({error:"Muitas tentativas. Aguarde antes de tentar novamente."},429);
    const found=await env.DB.prepare("SELECT id,email,display_name,password_hash,password_salt FROM users WHERE email=?").bind(email).first<User&{password_hash:string;password_salt:string}>();
    if(!found||await derive(password,found.password_salt)!==found.password_hash)return response({error:"E-mail ou senha inválidos."},401);
    return response({token:await session(found.id,env),user:{id:found.id,email:found.email,name:found.display_name}});
  }
  if(request.method==="POST"&&path==="/auth/logout") {
    const token=request.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");
    if(token)await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await digest(token)).run();
    return response({ok:true});
  }
  const user=await authenticate(request,env);
  if(!user)return response({error:"Sessão inválida ou expirada."},401);
  if(request.method==="GET"&&path==="/auth/me")return response({user:{id:user.id,email:user.email,name:user.display_name}});
  if(path==="/sync"&&request.method==="GET") {
    const [tasks,materials]=await Promise.all([
      env.DB.prepare("SELECT id,title,subject,due,done FROM tasks WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all(),
      env.DB.prepare("SELECT id,title,body,created_at FROM materials WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all()
    ]);
    return response({tasks:tasks.results.map((t:any)=>({...t,done:Boolean(t.done)})),materials:materials.results});
  }
  if(path==="/sync"&&request.method==="PUT") {
    let data:Record<string,unknown>;try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    const tasks=Array.isArray(data.tasks)?data.tasks.slice(0,300):[];
    const materials=Array.isArray(data.materials)?data.materials.slice(0,300):[];
    if(tasks.some((t:any)=>!t||typeof t.title!=="string"||typeof t.subject!=="string"||typeof t.due!=="string"||typeof t.done!=="boolean")||
       materials.some((m:any)=>!m||typeof m.title!=="string"||typeof (m.text??m.body)!=="string"))return response({error:"Formato de sincronização inválido."},400);
    const statements:D1PreparedStatement[]=[
      env.DB.prepare("DELETE FROM tasks WHERE user_id=?").bind(user.id),
      env.DB.prepare("DELETE FROM materials WHERE user_id=?").bind(user.id)
    ];
    for(const t of tasks)statements.push(env.DB.prepare("INSERT INTO tasks(id,user_id,title,subject,due,done) VALUES(?,?,?,?,?,?)").bind(str(t.id,80)||id(),user.id,str(t.title,180),str(t.subject,80),str(t.due,40),t.done?1:0));
    for(const m of materials)statements.push(env.DB.prepare("INSERT INTO materials(id,user_id,title,body) VALUES(?,?,?,?)").bind(str(m.id,80)||id(),user.id,str(m.title,180),str(m.text??m.body,20000)));
    await env.DB.batch(statements);
    return response({ok:true});
  }
  if(request.method==="DELETE"&&path==="/account") {
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(user.id).run();
    return response({ok:true});
  }
  if(path==="/tasks"&&request.method==="GET") {
    const result=await env.DB.prepare("SELECT id,title,subject,due,done,created_at FROM tasks WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
    return response({tasks:result.results.map((t:any)=>({...t,done:Boolean(t.done)}))});
  }
  if(path==="/tasks"&&request.method==="POST") {
    let data:Record<string,unknown>;try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    const title=str(data.title,180),subject=str(data.subject,80),due=str(data.due,40);
    if(!title||!subject||!due)return response({error:"Título, disciplina e prazo são obrigatórios."},400);
    const taskId=id();await env.DB.prepare("INSERT INTO tasks(id,user_id,title,subject,due) VALUES(?,?,?,?,?)").bind(taskId,user.id,title,subject,due).run();
    return response({task:{id:taskId,title,subject,due,done:false}},201);
  }
  const task=path.match(/^\/tasks\/([\w-]+)$/);
  if(task&&request.method==="PATCH") {
    let data:Record<string,unknown>;try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    if(typeof data.done!=="boolean")return response({error:"Estado inválido."},400);
    const result=await env.DB.prepare("UPDATE tasks SET done=?,updated_at=datetime('now') WHERE id=? AND user_id=?").bind(data.done?1:0,task[1],user.id).run();
    return result.meta.changes?response({ok:true}):response({error:"Tarefa não encontrada."},404);
  }
  if(task&&request.method==="DELETE") {
    const result=await env.DB.prepare("DELETE FROM tasks WHERE id=? AND user_id=?").bind(task[1],user.id).run();
    return result.meta.changes?response({ok:true}):response({error:"Tarefa não encontrada."},404);
  }
  if(path==="/materials"&&request.method==="GET") {
    const result=await env.DB.prepare("SELECT id,title,body,created_at FROM materials WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
    return response({materials:result.results});
  }
  if(path==="/materials"&&request.method==="POST") {
    let data:Record<string,unknown>;try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    const title=str(data.title,180),content=str(data.body,20000);
    if(!title||!content)return response({error:"Título e conteúdo são obrigatórios."},400);
    const materialId=id();await env.DB.prepare("INSERT INTO materials(id,user_id,title,body) VALUES(?,?,?,?)").bind(materialId,user.id,title,content).run();
    return response({material:{id:materialId,title,body:content}},201);
  }
  const material=path.match(/^\/materials\/([\w-]+)$/);
  if(material&&request.method==="DELETE") {
    const result=await env.DB.prepare("DELETE FROM materials WHERE id=? AND user_id=?").bind(material[1],user.id).run();
    return result.meta.changes?response({ok:true}):response({error:"Material não encontrado."},404);
  }
  if(path==="/tutor"&&request.method==="POST") {
    if(!env.AI_API_KEY)return response({error:"Tutor de IA ainda não configurado no servidor."},503);
    let data:Record<string,unknown>;try{data=await body(request)}catch{return response({error:"Dados inválidos."},400)}
    const message=str(data.message,5000);if(!message)return response({error:"Escreva sua dúvida."},400);
    if(!await limited(env.DB,"tutor:"+user.id,20,3600))return response({error:"Limite de mensagens atingido. Tente mais tarde."},429);
    const upstream=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+env.AI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.AI_MODEL||"llama-3.3-70b-versatile",temperature:0.4,max_tokens:700,messages:[{role:"system",content:"Você é um tutor educacional para estudantes do 9º ano e Ensino Médio. Use português brasileiro claro e adequado à idade. Oriente o raciocínio com perguntas e pistas graduais. Não solicite dados pessoais ou sensíveis. Se não souber, diga."},{role:"user",content:message}]})});
    if(!upstream.ok)return response({error:"O tutor não conseguiu responder agora."},502);
    const result=await upstream.json() as {choices?:{message?:{content?:string}}[]};
    const answer=result.choices?.[0]?.message?.content;
    return typeof answer==="string"?response({answer}):response({error:"Resposta inválida do tutor."},502);
  }
  return response({error:"Rota não encontrada."},404);
}
export default {
  async fetch(request:Request,env:Env):Promise<Response> {
    const origin=request.headers.get("Origin")||"";
    const allowed=(env.ALLOWED_ORIGINS||"").split(",").map(v=>v.trim()).filter(Boolean);
    if(origin&&!allowed.includes(origin))return response({error:"Origem não autorizada."},403);
    const cors=new Headers({"Access-Control-Allow-Methods":"GET,POST,PATCH,DELETE,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization","Access-Control-Max-Age":"86400","Vary":"Origin"});
    if(origin)cors.set("Access-Control-Allow-Origin",origin);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
    try{
      const result=await route(request,env);
      cors.forEach((v,k)=>result.headers.set(k,v));
      return result;
    }catch(error){
      console.error("API failure",error instanceof Error?error.message:"unknown");
      const result=response({error:"Erro interno. Tente novamente."},500);
      cors.forEach((v,k)=>result.headers.set(k,v));
      return result;
    }
  }
};
