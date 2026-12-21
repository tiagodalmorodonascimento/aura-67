'use client';
import { useEffect, useState } from 'react';

type Goal={id:string;title:string;identity:string;anchor:string;minimum:string;obstacle:string;target:number;days:string[]};
type Reflection={id:string;date:string;text:string};
type Journal={goals:Goal[];reflections:Reflection[]};
const empty:Journal={goals:[],reflections:[]};
const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const blank=():Goal=>({id:crypto.randomUUID(),title:'',identity:'',anchor:'',minimum:'',obstacle:'',target:7,days:[]});
export default function Instinto(){
  const [journal,setJournal]=useState<Journal>(empty);
  const [ready,setReady]=useState(false);
  const [draft,setDraft]=useState<Goal|null>(null);
  const [reflection,setReflection]=useState('');
  const [tab,setTab]=useState<'metas'|'reflexoes'>('metas');
  useEffect(()=>{try{const raw=localStorage.getItem('nexo-instinto');if(raw){const v=JSON.parse(raw);setJournal({goals:Array.isArray(v.goals)?v.goals:[],reflections:Array.isArray(v.reflections)?v.reflections:[]})}}catch{}setReady(true)},[]);
  useEffect(()=>{if(ready)try{localStorage.setItem('nexo-instinto',JSON.stringify(journal))}catch{}},[journal,ready]);
  function save(){
    if(!draft?.title.trim())return;
    const goal={...draft,title:draft.title.trim()};
    setJournal(j=>({...j,goals:j.goals.some(g=>g.id===goal.id)?j.goals.map(g=>g.id===goal.id?goal:g):[goal,...j.goals]}));setDraft(null);
  }
  function check(id:string){const today=day();setJournal(j=>({...j,goals:j.goals.map(g=>g.id===id?{...g,days:g.days.includes(today)?g.days.filter(d=>d!==today):[...g.days,today]}:g)}))}
  function addReflection(){if(!reflection.trim())return;setJournal(j=>({...j,reflections:[{id:crypto.randomUUID(),date:day(),text:reflection.trim()},...j.reflections]}));setReflection('')}
  return <section className="page-view instinto-view">
    <div className="view-head"><div><p className="eyebrow">JORNADA PESSOAL</p><h1>Instinto</h1><p>Metas, pequenos passos e reflexões sobre sua evolução.</p></div></div>
    <div className="instinto-tabs"><button className={tab==='metas'?'selected':''} onClick={()=>setTab('metas')}>Metas</button><button className={tab==='reflexoes'?'selected':''} onClick={()=>setTab('reflexoes')}>Reflexões</button></div>
    {tab==='metas'?<>
      <div className="instinto-toolbar"><strong>{journal.goals.length} metas</strong><button className="primary-btn" onClick={()=>setDraft(blank())}>＋ Nova meta</button></div>
      {draft&&<form className="panel instinto-form" onSubmit={e=>{e.preventDefault();save()}}>
        <h2>{journal.goals.some(g=>g.id===draft.id)?'Editar meta':'Nova meta'}</h2>
        {([['title','Meta'],['identity','Quem quero me tornar'],['anchor','Depois de qual momento da rotina'],['minimum','Versão mínima da ação'],['obstacle','Como lidar com obstáculos']] as const).map(([key,label])=><label key={key}>{label}<input required={key==='title'} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}
        <label>Meta de dias<input type="number" min="1" max="365" value={draft.target} onChange={e=>setDraft({...draft,target:Math.max(1,Math.min(365,Number(e.target.value)||1))})}/></label>
        <div><button className="primary-btn" type="submit">Salvar</button> <button type="button" onClick={()=>setDraft(null)}>Cancelar</button></div>
      </form>}
      <div className="instinto-grid">{journal.goals.map(g=><article className="panel instinto-card" key={g.id}>
        <p className="eyebrow">PLANO PESSOAL</p><h2>{g.title}</h2>
        {g.identity&&<p><b>Identidade</b> · {g.identity}</p>}
        {g.anchor&&<p><b>Rotina</b> · Depois de {g.anchor}</p>}
        {g.minimum&&<p><b>Mínimo</b> · {g.minimum}</p>}
        {g.obstacle&&<p><b>Obstáculos</b> · {g.obstacle}</p>}
        <div className="instinto-progress"><i style={{width:`${Math.min(100,g.days.length/g.target*100)}%`}}/></div>
        <small>{g.days.length} de {g.target} dias registrados</small>
        <div className="instinto-actions"><button className="primary-btn" onClick={()=>check(g.id)}>{g.days.includes(day())?'✓ Feito hoje':'Registrar hoje'}</button><button onClick={()=>setDraft({...g})}>Editar</button><button onClick={()=>{if(window.confirm('Excluir esta meta e seus registros?'))setJournal(j=>({...j,goals:j.goals.filter(x=>x.id!==g.id)}))}}>Excluir</button></div>
      </article>)}</div>
      {!journal.goals.length&&!draft&&<p className="setting-copy">Crie uma meta para definir sua ação mínima e acompanhar seus dias.</p>}
    </>:<><form className="panel instinto-form" onSubmit={e=>{e.preventDefault();addReflection()}}><h2>Nova reflexão</h2><label>O que você percebeu hoje?<textarea required value={reflection} onChange={e=>setReflection(e.target.value)}/></label><div><button className="primary-btn">Salvar reflexão</button></div></form>
      <div className="instinto-grid">{journal.reflections.map(r=><article className="panel instinto-card" key={r.id}><p className="eyebrow">{r.date}</p><p style={{whiteSpace:'pre-wrap'}}>{r.text}</p><button onClick={()=>{if(window.confirm('Excluir esta reflexão?'))setJournal(j=>({...j,reflections:j.reflections.filter(x=>x.id!==r.id)}))}}>Excluir</button></article>)}</div>
    </>}
  </section>;
}
