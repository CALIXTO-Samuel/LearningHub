"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, BookOpen, Brain, CalendarDays, Check, CheckCircle2,
  ChevronRight, FileText, Flame, Home,
  Library, Menu, MessageCircle, Plus, Search, Send, Settings, Sparkles,
  Target, Trash2, Trophy, X, Zap
} from "lucide-react";

import AuthGate from "@/components/AuthGate";
import { apiRequest, getSessionToken } from "@/lib/api";

type Task = { id: string; title: string; subject: string; due: string; done: boolean };
type Flashcard = { id: string; front: string; back: string; subject: string };

const initialTasks: Task[] = [
  { id: "a1", title: "Revisar equações do 2º grau", subject: "Matemática", due: "Hoje", done: false },
  { id: "a2", title: "Ler capítulo sobre células", subject: "Biologia", due: "Hoje", done: false },
  { id: "a3", title: "Finalizar resumo de História", subject: "História", due: "Amanhã", done: true },
];

const initialCards: Flashcard[] = [
  { id: "f1", front: "O que é uma célula?", back: "A menor unidade estrutural e funcional dos seres vivos.", subject: "Biologia" },
  { id: "f2", front: "Qual é a fórmula de Bhaskara?", back: "x = (-b ± √Δ) / 2a, com Δ = b² - 4ac.", subject: "Matemática" },
];

const navigation = [
  { id: "inicio", label: "Visão geral", icon: Home, group: "ESPAÇO DE ESTUDO" },
  { id: "agenda", label: "Organização", icon: CalendarDays, group: "ESPAÇO DE ESTUDO" },
  { id: "materiais", label: "Meus materiais", icon: Library, group: "ESPAÇO DE ESTUDO" },
  { id: "tutor", label: "Tutor de estudos", icon: MessageCircle, group: "APRENDIZAGEM" },
  { id: "praticar", label: "Praticar", icon: Brain, group: "APRENDIZAGEM" },
  { id: "revisar", label: "Revisão", icon: BookOpen, group: "APRENDIZAGEM" },
  { id: "progresso", label: "Meu progresso", icon: Activity, group: "ACOMPANHAMENTO" },
];

const quiz = [
  { subject: "Matemática", question: "Se x² = 49 e x é positivo, qual é o valor de x?", options: ["6", "7", "8", "9"], answer: 1, explanation: "A raiz quadrada positiva de 49 é 7, pois 7 × 7 = 49." },
  { subject: "Biologia", question: "Qual estrutura controla a entrada e a saída de substâncias da célula?", options: ["Núcleo", "Ribossomo", "Membrana plasmática", "Citoplasma"], answer: 2, explanation: "A membrana plasmática delimita a célula e regula as trocas com o meio." },
  { subject: "História", question: "Qual ideia está associada ao Iluminismo?", options: ["Valorização da razão", "Defesa do absolutismo", "Rejeição da ciência", "Poder político sem limites"], answer: 0, explanation: "O Iluminismo valorizava a razão, o conhecimento e a crítica às estruturas tradicionais." },
];

function readStored<T,>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}

