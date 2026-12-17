"use client";

import { FormEvent, useEffect, useState } from "react";
import { BookOpen, LockKeyhole, Mail, UserRound, ArrowRight, ShieldCheck } from "lucide-react";
import { apiConfigured, apiRequest, getSessionToken, setSessionToken } from "@/lib/api";

type User = { id:string; email:string; name:string };
type AuthResponse = { token:string; user:User };

export default function AuthGate({children}:{children:React.ReactNode}) {
  const [ready,setReady]=useState(false);
  const [user,setUser]=useState<User|null>(null);
  const [mode,setMode]=useState<"login"|"register">("login");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [demo,setDemo]=useState(false);
  const configured=apiConfigured();

  useEffect(()=>{
    const token=getSessionToken();
    if(!configured||!token){setReady(true);return;}
    apiRequest<{user:User}>("/auth/me").then(r=>setUser(r.user)).catch(()=>setSessionToken(null)).finally(()=>setReady(true));
  },[configured]);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");
    try{
      const result=await apiRequest<AuthResponse>(mode==="login"?"/auth/login":"/auth/register",{
        method:"POST",body:JSON.stringify({email,name,password})
      });
      setSessionToken(result.token);setUser(result.user);
    }catch(e){setError(e instanceof Error?e.message:"Não foi possível entrar.");}
    finally{setBusy(false);}
  }
  if(!ready)return <div className="auth-loading">Preparando seu espaço de estudos…</div>;
  if(user||demo)return <>{children}<button className="session-exit" onClick={()=>{setSessionToken(null);setUser(null);setDemo(false);}}>Sair</button></>;
  return <main className="auth-screen">
    <section className="auth-card">
      <a className="brand auth-brand" href="#"><span className="brand-symbol">L</span><span>learning<span>hub</span></span></a>
      <div className="auth-heading"><span className="panel-kicker">SEU ESPAÇO DE APRENDIZAGEM</span><h1>{configured?(mode==="login"?"Que bom ter você de volta.":"Crie seu acesso."):"O LearningHub está em preparação."}</h1><p>{configured?"Entre para acessar suas tarefas e materiais em diferentes sessões.":"A interface pode ser explorada em modo demonstração. O acesso com conta será ativado após a configuração dos serviços."}</p></div>
      {configured?<form onSubmit={submit} className="auth-form">
        {mode==="register"&&<label><span><UserRound size={15}/> Nome</span><input required minLength={2} maxLength={70} value={name} onChange={e=>setName(e.target.value)} placeholder="Como devemos chamar você?"/></label>}
        <label><span><Mail size={15}/> E-mail</span><input required type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@exemplo.com"/></label>
        <label><span><LockKeyhole size={15}/> Senha</span><input required type="password" minLength={mode==="register"?12:1} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==="register"?"Pelo menos 12 caracteres":"Sua senha"}/></label>
        {error&&<p className="auth-error">{error}</p>}
        <button className="primary-btn auth-submit" disabled={busy}>{busy?"Aguarde…":mode==="login"?"Entrar":"Criar conta"} <ArrowRight size={16}/></button>
        <button type="button" className="auth-switch" onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}}>{mode==="login"?"Ainda não tem conta? Criar acesso":"Já tem uma conta? Entrar"}</button>
      </form>:<button className="primary-btn auth-submit" onClick={()=>setDemo(true)}>Explorar demonstração <ArrowRight size={16}/></button>}
      <div className="auth-foot"><ShieldCheck size={16}/><span>Não use informações pessoais sensíveis nesta versão. O cadastro público deve permanecer desativado até a revisão de privacidade e proteção de estudantes.</span></div>
      <div className="auth-brand-foot"><BookOpen size={14}/> Aprender com direção e propósito.</div>
    </section>
  </main>;
}
