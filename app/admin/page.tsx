'use client';

import {useEffect,useMemo,useState,type FormEvent} from 'react';
import {ArrowDown,ArrowUp,Eye,EyeOff,LogOut,Plus,Save,Settings,Trash2} from 'lucide-react';

type Project={id:string;title:string;category:string;description:string;link:string;cover:string;style:string;column:number;order:number;size:'small'|'medium'|'large';visible:boolean};
type Config={version:number;projects:Project[]};
const OWNER='PRAMODZACHJACOB',REPO='pramodzachjacob.github.io',FILE='public/portfolio-projects.json';
const empty:Project={id:'project-'+Date.now(),title:'New project',category:'Advertisement',description:'',link:'',cover:'',style:'coral',column:1,order:0,size:'large',visible:true};
function encodeBase64(value:string){const bytes=new TextEncoder().encode(value);let binary='';bytes.forEach(b=>binary+=String.fromCharCode(b));return btoa(binary)}
export default function AdminPage(){
 const [token,setToken]=useState(''),[config,setConfig]=useState<Config|null>(null),[sha,setSha]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 const [selected,setSelected]=useState<string|null>(null);
 const projects=useMemo(()=>config?.projects.slice().sort((a,b)=>a.column-b.column||a.order-b.order)||[],[config]);
 useEffect(()=>{setToken(sessionStorage.getItem('zj-admin-token')||'')},[]);
 async function load(value=token){
  setBusy(true);setError('');setMessage('');
  try{const response=await fetch('https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/'+FILE,{headers:{Authorization:'Bearer '+value,Accept:'application/vnd.github+json'}});const data=await response.json();if(!response.ok)throw new Error(data.message||'Could not read portfolio settings.');const decoded=decodeURIComponent(escape(atob(data.content.replace(/\\n/g,''))));setConfig(JSON.parse(decoded));setSha(data.sha);sessionStorage.setItem('zj-admin-token',value);setToken(value);setMessage('Portfolio settings loaded.')}
  catch(e){setError(e instanceof Error?e.message:'Could not load settings.')}finally{setBusy(false)}
 }
 async function save(){
  if(!config||!token)return;setBusy(true);setError('');setMessage('');
  try{const response=await fetch('https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/'+FILE,{method:'PUT',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message:'Update portfolio from admin dashboard',content:encodeBase64(JSON.stringify(config,null,2)+'\\n'),sha,branch:'main'})});const data=await response.json();if(!response.ok)throw new Error(data.message||'Could not save changes.');setSha(data.content.sha);setMessage('Saved to GitHub. Your public site will update after GitHub Pages finishes publishing.')}
  catch(e){setError(e instanceof Error?e.message:'Could not save changes.')}finally{setBusy(false)}
 }
 function update(id:string,patch:Partial<Project>){setConfig(c=>c?({...c,projects:c.projects.map(p=>p.id===id?{...p,...patch}:p)}):c)}
 function move(id:string,direction:number){if(!config)return;const item=config.projects.find(p=>p.id===id);if(!item)return;const column=config.projects.filter(p=>p.column===item.column).sort((a,b)=>a.order-b.order);const index=column.findIndex(p=>p.id===id),target=column[index+direction];if(!target)return;setConfig(c=>c?({...c,projects:c.projects.map(p=>p.id===id?{...p,order:target.order}:p.id===target.id?{...p,order:item.order}:p)}):c)}
 function add(){const item={...empty,id:'project-'+crypto.randomUUID(),order:config?.projects.length||0};setConfig(c=>c?({...c,projects:[...c.projects,item]}):{version:1,projects:[item]});setSelected(item.id)}
 function logout(){sessionStorage.removeItem('zj-admin-token');setToken('');setConfig(null);setSha('');setMessage('Signed out.')}
 return <main className="shell" style={{paddingBlock:40,minHeight:'100vh'}}>
  <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:16,flexWrap:'wrap',marginBottom:28}}><div><p className="eyebrow">ZACH JACOB · PRIVATE TOOLS</p><h1 style={{fontSize:38,letterSpacing:'-.05em'}}>Portfolio admin</h1><p style={{color:'var(--muted)',fontSize:13}}>Manage project details and gallery layout.</p></div><a className="button neu" href="/">View portfolio</a></header>
  {!config?<section className="neu" style={{padding:24,borderRadius:22,maxWidth:650}}><h2 style={{fontSize:23,marginBottom:8}}>Connect GitHub</h2><p style={{fontSize:12,color:'var(--muted)',marginBottom:18}}>Create a fine-grained GitHub token with access to this repository only and Contents: Read and write. It is kept only in this browser tab session and is never saved in the website code.</p><label className="field"><span>GitHub access token</span><input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} placeholder="github_pat_..." /></label><button className="button accent-button neu" disabled={busy||!token} onClick={()=>load()}>{busy?'Connecting…':'Connect and load projects'}</button></section>:<>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}><button className="button accent-button neu" onClick={save} disabled={busy}><Save size={16}/>{busy?'Saving…':'Save changes'}</button><button className="button neu" onClick={add}><Plus size={16}/>Add project</button><button className="button neu" onClick={logout}><LogOut size={16}/>Disconnect</button></div>
   <p style={{fontSize:12,color:'var(--muted)',marginBottom:16}}>Edits are saved to GitHub and automatically published. Media files must first be uploaded into the repository's public folder; paste their public path below.</p>
   {projects.map((p,i)=><section key={p.id} className="neu" style={{padding:18,borderRadius:18,marginBottom:14,display:'grid',gridTemplateColumns:'minmax(0,1fr) auto',gap:16}}>
    <div style={{minWidth:0}}><div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',marginBottom:12}}><strong>{p.title||'Untitled project'}</strong><span style={{fontSize:11,color:'var(--muted)'}}>Project {i+1}</span></div>
     <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:10}}>
      <label className="field"><span>Title</span><input value={p.title} onChange={e=>update(p.id,{title:e.target.value})}/></label>
      <label className="field"><span>Category</span><input value={p.category} onChange={e=>update(p.id,{category:e.target.value})}/></label>
      <label className="field"><span>Video / project URL</span><input value={p.link} onChange={e=>update(p.id,{link:e.target.value})}/></label>
      <label className="field"><span>Thumbnail path</span><input value={p.cover} onChange={e=>update(p.id,{cover:e.target.value})}/></label>
      <label className="field"><span>Column</span><select value={p.column} onChange={e=>update(p.id,{column:Number(e.target.value),order:config.projects.filter(x=>x.column===Number(e.target.value)).length})}><option value={1}>Left</option><option value={2}>Centre</option><option value={3}>Right</option></select></label>
      <label className="field"><span>Card size</span><select value={p.size} onChange={e=>update(p.id,{size:e.target.value as Project['size']})}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></label>
      <label className="field"><span>Description</span><input value={p.description} onChange={e=>update(p.id,{description:e.target.value})}/></label>
     </div>
    </div>
    <div style={{display:'flex',flexDirection:'column',gap:7,alignItems:'center'}}><button className="icon-button neu" title="Move up" onClick={()=>move(p.id,-1)}><ArrowUp size={17}/></button><button className="icon-button neu" title="Move down" onClick={()=>move(p.id,1)}><ArrowDown size={17}/></button><button className="icon-button neu" title={p.visible?'Hide':'Show'} onClick={()=>update(p.id,{visible:!p.visible})}>{p.visible?<Eye size={17}/>:<EyeOff size={17}/>}</button><button className="icon-button neu" title="Remove project" onClick={()=>{if(confirm('Remove this project from the portfolio?'))setConfig(c=>c?({...c,projects:c.projects.filter(x=>x.id!==p.id)}):c)}}><Trash2 size={17}/></button></div>
   </section>)}
   <button className="button accent-button neu" onClick={save} disabled={busy}><Save size={16}/>Save all changes</button>
  </>}
  {error&&<p role="alert" style={{color:'#b33',marginTop:18,fontSize:13}}>{error}</p>}{message&&<p role="status" style={{color:'var(--purple)',marginTop:18,fontSize:13}}>{message}</p>}
 </main>
}