function LearningDashboard() {
  const [active, setActive] = useState("inicio");
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [cards, setCards] = useState<Flashcard[]>(initialCards);
  const [loaded, setLoaded] = useState(false);
  const [remoteReady, setRemoteReady] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [newSubject, setNewSubject] = useState("Matemática");
  const [newDue, setNewDue] = useState("Hoje");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialText, setMaterialText] = useState("");
  const [materials, setMaterials] = useState<{id:string;title:string;text:string;date:string}[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [topic, setTopic] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chat, setChat] = useState<{role:"assistant"|"user";text:string}[]>([
    { role: "assistant", text: "Olá! Posso ajudar a organizar seu estudo. A conexão com o tutor de IA será ativada quando o serviço de IA for configurado. Enquanto isso, posso ajudar você a preparar uma boa pergunta de estudo." }
  ]);
  const [mobileNav, setMobileNav] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      const localTasks = readStored("lh-tasks", initialTasks);
      const localMaterials = readStored("lh-materials", []);
      setTasks(localTasks);
      setCards(readStored("lh-cards", initialCards));
      setMaterials(localMaterials);
      setAnswers(readStored("lh-answers", []));
      if (getSessionToken()) {
        try {
          const remote = await apiRequest<{tasks:Task[];materials:{id:string;title:string;body:string;created_at:string}[]}>("/sync");
          if (!cancelled) {
            setTasks(remote.tasks);
            setMaterials(remote.materials.map(m => ({id:m.id,title:m.title,text:m.body,date:new Date(m.created_at+"Z").toLocaleDateString("pt-BR")})));
          }
        } catch { /* Mantém os dados locais se a API estiver temporariamente indisponível. */ }
      }
      if (!cancelled) {
        setLoaded(true);
        setRemoteReady(Boolean(getSessionToken()));
      }
    }
    void loadData();
    return () => { cancelled = true; };
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem("lh-tasks", JSON.stringify(tasks)); }, [tasks, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("lh-cards", JSON.stringify(cards)); }, [cards, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("lh-materials", JSON.stringify(materials)); }, [materials, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("lh-answers", JSON.stringify(answers)); }, [answers, loaded]);
  useEffect(() => {
    if (loaded && remoteReady && getSessionToken()) {
      void apiRequest("/sync", { method: "PUT", body: JSON.stringify({ tasks, materials }) }).catch(() => {
        // A cópia local permanece disponível se a conexão cair.
      });
    }
  }, [tasks, materials, loaded, remoteReady]);

  const doneCount = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(doneCount / tasks.length * 100) : 0;
  const currentQuestion = quiz[questionIndex];
  const filteredMaterials = useMemo(() => materials.filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase())), [materials, searchTerm]);
  const currentNav = navigation.find(n => n.id === active)?.label ?? "Visão geral";

  function addTask() {
    if (!newTask.trim()) return;
    setTasks(old => [{ id: crypto.randomUUID(), title: newTask.trim(), subject: newSubject, due: newDue, done: false }, ...old]);
    setNewTask(""); setShowTaskForm(false);
  }
  function saveMaterial() {
    if (!materialTitle.trim() || !materialText.trim()) return;
    setMaterials(old => [{ id: crypto.randomUUID(), title: materialTitle.trim(), text: materialText.trim(), date: new Date().toLocaleDateString("pt-BR") }, ...old]);
    setMaterialTitle(""); setMaterialText("");
  }
  function answerQuestion() {
    if (selected === null || revealed) return;
    setAnswers(old => [...old, selected === currentQuestion.answer]);
    setRevealed(true);
  }
  function nextQuestion() {
    setQuestionIndex(i => (i + 1) % quiz.length);
    setSelected(null); setRevealed(false);
  }
  async function sendTutorMessage() {
    const message = chatInput.trim();
    if (!message) return;
    setChat(old => [...old, { role: "user", text: message }]);
    setChatInput("");
    if (!getSessionToken()) {
      setChat(old => [...old, { role:"assistant", text:"O tutor com inteligência artificial exige uma conta conectada e a configuração do serviço no servidor. Nesta demonstração, você pode explorar as questões e os cartões de revisão." }]);
      return;
    }
    try {
      const result = await apiRequest<{answer:string}>("/tutor", { method:"POST", body:JSON.stringify({message}) });
      setChat(old => [...old, { role:"assistant", text:result.answer }]);
    } catch (error) {
      const explanation = error instanceof Error ? error.message : "O tutor não está disponível agora.";
      setChat(old => [...old, { role:"assistant", text:explanation + " Você ainda pode usar as áreas de prática e revisão." }]);
    }
  }

  const pageTitle = active === "inicio" ? "Seu espaço de aprendizagem" : currentNav;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <a className="brand" href="#"><span className="brand-symbol">L</span><span>learning<span>hub</span></span></a>
        <div className="profile-mini"><div className="avatar">E</div><div><strong>Estudante</strong><small>9º ano · Ensino Fundamental</small></div><ChevronRight size={15}/></div>
        {["ESPAÇO DE ESTUDO","APRENDIZAGEM","ACOMPANHAMENTO"].map(group => <div className="nav-group" key={group}><p>{group}</p>{navigation.filter(n => n.group === group).map(item => <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => {setActive(item.id);setMobileNav(false);}}><item.icon size={18}/><span>{item.label}</span>{item.id === "agenda" && tasks.some(t=>!t.done) ? <i>{tasks.filter(t=>!t.done).length}</i> : null}</button>)}</div>)}
        <div className="sidebar-bottom"><div className="sidebar-tip"><Sparkles size={17}/><strong>Aprender é um processo.</strong><p>Pequenos avanços, todos os dias, constroem grandes resultados.</p></div><button className="nav-item" onClick={() => setActive("config")}><Settings size={18}/>Configurações</button><small>LEARNINGHUB · VERSÃO 0.2.0</small></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" aria-label="Fechar menu" onClick={()=>setMobileNav(false)}/>}
      <main className="main-area">
        <header className="main-header"><button className="mobile-menu" onClick={()=>setMobileNav(true)} aria-label="Abrir menu"><Menu/></button><div><span className="breadcrumb">LEARNINGHUB <ChevronRight size={13}/> {currentNav.toUpperCase()}</span><h1>{pageTitle}</h1></div><div className="header-actions"><span className="date-label"><CalendarDays size={15}/> {new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long"})}</span><div className="avatar avatar-header">E</div></div></header>

        {active === "inicio" && <div className="content">
          <section className="welcome-panel"><div><span className="welcome-kicker">SEU PRÓXIMO PASSO COMEÇA AQUI</span><h2>Estude com clareza.<br/><em>Avance no seu ritmo.</em></h2><p>Um lugar para organizar suas atividades, aprender novos conteúdos e acompanhar sua evolução.</p><button className="primary-btn" onClick={()=>setActive("praticar")}>Começar a praticar <ArrowRight size={16}/></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="book-illustration"><BookOpen size={62}/><Sparkles className="spark spark-one"/><Sparkles className="spark spark-two"/></div><div className="art-tag"><Zap size={14}/> Aprendizado contínuo</div></div></section>
          <div className="stats-grid"><div className="stat-card"><div className="stat-icon green"><Target/></div><span>Tarefas concluídas</span><strong>{doneCount}<small>/{tasks.length}</small></strong><div className="mini-progress"><i style={{width:progress+"%"}}/></div></div><div className="stat-card"><div className="stat-icon blue"><Flame/></div><span>Sequência de estudos</span><strong>— <small>dias</small></strong><p className="stat-foot">Será calculada com o histórico de sessões.</p></div><div className="stat-card"><div className="stat-icon amber"><Trophy/></div><span>Habilidades dominadas</span><strong>—</strong><p className="stat-foot">Aguardando atividades avaliadas.</p></div></div>
          <div className="dashboard-grid"><section className="panel task-panel"><div className="panel-heading"><div><span className="panel-kicker">PLANEJAMENTO</span><h3>Suas próximas tarefas</h3></div><button className="text-btn" onClick={()=>setActive("agenda")}>Ver organização <ArrowRight size={14}/></button></div><div className="task-list">{tasks.slice(0,4).map(task=><div className="task-row" key={task.id}><button className={`task-check ${task.done?"checked":""}`} onClick={()=>setTasks(old=>old.map(t=>t.id===task.id?{...t,done:!t.done}:t))} aria-label={task.done?"Marcar como pendente":"Concluir tarefa"}>{task.done&&<Check size={13}/>}</button><div className="task-info"><strong className={task.done?"task-done":""}>{task.title}</strong><span>{task.subject}</span></div><span className="task-due">{task.due}</span></div>)}</div><button className="add-inline" onClick={()=>{setActive("agenda");setShowTaskForm(true)}}><Plus size={15}/> Adicionar tarefa</button></section><section className="panel quick-panel"><div className="panel-heading"><div><span className="panel-kicker">ACESSO RÁPIDO</span><h3>O que vamos fazer?</h3></div></div><div className="quick-actions"><button onClick={()=>setActive("tutor")}><span className="quick-icon lilac"><MessageCircle/></span><span><strong>Tirar uma dúvida</strong><small>Organize sua pergunta</small></span><ChevronRight/></button><button onClick={()=>setActive("praticar")}><span className="quick-icon mint"><Brain/></span><span><strong>Resolver exercícios</strong><small>Pratique por assunto</small></span><ChevronRight/></button><button onClick={()=>setActive("materiais")}><span className="quick-icon peach"><FileText/></span><span><strong>Adicionar material</strong><small>Guarde suas anotações</small></span><ChevronRight/></button></div></section></div>
          <div className="bottom-note"><Sparkles size={17}/><span><strong>Seu progresso é mais do que uma nota.</strong> O LearningHub vai conectar suas atividades, tentativas e revisões para ajudar você a entender o que já domina e o que merece atenção.</span></div>
        </div>}

        {active === "agenda" && <div className="content"><div className="page-intro"><p>Organize compromissos e acompanhe o que precisa ser feito. Suas alterações ficam salvas neste navegador.</p><button className="primary-btn" onClick={()=>setShowTaskForm(v=>!v)}><Plus size={16}/> Nova tarefa</button></div>{showTaskForm&&<section className="panel form-panel"><h3>Adicionar tarefa</h3><div className="form-grid"><label>O que precisa fazer?<input value={newTask} onChange={e=>setNewTask(e.target.value)} placeholder="Ex.: estudar frações"/></label><label>Disciplina<select value={newSubject} onChange={e=>setNewSubject(e.target.value)}>{["Matemática","Português","Biologia","História","Geografia","Física","Química","Inglês","Outra"].map(s=><option key={s}>{s}</option>)}</select></label><label>Quando?<select value={newDue} onChange={e=>setNewDue(e.target.value)}><option>Hoje</option><option>Amanhã</option><option>Esta semana</option><option>Sem data</option></select></label></div><div className="form-actions"><button className="secondary-btn" onClick={()=>setShowTaskForm(false)}>Cancelar</button><button className="primary-btn" onClick={addTask}>Salvar tarefa</button></div></section>}<section className="panel"><div className="panel-heading"><div><span className="panel-kicker">LISTA DE ATIVIDADES</span><h3>{tasks.length} tarefas · {doneCount} concluídas</h3></div><span className="completion-pill">{progress}% concluído</span></div><div className="task-list task-list-large">{tasks.map(task=><div className="task-row" key={task.id}><button className={`task-check ${task.done?"checked":""}`} onClick={()=>setTasks(old=>old.map(t=>t.id===task.id?{...t,done:!t.done}:t))}>{task.done&&<Check size={13}/>}</button><div className="task-info"><strong className={task.done?"task-done":""}>{task.title}</strong><span>{task.subject}</span></div><span className="task-due">{task.due}</span><button className="icon-btn danger" aria-label="Excluir tarefa" onClick={()=>setTasks(old=>old.filter(t=>t.id!==task.id))}><Trash2 size={16}/></button></div>)}</div>{tasks.length===0&&<div className="empty-state"><CalendarDays/><strong>Nenhuma tarefa por aqui.</strong><p>Adicione uma atividade para começar a organizar seus estudos.</p></div>}</section></div>}

        {active === "materiais" && <div className="content"><div className="page-intro"><p>Reúna anotações e conteúdos importantes em uma biblioteca de estudos pessoal.</p></div><div className="dashboard-grid materials-grid"><section className="panel"><div className="panel-heading"><div><span className="panel-kicker">NOVA ANOTAÇÃO</span><h3>Guardar um conteúdo</h3></div><FileText/></div><label className="field-label">Título<input value={materialTitle} onChange={e=>setMaterialTitle(e.target.value)} placeholder="Ex.: Resumo — Revolução Industrial"/></label><label className="field-label">Conteúdo<textarea rows={7} value={materialText} onChange={e=>setMaterialText(e.target.value)} placeholder="Escreva suas anotações, conceitos ou dúvidas..."/></label><button className="primary-btn full-btn" onClick={saveMaterial}><Plus size={16}/> Salvar na biblioteca</button></section><section className="panel"><div className="panel-heading"><div><span className="panel-kicker">SUA BIBLIOTECA</span><h3>Materiais salvos</h3></div><span className="completion-pill">{materials.length} itens</span></div><div className="search-box"><Search size={16}/><input value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder="Buscar material"/></div><div className="material-list">{filteredMaterials.map(m=><article className="material-item" key={m.id}><div className="material-icon"><FileText/></div><div><strong>{m.title}</strong><small>Salvo em {m.date}</small><p>{m.text}</p></div><button className="icon-btn danger" onClick={()=>setMaterials(old=>old.filter(x=>x.id!==m.id))} aria-label="Excluir material"><Trash2 size={15}/></button></article>)}{filteredMaterials.length===0&&<div className="empty-state"><Library/><strong>Sua biblioteca está esperando.</strong><p>Salve a primeira anotação para encontrá-la aqui.</p></div>}</div></section></div><p className="privacy-hint">Protótipo: os materiais ficam salvos apenas no armazenamento local deste navegador. Ainda não há sincronização entre dispositivos.</p></div>}

        {active === "praticar" && <div className="content"><div className="page-intro"><p>Questões demonstrativas para experimentar a dinâmica de prática. O banco de exercícios completo será integrado por disciplina e habilidade.</p><span className="completion-pill">QUESTÃO {questionIndex+1} DE {quiz.length}</span></div><section className="quiz-card"><div className="quiz-top"><span className="quiz-subject">{currentQuestion.subject}</span><span className="quiz-count"><Target size={15}/> Prática guiada</span></div><h2>{currentQuestion.question}</h2><div className="option-list">{currentQuestion.options.map((option,i)=><button key={option} disabled={revealed} onClick={()=>setSelected(i)} className={`option-btn ${selected===i?"selected":""} ${revealed&&i===currentQuestion.answer?"correct":""} ${revealed&&selected===i&&i!==currentQuestion.answer?"incorrect":""}`}><span className="option-letter">{String.fromCharCode(65+i)}</span>{option}{revealed&&i===currentQuestion.answer&&<CheckCircle2 className="option-result"/>}{revealed&&selected===i&&i!==currentQuestion.answer&&<X className="option-result"/>}</button>)}</div>{revealed&&<div className={`explanation ${selected===currentQuestion.answer?"good":"try-again"}`}><strong>{selected===currentQuestion.answer?"Resposta correta!":"Vamos entender."}</strong><p>{currentQuestion.explanation}</p></div>}<div className="quiz-footer"><span>{answers.filter(Boolean).length} acertos registrados nesta sessão</span>{!revealed?<button className="primary-btn" disabled={selected===null} onClick={answerQuestion}>Conferir resposta <ArrowRight size={15}/></button>:<button className="primary-btn" onClick={nextQuestion}>Próxima questão <ArrowRight size={15}/></button>}</div></section></div>}

        {active === "revisar" && <div className="content"><div className="page-intro"><p>Revise conceitos com cartões de pergunta e resposta. Clique no cartão para revelar a explicação.</p><span className="completion-pill">{cards.length} cartões</span></div>{cards.length>0?<div className="flash-wrap"><button className="flashcard" onClick={()=>setFlipped(v=>!v)}><span className="flash-label">{flipped?"RESPOSTA":"PERGUNTA"} · {cards[cardIndex%cards.length].subject}</span><strong>{flipped?cards[cardIndex%cards.length].back:cards[cardIndex%cards.length].front}</strong><small>Clique para virar o cartão</small></button><div className="flash-controls"><button className="secondary-btn" onClick={()=>{setFlipped(false);setCardIndex(i=>(i+cards.length-1)%cards.length)}}>Anterior</button><span>{cardIndex%cards.length+1} / {cards.length}</span><button className="primary-btn" onClick={()=>{setFlipped(false);setCardIndex(i=>(i+1)%cards.length)}}>Próximo <ArrowRight size={15}/></button></div></div>:<div className="empty-state"><BookOpen/><strong>Não há cartões para revisar.</strong><p>Novos cartões poderão ser criados a partir dos seus materiais.</p></div>}<div className="panel"><div className="panel-heading"><div><span className="panel-kicker">REVISÃO INTELIGENTE</span><h3>Como vai funcionar</h3></div><Sparkles/></div><p className="muted-copy">O sistema de revisão espaçada será conectado ao histórico de respostas. A frequência será ajustada conforme a dificuldade e a evolução em cada habilidade.</p></div></div>}

        {active === "tutor" && <div className="content"><div className="tutor-banner"><div className="tutor-avatar"><Brain/></div><div><span className="panel-kicker">TUTOR DE APRENDIZAGEM</span><h2>Entender vale mais que decorar.</h2><p>O tutor será socrático: fará perguntas, dará pistas e ajudará você a construir o raciocínio.</p></div><span className="status-tag"><i/> Integração pendente</span></div><div className="chat-panel"><div className="chat-messages">{chat.map((m,i)=><div key={i} className={`chat-message ${m.role}`}><div className="chat-avatar">{m.role==="assistant"?<Sparkles size={16}/>: "E"}</div><p>{m.text}</p></div>)}</div><div className="chat-compose"><input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendTutorMessage()} placeholder="Escreva sua dúvida ou assunto..."/><button onClick={sendTutorMessage} disabled={!chatInput.trim()} aria-label="Enviar mensagem"><Send size={17}/></button></div><small className="chat-disclaimer">Demonstração de interface. O tutor ainda não está conectado a um modelo de IA.</small></div></div>}

        {active === "progresso" && <div className="content"><div className="page-intro"><p>Acompanhe seu desenvolvimento com base em atividades e evidências, não apenas em notas.</p></div><div className="stats-grid"><div className="stat-card"><div className="stat-icon green"><CheckCircle2/></div><span>Tarefas concluídas</span><strong>{doneCount}<small>/{tasks.length}</small></strong></div><div className="stat-card"><div className="stat-icon blue"><Target/></div><span>Questões respondidas</span><strong>{answers.length}</strong></div><div className="stat-card"><div className="stat-icon amber"><Trophy/></div><span>Taxa de acerto</span><strong>{answers.length?Math.round(answers.filter(Boolean).length/answers.length*100)+"%":"—"}</strong></div></div><section className="panel progress-panel"><div className="panel-heading"><div><span className="panel-kicker">VISÃO GERAL</span><h3>Atividade registrada</h3></div><Activity/></div><div className="progress-line"><div><span>Tarefas concluídas</span><strong>{progress}%</strong></div><div className="wide-progress"><i style={{width:progress+"%"}}/></div></div><div className="progress-line"><div><span>Questões respondidas corretamente</span><strong>{answers.length?Math.round(answers.filter(Boolean).length/answers.length*100):0}%</strong></div><div className="wide-progress"><i style={{width:(answers.length?answers.filter(Boolean).length/answers.length*100:0)+"%"}}/></div></div><p className="muted-copy">Este painel mostra apenas os dados deste protótipo. O domínio real por habilidade será calculado quando o banco de questões, o diagnóstico e o histórico integrado estiverem implementados.</p></section></div>}

        {active === "config" && <div className="content"><section className="panel"><span className="panel-kicker">PREFERÊNCIAS</span><h3>Configurações do LearningHub</h3><p className="muted-copy">O perfil, a conta e a sincronização serão implementados na etapa de autenticação. Por enquanto, seus dados de demonstração ficam neste navegador.</p><button className="secondary-btn" onClick={()=>{if(confirm("Apagar tarefas, materiais e respostas salvas neste navegador?")){setTasks(initialTasks);setMaterials([]);setAnswers([]);setCards(initialCards);}}}><Trash2 size={15}/> Limpar dados locais</button></section></div>}
        <footer className="app-footer"><span>LEARNINGHUB</span><span>APRENDIZAGEM COM PROPÓSITO</span><span>PROTÓTIPO FUNCIONAL · 0.2.0</span></footer>
      </main>
    </div>
  );
}


export default function Home() {
  return <AuthGate><LearningDashboard /></AuthGate>;
}
