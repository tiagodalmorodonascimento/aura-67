'use client';
import {useEffect,useState} from 'react';

// Paleta e conversão HSL adaptadas do design-palette do Aura 67.
const paletteHues=[{name:'Violeta',h:258},{name:'Rosa',h:335},{name:'Vermelho',h:352},{name:'Laranja',h:27},{name:'Dourado',h:46},{name:'Verde',h:153},{name:'Turquesa',h:181},{name:'Azul',h:218},{name:'Índigo',h:238},{name:'Grafite',h:225,s:10}];
function hslToHex(h:number,s:number,l:number){
  s/=100;l/=100;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  let r=0,g=0,b=0;if(h<60)[r,g,b]=[c,x,0];else if(h<120)[r,g,b]=[x,c,0];else if(h<180)[r,g,b]=[0,c,x];else if(h<240)[r,g,b]=[0,x,c];else if(h<300)[r,g,b]=[x,0,c];else[r,g,b]=[c,0,x];
  return `#${[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')}`;
}
const valid=(v:string)=>/^#[0-9a-f]{6}$/i.test(v);
function apply(color:string){
  if(!valid(color))return;
  const style=document.documentElement.style;
  style.setProperty('--blue',color);
  style.setProperty('--nexo-accent',color);
  style.setProperty('--nexo-accent-soft',color+'18');
}
export function useNexoPalette(){useEffect(()=>{try{apply(localStorage.getItem('nexo-accent')||'#4968e8')}catch{}},[])}
export default function Palette(){
  const [color,setColor]=useState('#4968e8');
  const [hue,setHue]=useState(218);
  const [hex,setHex]=useState('#4968e8');
  useEffect(()=>{try{const c=localStorage.getItem('nexo-accent');if(c&&valid(c)){setColor(c);setHex(c)}}catch{}},[]);
  function choose(c:string){if(!valid(c))return;setColor(c);setHex(c);apply(c);try{localStorage.setItem('nexo-accent',c)}catch{}}
  const family=paletteHues.find(p=>p.h===hue)||paletteHues[0];
  return <section className="panel palette-panel"><h2>Temas e cores</h2><p className="setting-copy">Escolha uma família de cores e um tom para o NEXO.</p>
    <div className="palette-hues">{paletteHues.map(p=><button key={p.name} className={p.h===hue?'selected':''} onClick={()=>setHue(p.h)}><i style={{background:hslToHex(p.h,p.s||78,52)}}/>{p.name}</button>)}</div>
    <div className="palette-tones">{(family.s?[12,18,24,30]:[48,62,74,86]).flatMap(s=>[72,61,50,40,31].map(l=>hslToHex(hue,s,l))).map(c=><button key={c} aria-label={c} className={c===color?'selected':''} style={{background:c}} onClick={()=>choose(c)}/>)}</div>
    <div className="palette-custom"><label>Cor personalizada <input value={hex} maxLength={7} onChange={e=>setHex(e.target.value)} onBlur={()=>{if(valid(hex))choose(hex);else setHex(color)}}/></label><input aria-label="Selecionar cor" type="color" value={color} onChange={e=>choose(e.target.value)}/></div>
  </section>
}
