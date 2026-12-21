'use client';

import { useEffect, useMemo, useState } from 'react';
import StickyBoard from './StickyBoard';
import Candle from './Candle';
import CloudBackup from './CloudBackup';
import Instinto from './Instinto';
import Palette, { useNexoPalette } from './Palette';

type View = 'inicio' | 'tarefas' | 'calendario' | 'notas' | 'instinto' | 'configuracoes';
type Task = { id:string; title:string; status:'todo'|'doing'|'done'|'paused'; priority:string; category:string; due_at?:string; updated_at?:string };
type Note = { id:string; title:string; body:string; color:string };
type EventItem = { id:string; title:string; starts_at:string; category:string; location:string };

const labels: Record<View,string> = { inicio:'Workspace', tarefas:'Tarefas', calendario:'Calendário', notas:'Anotações', instinto:'Instinto', configuracoes:'Configurações' };
const priorityOrder: Record<string,number> = { high:0, medium:1, low:2 };
const localDateKey = (date=new Date())=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;

export default function Home() {
  useNexoPalette();
  const [view,setView] = useState<View>('inicio');
  const [tasks,setTasks] = useState<Task[]>([]);
  const [notes,setNotes] = useState<Note[]>([{id:'n1',title:'Ideias para esta semana',body:'Revisar prioridades, reservar tempo de foco e planejar a sexta-feira.',color:'blue'}]);
  const [events,setEvents] = useState<EventItem[]>([]);
  const [modal,setModal] = useState<'task'|'note'|'event'|null>(null);
  const [taskMenu,setTaskMenu] = useState<string|null>(null);
  const [editingTask,setEditingTask] = useState<Task|null>(null);
  const [editingNote,setEditingNote] = useState<Note|null>(null);
  const [editingEvent,setEditingEvent] = useState<EventItem|null>(null);
  const [dayPlanner,setDayPlanner] = useState(false);
  const [noteMenu,setNoteMenu] = useState<string|null>(null);
  const [noteBody,setNoteBody] = useState('');
  const [calendarMonth,setCalendarMonth] = useState(()=>{const now=new Date();return new Date(now.getFullYear(),now.getMonth(),1)});
  const [selectedDate,setSelectedDate] = useState(()=>localDateKey());
  const [itemDate,setItemDate] = useState(()=>localDateKey());
  const [itemTime,setItemTime] = useState('09:00');
  const [assistant,setAssistant] = useState(false);
  const [tour,setTour] = useState(false);
  const [tourStep,setTourStep] = useState(0);
  const [title,setTitle] = useState('');
  const [search,setSearch] = useState('');
  const [sync,setSync] = useState<'saved'|'saving'>('saved');
  const [assistantText,setAssistantText] = useState('');
  const [assistantReply,setAssistantReply] = useState('Posso organizar seu dia, transformar ideias em tarefas e sugerir prioridades.');
  const [theme,setTheme] = useState<'light'|'dark'>('light');
  const [greeting,setGreeting] = useState('Olá');
  const [currentDateTime,setCurrentDateTime] = useState('');
  const [weather,setWeather] = useState({icon:'',label:'',temperature:''});
  const [locationNotice,setLocationNotice] = useState(false);
  const [profileOpen,setProfileOpen] = useState(false);
  const [userInfo,setUserInfo] = useState({name:'Meu perfil',email:''});

  const [loaded,setLoaded] = useState(false);
  useEffect(() => {
    try {
      const data=JSON.parse(localStorage.getItem('nexo-workspace-v1')||'null');
      if(data) {
        if(Array.isArray(data.tasks)) setTasks(data.tasks);
        if(Array.isArray(data.notes)) setNotes(data.notes);
        if(Array.isArray(data.events)) setEvents(data.events);
        setTour(!data.onboardingDone);
      } else setTour(true);
    } catch { setTour(true); }
    setLoaded(true);
  },[]);
  useEffect(()=>{
    if(!loaded) return;
    try {
      const previous=JSON.parse(localStorage.getItem('nexo-workspace-v1')||'{}');
      localStorage.setItem('nexo-workspace-v1',JSON.stringify({...previous,tasks,notes,events}));
    } catch { /* Storage may be unavailable or full. */ }
  },[loaded,tasks,notes,events]);
  useEffect(()=>{const saved=localStorage.getItem('nexo-theme')==='dark'?'dark':'light';setTheme(saved);document.documentElement.dataset.theme=saved},[]);
  useEffect(()=>{const refresh=()=>{const now=new Date(),hour=now.getHours();setGreeting(hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite');setCurrentDateTime(new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'2-digit',month:'long',hour:'2-digit',minute:'2-digit'}).format(now))};refresh();const timer=setInterval(refresh,30000);return()=>clearInterval(timer)},[]);
  useEffect(()=>{const loadWeather=(latitude:number,longitude:number)=>fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code,is_day,temperature_2m&timezone=auto`).then(r=>r.ok?r.json():null).then(data=>{const current=data?.current;if(!current)return;const code=Number(current.weather_code),night=Number(current.is_day)===0,rain=code>=51&&code<=99,clear=code<=1;setWeather({icon:night?'☾':rain?'🌧':clear?'☀':'☁',label:night?'Noite':rain?'Chuva':clear?'Ensolarado':'Nublado',temperature:`${Math.round(Number(current.temperature_2m))}°`})}).catch(()=>undefined);const fallback=()=>{setLocationNotice(true);loadWeather(-23.5505,-46.6333)};if(!navigator.geolocation){fallback();return}navigator.geolocation.getCurrentPosition(({coords})=>{setLocationNotice(false);loadWeather(coords.latitude,coords.longitude)},fallback,{timeout:5000,maximumAge:900000})},[]);
  useEffect(()=>{const archiveStale=()=>{const limit=Date.now()-24*60*60*1000;setTasks(list=>{const stale=list.filter(task=>task.status==='doing'&&task.updated_at&&new Date(task.updated_at).getTime()<limit);stale.filter(task=>!task.id.startsWith('demo')).forEach(task=>void 0);return stale.length?list.map(task=>stale.some(item=>item.id===task.id)?{...task,status:'paused' as const,updated_at:new Date().toISOString()}:task):list})};const first=setTimeout(archiveStale,0),timer=setInterval(archiveStale,60000);return()=>{clearTimeout(first);clearInterval(timer)}},[]);
  function toggleTheme(){const next=theme==='light'?'dark':'light';setTheme(next);localStorage.setItem('nexo-theme',next);document.documentElement.dataset.theme=next}

  const filtered = useMemo(()=>tasks.filter((task)=>task.title.toLowerCase().includes(search.toLowerCase())),[tasks,search]);
  const prioritized = useMemo(()=>[...filtered].sort((a,b)=>(priorityOrder[a.priority]??3)-(priorityOrder[b.priority]??3)),[filtered]);
  const globalResults = useMemo(()=>{const query=search.trim().toLowerCase();if(!query)return[];const pages=[{id:'workspace',title:'Workspace',detail:'Visão geral',view:'inicio' as View},{id:'tasks',title:'Tarefas',detail:'Lista e prioridades',view:'tarefas' as View},{id:'calendar',title:'Calendário',detail:'Agenda e eventos',view:'calendario' as View},{id:'notes',title:'Anotações',detail:'Bloco de notas',view:'notas' as View},{id:'instinto',title:'Instinto',detail:'Metas e reflexões',view:'instinto' as View},{id:'settings',title:'Configurações',detail:'Preferências',view:'configuracoes' as View}];return[...tasks.map(t=>({id:t.id,title:t.title,detail:`Tarefa · ${t.category}`,view:'tarefas' as View})),...events.map(e=>({id:e.id,title:e.title,detail:`Evento · ${e.category}`,view:'calendario' as View})),...notes.map(n=>({id:n.id,title:n.title,detail:`Anotação · ${n.body}`,view:'notas' as View})),...pages].filter(item=>`${item.title} ${item.detail}`.toLowerCase().includes(query)).slice(0,9)},[search,tasks,events,notes]);
  const completed = tasks.filter((task)=>task.status==='done').length;
  const followUpTask = tasks.find(task=>task.status==='doing'&&task.updated_at&&Date.now()-new Date(task.updated_at).getTime()>2*60*60*1000);
  const today = localDateKey();
  const progress = tasks.length ? Math.round((completed/tasks.length)*100) : 0;
  const monthLabel = new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(calendarMonth);
  const calendarCells = useMemo(()=>{
    const year=calendarMonth.getFullYear(), month=calendarMonth.getMonth();
    const firstOffset=(new Date(year,month,1).getDay()+6)%7;
    const daysInMonth=new Date(year,month+1,0).getDate();
    return Array.from({length:42},(_,index)=>{
      const date=new Date(year,month,index-firstOffset+1);
      const iso=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      return {date,iso,day:date.getDate(),current:index>=firstOffset&&index<firstOffset+daysInMonth};
    });
  },[calendarMonth]);

  function openCreate(type:'task'|'event'|'note',date?:string) {
    const chosen=date ?? selectedDate;
    setEditingTask(null); setEditingNote(null); setEditingEvent(null); setTitle(''); setNoteBody(''); setItemDate(chosen); setSelectedDate(chosen); setDayPlanner(false); setModal(type);
  }

  function selectCalendarDay(iso:string) {
    setSelectedDate(iso); setItemDate(iso);
  }

  function openCalendarDay(iso:string) {
    selectCalendarDay(iso); setDayPlanner(true);
  }

  async function toggleTask(task:Task) {
    const status = task.status==='done'?'todo':'done';
    setTasks((list)=>list.map((item)=>item.id===task.id?{...item,status}:item)); setSync('saving');
    if (!task.id.startsWith('demo')) void 0;
    setTimeout(()=>setSync('saved'),450);
  }

  async function setTaskStatus(task:Task,status:Task['status']) {
    setTasks(list=>list.map(item=>item.id===task.id?{...item,status,updated_at:new Date().toISOString()}:item)); setTaskMenu(null);
    if(!task.id.startsWith('demo'))void 0;
  }

  function editTask(task:Task) {
    setEditingTask(task); setTitle(task.title); setTaskMenu(null);
    if(task.due_at){const [date,time]=task.due_at.split('T');setItemDate(date);setItemTime(time?.slice(0,5)||'09:00')}
    setModal('task');
  }

  async function deleteTask(task:Task) {
    setTasks(list=>list.filter(item=>item.id!==task.id)); setTaskMenu(null);
    if(!task.id.startsWith('demo'))void 0;
  }

  function editNote(note:Note) {
    setEditingNote(note); setTitle(note.title); setNoteBody(note.body); setNoteMenu(null); setModal('note');
  }

  async function deleteNote(note:Note) {
    setNotes(list=>list.filter(item=>item.id!==note.id)); setNoteMenu(null);
    if(note.id!=='n1') void 0;
  }

  function editEvent(event:EventItem) {
    const [date,time]=event.starts_at.split('T'); setEditingEvent(event); setTitle(event.title); setItemDate(date); setItemTime(time?.slice(0,5)||'09:00'); setDayPlanner(false); setModal('event');
  }

  async function deleteEvent(event:EventItem) {
    setEvents(list=>list.filter(item=>item.id!==event.id));
    void 0;
  }

  async function addItem() {
    if (!title.trim() || !modal) return;
    if(modal==='task'&&editingTask){const dueAt=`${itemDate}T${itemTime||'09:00'}`;setTasks(v=>v.map(task=>task.id===editingTask.id?{...task,title:title.trim(),due_at:dueAt}:task));if(!editingTask.id.startsWith('demo'))void 0;setModal(null);setEditingTask(null);setTitle('');return}
    if(modal==='note'&&editingNote){setNotes(v=>v.map(note=>note.id===editingNote.id?{...note,title:title.trim(),body:noteBody.trim()}:note));if(editingNote.id!=='n1')void 0;setModal(null);setEditingNote(null);setTitle('');setNoteBody('');return}
    if(modal==='event'&&editingEvent){const startsAt=`${itemDate}T${itemTime||'09:00'}`;setEvents(v=>v.map(event=>event.id===editingEvent.id?{...event,title:title.trim(),starts_at:startsAt}:event));void 0;setModal(null);setEditingEvent(null);setTitle('');return}
    const id=crypto.randomUUID(); const type=modal;
    const scheduledAt=`${itemDate}T${itemTime || '09:00'}`;
    if(type==='task') setTasks((v)=>[{id,title,status:'todo',priority:'medium',category:'Pessoal',due_at:scheduledAt},...v]);
    if(type==='note') setNotes((v)=>[{id,title,body:noteBody.trim(),color:'lilac'},...v]);
    if(type==='event') setEvents((v)=>[...v,{id,title,starts_at:scheduledAt,category:'Pessoal',location:''}]);
    setSync('saving'); setModal(null); setTitle(''); setNoteBody('');
    void 0;
    setSync('saved');
  }

  async function finishTour() {
    setTour(false); setTourStep(0);
    try { const data=JSON.parse(localStorage.getItem('nexo-workspace-v1')||'{}'); localStorage.setItem('nexo-workspace-v1',JSON.stringify({...data,onboardingDone:true})); } catch {}
    void 0;
  }

  function askAssistant() {
    const text=assistantText.trim(); if(!text) return;
    const lower=text.toLowerCase();
    if(lower.includes('tarefa') || lower.includes('lembrar')) {
      const cleaned=text.replace(/^(crie|criar|adicione|adicionar|me lembre de|nova tarefa:?)/i,'').trim() || text;
      setTasks((v)=>[{id:crypto.randomUUID(),title:cleaned,status:'todo',priority:'medium',category:'Assistente'},...v]);
      setAssistantReply(`Pronto — transformei “${cleaned}” em uma nova tarefa. Você pode ajustar a prioridade na área de tarefas.`);
    } else {
      const open=tasks.filter((t)=>t.status!=='done');
      setAssistantReply(open.length?`Você tem ${open.length} tarefas abertas. Eu começaria por “${open.find(t=>t.priority==='high')?.title ?? open[0].title}” e reservaria 30 minutos sem interrupções.`:'Sua lista está em dia. Que tal reservar um bloco para planejar amanhã?');
    }
    setAssistantText('');
  }

  const nav=(target:View,icon:string)=><button className={`nav-item ${view===target?'active':''}`} onClick={()=>setView(target)}><span>{icon}</span>{labels[target]}{target==='tarefas'&&<b>{tasks.filter(t=>t.status!=='done').length}</b>}</button>;
  const taskRows=(items:Task[])=><div className="task-list">{items.map((task)=><div key={task.id} className={`task-row ${task.status==='done'?'done':''}`} role="button" tabIndex={0} onClick={()=>toggleTask(task)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')toggleTask(task)}}><span className="check">✓</span><span className="task-info"><strong>{task.title}</strong><small><i className={task.priority==='high'?'violet':task.category==='Pessoal'?'amber':'blue'} /> {task.category} <span>•</span> {task.status==='doing'?'Em andamento':task.status==='paused'?'Retomar depois':task.status==='done'?'Concluída':'A fazer'}</small></span><span className="task-actions"><button className="more-button" aria-label={`Opções de ${task.title}`} aria-expanded={taskMenu===task.id} onClick={e=>{e.stopPropagation();setTaskMenu(v=>v===task.id?null:task.id)}}>···</button>{taskMenu===task.id&&<span className="task-menu" onClick={e=>e.stopPropagation()}><button onClick={()=>setTaskStatus(task,'doing')}>▶ {task.status==='paused'?'Retomar agora':'Dar andamento'}</button>{task.status==='doing'&&<button onClick={()=>setTaskStatus(task,'paused')}>◷ Retomar depois</button>}<button onClick={()=>editTask(task)}>✎ Editar tarefa</button><button className="danger" onClick={()=>deleteTask(task)}>⌫ Excluir tarefa</button></span>}</span></div>)}</div>;

  return <main className="app-shell">
    <Candle />
    <StickyBoard />
    <aside className="sidebar"><div className="brand"><span className="brand-mark nexo-mark" aria-label="Nexo"><i>N</i></span><span>Nexo</span></div><nav className="nav-list" aria-label="Navegação principal">{nav('inicio','⌂')}{nav('tarefas','✓')}{nav('calendario','▦')}{nav('notas','✎')}{nav('instinto','✦')}</nav><div className="sidebar-bottom">{nav('configuracoes','⚙')}<button className="profile" onClick={()=>setProfileOpen(v=>!v)}><span className="avatar">N</span><span><strong>Meu perfil</strong><small>Minha conta</small></span><span>···</span></button></div></aside>
    {profileOpen&&<aside className="profile-popover"><div className="profile-summary"><span className="avatar large">N</span><div><strong>{userInfo.name}</strong><small>{userInfo.email||'Perfil local'}</small></div></div><dl><div><dt>Status</dt><dd>Perfil local</dd></div><div><dt>Armazenamento</dt><dd>Neste navegador</dd></div></dl><button onClick={()=>{setView('configuracoes');setProfileOpen(false)}}>Abrir configurações →</button></aside>}
    <section className="workspace">
      <header className="topbar"><div className="top-context"><div className="greeting-line"><strong>{greeting}</strong>{weather.icon&&<span className="weather-badge" data-weather={weather.label} title={`${weather.label} · ${weather.temperature}`} aria-label={`${weather.label}, ${weather.temperature}`}><b>{weather.icon}</b><em>{weather.temperature}</em></span>}</div><small>{currentDateTime}</small></div>{locationNotice&&<span className="location-notice" title="Permita o acesso à localização nas configurações do navegador">⌖ Ative a localização para ver o clima da sua região</span>}<div className="search global-search">⌕ <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Pesquisar em todo o Nexo..."/></div><button className="theme-toggle" onClick={toggleTheme} aria-label={theme==='light'?'Ativar modo escuro':'Ativar modo claro'}><span className={theme==='light'?'active':''}>☀</span><span className={theme==='dark'?'active':''}>☾</span></button><span className="avatar mobile-avatar">N</span></header>
      {search.trim()&&<div className="global-results"><div className="results-head"><strong>Resultados em todo o Nexo</strong><button onClick={()=>setSearch('')}>Limpar</button></div>{globalResults.length?globalResults.map(item=><button key={`${item.view}-${item.id}`} onClick={()=>{setView(item.view);setSearch('')}}><span>⌕</span><div><strong>{item.title}</strong><small>{item.detail}</small></div><em>→</em></button>):<p>Nenhum resultado encontrado.</p>}</div>}
      <div className="content">
        {view==='inicio'&&<><section className="panel tasks-panel priority-panel"><div className="panel-head priority-head"><div><p className="eyebrow">TAREFAS</p><h1>Suas prioridades</h1><span>{tasks.filter(t=>t.status!=='done').length} tarefas abertas</span></div><div className="priority-actions"><button onClick={()=>setView('tarefas')}>Ver todas</button><button className="primary-btn" onClick={()=>openCreate('task')}>＋ Nova tarefa</button></div></div>{taskRows(prioritized.slice(0,6))}<button className="quick-add" onClick={()=>openCreate('task')}>＋ Adicionar tarefa</button></section><div className="workspace-summary"><div className="stats-grid"><article className="stat-card"><span className="stat-icon blue-bg">✓</span><div><small>ABERTAS</small><strong>{tasks.length-completed}</strong><p>{tasks.filter(t=>t.priority==='high'&&t.status!=='done').length} prioritárias</p></div></article><article className="stat-card"><span className="stat-icon green-bg">◷</span><div><small>CONCLUÍDAS</small><strong>{completed}</strong></div></article><article className="stat-card"><span className="stat-icon lilac-bg">◎</span><div><small>PROGRESSO</small><strong>{progress}%</strong></div><div className="ring">{progress}</div></article></div><section className="panel agenda-panel"><div className="panel-head"><div><h2>Calendário</h2><p>{monthLabel}</p></div><button onClick={()=>setView('calendario')}>Abrir →</button></div><div className="mini-weekdays">{['S','T','Q','Q','S','S','D'].map((d,i)=><span key={i}>{d}</span>)}</div><div className="mini-days">{calendarCells.slice(0,35).map(cell=><button key={cell.iso} className={`${cell.current?'':'muted'} ${cell.iso===today?'today':''} ${cell.iso===selectedDate?'selected':''}`} onClick={()=>{selectCalendarDay(cell.iso);setView('calendario')}}>{cell.day}{events.some(e=>e.starts_at.slice(0,10)===cell.iso)&&<i/>}</button>)}</div></section></div></>}
        {view==='tarefas'&&<section className="page-view"><div className="view-head"><div><p className="eyebrow">EXECUÇÃO</p><h1>Minhas tarefas</h1><p>Acompanhe o andamento e conclua com um toque.</p></div><button className="primary-btn" onClick={()=>openCreate('task')}>＋ Nova tarefa</button></div>{followUpTask&&<aside className="task-follow-up"><span>◷</span><div><strong>Você ainda está executando “{followUpTask.title}”?</strong><p>O Nexo pergunta após 2 horas. Sem confirmação por 24 horas, a tarefa será movida automaticamente para “Retomar depois”.</p></div><button onClick={()=>setTaskStatus(followUpTask,'doing')}>Sim, continuar</button><button onClick={()=>setTaskStatus(followUpTask,'paused')}>Retomar depois</button></aside>}<div className="task-retention-info"><strong>Como funciona o acompanhamento</strong><span>Após 2h pedimos uma confirmação · Após 24h sem resposta, a tarefa fica guardada em “Retomar depois” · Você pode retomá-la a qualquer momento.</span></div><div className="task-tabs"><button className="active">Todas <b>{tasks.length}</b></button><button>A fazer</button><button>Em andamento</button><button>Retomar depois</button><button>Concluídas</button></div><section className="panel kanban"><div><h3>A fazer <b>{filtered.filter(t=>t.status==='todo').length}</b></h3>{taskRows(filtered.filter(t=>t.status==='todo'))}</div><div><h3>Em andamento <b>{filtered.filter(t=>t.status==='doing').length}</b></h3>{taskRows(filtered.filter(t=>t.status==='doing'))}</div><div className="paused-column"><h3>Retomar depois <b>{filtered.filter(t=>t.status==='paused').length}</b></h3>{taskRows(filtered.filter(t=>t.status==='paused'))}</div><div><h3>Concluídas <b>{filtered.filter(t=>t.status==='done').length}</b></h3>{taskRows(filtered.filter(t=>t.status==='done'))}</div></section></section>}
        {view==='calendario'&&<section className="page-view calendar-page"><div className="view-head"><div><p className="eyebrow">PLANEJAMENTO</p><h1>Calendário</h1><p>Clique em um dia para planejar tarefas e eventos.</p></div><button className="primary-btn" onClick={()=>openCreate('event')}>＋ Novo evento</button></div><section className="panel calendar"><div className="calendar-head"><button aria-label="Mês anterior" onClick={()=>setCalendarMonth(new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1))}>‹</button><h2>{monthLabel}</h2><button onClick={()=>{const now=new Date();setCalendarMonth(new Date(now.getFullYear(),now.getMonth(),1));openCalendarDay(localDateKey(now))}}>Hoje</button><button aria-label="Próximo mês" onClick={()=>setCalendarMonth(new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1))}>›</button></div><div className="weekdays">{['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d=><span key={d}>{d}</span>)}</div><div className="days">{calendarCells.map(cell=><button key={cell.iso} className={`calendar-day ${cell.current?'':'muted-day'} ${cell.iso===today?'today-day':''} ${cell.iso===selectedDate?'selected-day':''}`} onClick={()=>openCalendarDay(cell.iso)} aria-label={`Planejar ${cell.day} de ${monthLabel}`}><span>{cell.day}</span>{events.filter(e=>e.starts_at.slice(0,10)===cell.iso).map((event,j)=><span key={event.id} className={`calendar-event ${j?'purple-event':''}`}>{new Date(event.starts_at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})} {event.title}</span>)}{tasks.filter(t=>t.due_at?.slice(0,10)===cell.iso).map(task=><span key={task.id} className="calendar-task">✓ {task.title}</span>)}</button>)}</div></section></section>}
        {view==='instinto'&&<Instinto/>}
        {view==='notas'&&<section className="page-view notes-page"><div className="view-head"><div><p className="eyebrow">CAPTURA RÁPIDA</p><h1>Anotações</h1><p>Registre uma ideia e volte para editá-la quando quiser.</p></div><button className="primary-btn" onClick={()=>openCreate('note')}>＋ Nova anotação</button></div><div className="notes-grid">{notes.map((note)=><article className={`note-card ${note.color}`} key={note.id}><div className="note-card-head"><span>✦</span><button aria-label={`Opções de ${note.title}`} onClick={()=>setNoteMenu(v=>v===note.id?null:note.id)}>···</button>{noteMenu===note.id&&<div className="note-menu"><button onClick={()=>editNote(note)}>✎ Editar</button><button className="danger" onClick={()=>deleteNote(note)}>⌫ Excluir</button></div>}</div><button className="note-content" onClick={()=>editNote(note)}><h3>{note.title}</h3><p>{note.body||'Anotação sem conteúdo.'}</p></button><small>Clique para editar</small></article>)}<button className="empty-note" onClick={()=>openCreate('note')}><span>＋</span><strong>Criar anotação</strong><small>Comece com uma ideia</small></button></div></section>}
        {view==='configuracoes'&&<section className="page-view settings"><div className="view-head"><div><p className="eyebrow">SEU ESPAÇO</p><h1>Configurações</h1><p>Deixe o Nexo com a sua cara.</p></div></div><div className="settings-grid"><Palette/><CloudBackup/><section className="panel"><h2>Conta e acesso</h2><div className="account-card"><span className="avatar large">N</span><div><strong>Meu perfil</strong><small>Perfil local</small></div><span className="secure">Local</span></div><p className="setting-copy">Seus dados ficam salvos neste navegador. A sincronização entre dispositivos ainda não está disponível.</p></section><section className="panel"><h2>Preferências</h2><label className="setting-row"><span><strong>Atualizações em tempo real</strong><small>Mostrar quando alterações forem salvas</small></span><input type="checkbox" defaultChecked /></label><label className="setting-row"><span><strong>Semana começa na segunda</strong><small>Usado no calendário</small></span><input type="checkbox" defaultChecked /></label></section><section className="panel welcome-setting"><span className="brand-mark">?</span><div><h2>Boas-vindas e guia inicial</h2><p>Revise o passo a passo sempre que quiser.</p></div><button onClick={()=>setTour(true)}>Abrir guia</button></section></div></section>}
        
      </div>
      <button className="assistant-pill" onClick={()=>setAssistant(true)}><span>✦</span><span><strong>Nexo Assistente</strong><small>Como posso ajudar?</small></span><i /></button>
    </section>
    <nav className="mobile-nav"><button className={view==='inicio'?'active':''} onClick={()=>setView('inicio')}>⌂<small>Workspace</small></button><button className={view==='tarefas'?'active':''} onClick={()=>setView('tarefas')}>✓<small>Tarefas</small></button><button onClick={()=>openCreate('task')}>＋<small>Adicionar</small></button><button className={view==='calendario'?'active':''} onClick={()=>setView('calendario')}>▦<small>Agenda</small></button><button className={view==='notas'?'active':''} onClick={()=>setView('notas')}>✎<small>Notas</small></button></nav>
    {dayPlanner&&<div className="overlay" onMouseDown={()=>setDayPlanner(false)}><section className="dialog day-planner" onMouseDown={e=>e.stopPropagation()}><button className="close" onClick={()=>setDayPlanner(false)}>×</button><span className="dialog-icon">▦</span><p className="eyebrow">PLANEJAR O DIA</p><h2>{new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'2-digit',month:'long'}).format(new Date(`${selectedDate}T12:00`))}</h2><div className="day-plan-actions"><button onClick={()=>openCreate('task',selectedDate)}>✓ Criar tarefa</button><button onClick={()=>openCreate('event',selectedDate)}>▦ Criar evento</button></div><div className="day-plan-list">{events.filter(e=>e.starts_at.slice(0,10)===selectedDate).map(event=><article key={event.id}><span>▦</span><div><strong>{event.title}</strong><small>{new Date(event.starts_at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})} · Evento</small></div><button onClick={()=>editEvent(event)}>Editar</button><button className="danger" onClick={()=>deleteEvent(event)}>Excluir</button></article>)}{tasks.filter(t=>t.due_at?.slice(0,10)===selectedDate).map(task=><article key={task.id}><span>✓</span><div><strong>{task.title}</strong><small>{task.due_at?.slice(11,16)} · Tarefa</small></div><button onClick={()=>editTask(task)}>Editar</button><button className="danger" onClick={()=>deleteTask(task)}>Excluir</button></article>)}{!events.some(e=>e.starts_at.slice(0,10)===selectedDate)&&!tasks.some(t=>t.due_at?.slice(0,10)===selectedDate)&&<p className="day-plan-empty">Nada planejado para este dia.</p>}</div></section></div>}
    {modal&&<div className="overlay" onMouseDown={()=>{setModal(null);setEditingTask(null);setEditingNote(null);setEditingEvent(null)}}><section className="dialog" onMouseDown={(e)=>e.stopPropagation()}><button className="close" onClick={()=>{setModal(null);setEditingTask(null);setEditingNote(null);setEditingEvent(null)}}>×</button><span className="dialog-icon">{modal==='task'?'✓':modal==='note'?'✎':'▦'}</span><p className="eyebrow">{editingTask||editingNote||editingEvent?'EDIÇÃO':'CAPTURA RÁPIDA'}</p><h2>{editingTask?'Editar tarefa':editingNote?'Editar anotação':editingEvent?'Editar evento':modal==='task'?'Nova tarefa':modal==='note'?'Nova anotação':'Novo evento'}</h2><label>Título<input autoFocus value={title} onChange={(e)=>setTitle(e.target.value)} onKeyDown={(e)=>modal!=='note'&&e.key==='Enter'&&addItem()} placeholder={modal==='task'?'O que precisa ser feito?':modal==='note'?'Título da sua ideia':'Nome do compromisso'} /></label>{modal==='note'&&<label>Conteúdo<textarea className="note-body-input" value={noteBody} onChange={(e)=>setNoteBody(e.target.value)} placeholder="Escreva sua anotação aqui…" /></label>}{modal!=='note'&&<div className="date-time-fields"><label>Data<input type="date" value={itemDate} onChange={(e)=>setItemDate(e.target.value)} /></label><label>Horário<input type="time" value={itemTime} onChange={(e)=>setItemTime(e.target.value)} /></label></div>}{!editingTask&&!editingNote&&!editingEvent&&modal!=='note'&&<div className="dialog-options"><button>Pessoal</button>{modal==='task'&&<button>Média prioridade</button>}<button type="button" onClick={()=>setModal(modal==='task'?'event':'task')}>{modal==='task'?'Transformar em evento':'Transformar em tarefa'}</button></div>}<button className="primary-btn full" onClick={addItem}>{editingTask||editingNote||editingEvent?'Salvar alterações':`Criar ${modal==='task'?'tarefa':modal==='note'?'anotação':'evento'}`}</button><small>{modal==='note'?'A anotação só será salva ao clicar no botão acima':editingTask||editingEvent?'As alterações serão aplicadas':'Será adicionado ao dia selecionado no calendário'}</small></section></div>}
    {assistant&&<div className="assistant-drawer"><div className="assistant-head"><span className="dialog-icon">✦</span><div><strong>Nexo Assistente</strong><small>Seu copiloto de produtividade</small></div><button onClick={()=>setAssistant(false)}>×</button></div><div className="assistant-body"><p className="bot-message">{assistantReply}</p><div className="suggestions"><button onClick={()=>setAssistantText('Organize minhas prioridades de hoje')}>Organizar meu dia</button><button onClick={()=>setAssistantText('Crie uma tarefa: revisar meus objetivos')}>Criar uma tarefa</button></div></div><div className="assistant-input"><textarea value={assistantText} onChange={(e)=>setAssistantText(e.target.value)} placeholder="Peça para organizar, lembrar ou planejar…"/><button onClick={askAssistant}>↑</button></div></div>}
    {tour&&<div className="overlay tour-overlay"><section className="tour-card"><div className="tour-visual"><span className="tour-logo">N</span><div className="tour-mini"><i/><i/><i/></div></div><div className="tour-copy"><p className="eyebrow">PASSO {tourStep+1} DE 3</p><h2>{['Bem-vindo ao Nexo','Tudo em um só lugar','Seu assistente está pronto'][tourStep]}</h2><p>{['Um espaço tranquilo para organizar sua vida e seu trabalho sem complicação.','Crie tarefas, registre notas e planeje compromissos. As mudanças são salvas neste navegador.','Escreva naturalmente para transformar ideias em ações e descobrir a próxima prioridade.'][tourStep]}</p><div className="tour-dots">{[0,1,2].map(i=><i key={i} className={i===tourStep?'active':''}/>)}</div><div className="tour-actions"><button onClick={finishTour}>Pular por agora</button><button className="primary-btn" onClick={()=>tourStep<2?setTourStep(tourStep+1):finishTour()}>{tourStep<2?'Continuar':'Começar a usar'} →</button></div><small>Este guia continuará disponível em Configurações.</small></div></section></div>}
  </main>;
}
