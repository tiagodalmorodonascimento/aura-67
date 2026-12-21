'use client';
import { useRef, useState } from 'react';

const keys=['nexo-workspace-v1','nexo-postits','nexo-candle','nexo-theme','nexo-instinto','nexo-accent'];
export default function CloudBackup() {
  const input=useRef<HTMLInputElement>(null);
  const [message,setMessage]=useState('');
  function download() {
    const storage:Record<string,string>={};
    for(const key of keys) {const value=localStorage.getItem(key);if(value!==null)storage[key]=value;}
    const blob=new Blob([JSON.stringify({format:'nexo-backup-v1',exportedAt:new Date().toISOString(),storage},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='nexo-backup.json';a.click();URL.revokeObjectURL(url);
    setMessage('Cópia exportada.');
  }
  async function restore(file?:File) {
    if(!file)return;
    try {
      const data=JSON.parse(await file.text());
      if(data.format!=='nexo-backup-v1'||!data.storage||typeof data.storage!=='object')throw new Error();
      for(const key of keys) if(data.storage[key]!==undefined) {
        if(typeof data.storage[key]!=='string')throw new Error();
        if(key!=='nexo-theme'&&key!=='nexo-accent')JSON.parse(data.storage[key]);
      }
      if(!window.confirm('Substituir os dados locais do Nexo por esta cópia?'))return;
      for(const key of keys) {if(typeof data.storage[key]==='string')localStorage.setItem(key,data.storage[key]);else localStorage.removeItem(key);}
      window.location.reload();
    } catch {setMessage('Não foi possível importar esta cópia.');}
  }
  return <section className="panel"><h2>Cópia de dados</h2>
    <p className="setting-copy">Exporte uma cópia para enviá-la ao Supabase pelo terminal ou importe uma cópia baixada.</p>
    <div className="dialog-options"><button onClick={download}>Exportar cópia</button><button onClick={()=>input.current?.click()}>Importar cópia</button></div>
    <input ref={input} type="file" accept="application/json,.json" hidden onChange={e=>void restore(e.target.files?.[0])}/>
    {message&&<small role="status">{message}</small>}
  </section>;
}
