'use client';

import { CSSProperties, PointerEvent, useEffect, useRef, useState } from 'react';

export default function Candle(){
  const [lit,setLit]=useState(true);
  const [blackout,setBlackout]=useState(false);
  const [position,setPosition]=useState({x:0,y:120});
  const drag=useRef<{startX:number;startY:number;x:number;y:number;moved:boolean}|null>(null);
  const clickTimer=useRef<ReturnType<typeof setTimeout>|null>(null),lastClick=useRef(0);

  useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('nexo-candle')||'null');setPosition(saved?.position??{x:Math.max(255,innerWidth-118),y:120});setLit(saved?.lit??true);setBlackout(saved?.blackout??false)}catch{setPosition({x:Math.max(255,innerWidth-118),y:120})}return()=>{if(clickTimer.current)clearTimeout(clickTimer.current)}},[]);
  useEffect(()=>{try{localStorage.setItem('nexo-candle',JSON.stringify({position,lit,blackout}))}catch{}},[position,lit,blackout]);
  function start(e:PointerEvent<HTMLButtonElement>){drag.current={startX:e.clientX,startY:e.clientY,x:position.x,y:position.y,moved:false};e.currentTarget.setPointerCapture(e.pointerId)}
  function move(e:PointerEvent<HTMLButtonElement>){const state=drag.current;if(!state)return;const dx=e.clientX-state.startX,dy=e.clientY-state.startY;if(Math.hypot(dx,dy)>5)state.moved=true;if(!state.moved)return;setPosition({x:Math.max(244,Math.min(innerWidth-82,state.x+dx)),y:Math.max(82,Math.min(innerHeight-112,state.y+dy))})}
  function end(e:PointerEvent<HTMLButtonElement>){const state=drag.current;drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(!state||state.moved)return;const now=Date.now();if(now-lastClick.current<280){if(clickTimer.current)clearTimeout(clickTimer.current);clickTimer.current=null;lastClick.current=0;setBlackout(v=>{if(!v)setLit(true);return!v})}else{lastClick.current=now;clickTimer.current=setTimeout(()=>{setLit(v=>!v);lastClick.current=0;clickTimer.current=null},280)}}

  const lightStyle={'--candle-x':`${position.x+38}px`,'--candle-y':`${position.y+34}px`} as CSSProperties;
  return <>{blackout&&<div className={`candle-blackout ${lit?'has-light':''}`} style={lightStyle} aria-hidden="true"/>}<button className={`candle ${lit?'lit':'unlit'} ${blackout?'blackout-active':''}`} style={{left:position.x,top:position.y}} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{drag.current=null}} aria-label={`${lit?'Apagar':'Acender'} vela; arraste para mover; clique duas vezes para ${blackout?'sair da escuridão':'apagar a página'}`} aria-pressed={lit}><span className="candle-glow"/><span className="flame"><i/></span><span className="wick"/><span className="wax"><i/><b/></span><small>{blackout?'Duplo clique: sair':lit?'Clique para apagar':'Clique para acender'}</small></button></>
}
