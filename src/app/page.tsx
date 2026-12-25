'use client';
import {uid} from '@/lib/uid';
import {useEffect,useState} from 'react';
import {useApp,useStored} from '@/lib/app';
import dynamic from 'next/dynamic';
import {UNITS,newRoom,migrate,roomView,totals as sumAll,defaults,equipmentDefaults,geometry,quote,amountWords,type Project,type Line} from '@/lib/calculations';
import {downloadPdf} from '@/lib/pdf';

const Room3D=dynamic(()=>import('@/components/Room3D'),{ssr:false,loading:()=><div className="card h-96"/>});

export default function Page(){
 const{t,lang,money}=useApp();
 const[settings,,r1]=useStored('cr-settings',defaults),[projects,setProjects,r2]=useStored<Project[]>('cr-projects',[]);
 const[p,setRaw]=useState<Project|null>(null),[cur,setCur]=useState(0),[saved,setSaved]=useState(false);
 useEffect(()=>{if(!r1||!r2||p)return;const id=new URLSearchParams(location.search).get('id');
  const old=projects.find(x=>x.id===id);
  if(projects.some(x=>!x.rooms)&&!localStorage.getItem('cr-projects-backup'))localStorage.setItem('cr-projects-backup',JSON.stringify(projects));
  setRaw(migrate(old??{id:uid(),number:'FP-'+Date.now().toString().slice(-8),date:new Date().toLocaleDateString('fr-FR'),name:'',client:'',location:'',type:'pos',L:12,W:12,H:3.5,thickness:100,overrides:{},equipment:equipmentDefaults(),settings}))},[r1,r2,p,projects,settings]);
 if(!p?.rooms)return null;
 const rooms=p.rooms,room=rooms[cur]??rooms[0],v=roomView(p,room),all=sumAll(p);
 const commit=(n:Project)=>{setRaw(n);setSaved(false)};
 const setRooms=(n:typeof rooms)=>commit({...p,rooms:n});
 const up=(x:any)=>{const{name,client,location,settings,...r}=x;commit({...p,...JSON.parse(JSON.stringify({name,client,location,settings})),rooms:rooms.map(o=>o.rid===room.rid?{...o,...r}:o)})};
 const units=[...Object.keys(UNITS),...(settings.units??[])];
 const unitSelect=(value:string,set:(u:string)=>void)=><select aria-label={t.unit} value={value} onChange={e=>set(e.target.value)}>{[...new Set([...units,value])].map(u=><option key={u} value={u}>{u}{UNITS[u]?' – '+UNITS[u][lang==='ar'?1:0]:''}</option>)}</select>;
 const eq=(id:string,x:Partial<Line>)=>up({equipment:p.equipment.map(e=>e.id===id?{...e,...x}:e)});
 const num=(v:string)=>Math.max(0,Number(v)||0);
 const valid=rooms.every(r=>r.L>0&&r.W>0&&r.H>0&&r.thickness>0),g=geometry(v.L,v.W,v.H),q=quote(v),label=(l:Line)=>lang==='ar'?l.ar:l.fr;
 const formulas={plinthe:'P × 2',sanitaire:'P + 4 × H',perimeter:'P',width:'W',fixed:t.fixed,panel:`(L×W + P×H) + ${p.settings.waste}%`};
 const totals=[[t.ht,all.ht],[t.net,all.ht],[`${t.tva} ${p.settings.tva}%`,all.tva],[t.ttc,all.ttc]]as const;
 return<>
  <section className="no-print flex gap-3 overflow-x-auto snap-x md:flex-wrap">
   {all.rooms.map(({r,q:rq,g:rg},i)=><div key={r.rid} className={'card shrink-0 min-w-64 snap-start '+(r.rid===room.rid?'border-blue-600! border-2':'')}>
    <button className="block text-start cursor-pointer" onClick={()=>setCur(i)}><b>{r.room}</b> <span className={'text-xs rounded px-2 '+(r.type==='pos'?'bg-teal-100':'bg-indigo-100')}>{t[r.type]}</span><div><bdi>{r.L}×{r.W}×{r.H} m</bdi></div><div><bdi>{rg.total} m² · {rg.volume} m³</bdi></div><div>{t.ht}: {money(rq.ht)}</div></button>
    <div className="flex gap-1 mt-2"><button className="btn" onClick={()=>{setRooms([...rooms,{...structuredClone(r),rid:uid(),room:r.room+' (2)'}]);setCur(rooms.length)}}>{t.dup}</button>{rooms.length>1&&<button className="btn" onClick={()=>{if(confirm(t.del+' '+r.room+' ?')){setRooms(rooms.filter(o=>o.rid!==r.rid));setCur(0)}}}>{t.del}</button>}</div></div>)}
   <button className="btn" onClick={()=>{setRooms([...rooms,newRoom(rooms.length+1)]);setCur(rooms.length)}}>+ {t.addRoom}</button></section>
  <section className="card no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
   {(['name','client','location'] as const).map(k=><label key={k}>{t[k]}<input value={p[k]} onChange={e=>up({[k]:e.target.value})}/></label>)}
   <label>{t.roomName}<input value={room.room} onChange={e=>up({room:e.target.value})}/></label>
   <label>{t.type}<select value={v.type} onChange={e=>up({type:e.target.value as 'pos'|'neg'})}><option value="pos">{t.pos}</option><option value="neg">{t.neg}</option></select></label>
   {(['L','W','H','thickness'] as const).map(k=><label key={k}>{t[k]}<input type="number" inputMode="decimal" min="0" step="any" value={v[k]||''} onChange={e=>up({[k]:num(e.target.value)})}/></label>)}
  </section>
  {!valid&&<p role="alert" className="text-red-700">{t.invalid}</p>}
  <section className="no-print grid gap-3 grid-cols-2 lg:grid-cols-5">{([[t.ceiling,g.ceiling,'m²',`${v.L} × ${v.W}`],[t.perimeter,g.perimeter,'m',`2 × (${v.L} + ${v.W})`],[t.walls,g.walls,'m²',`${g.perimeter} × ${v.H}`],[t.total,g.total,'m²',`${g.ceiling} + ${g.walls}`],[t.volume,g.volume,'m³',`${v.L} × ${v.W} × ${v.H}`]] as const).map(([a,v,u,f])=><div className="card" key={a}>{a}<div className="text-2xl font-bold" dir="ltr">{v} {u}</div><small dir="ltr">{f}</small></div>)}</section>
  {valid&&<Room3D key={room.rid} room={room} lights={q.lines.find(l=>l.id==='eclairage')?.qty??0} onDoor={door=>up({door})}/>}
  <section className="card no-print"><h2 className="font-bold">{t.lines}</h2><table><thead><tr>{[t.item,t.unit,t.qty,t.price,t.amount,''].map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>
   {q.lines.map(l=><tr key={l.id}>{l.group==='equip'?<>
     <td><input aria-label={t.item} value={label(l)} onChange={e=>eq(l.id,{[lang]:e.target.value})}/></td><td>{unitSelect(l.unit,unit=>eq(l.id,{unit}))}</td>
     <td><input aria-label={t.qty} type="number" min="0" value={l.qty} onChange={e=>eq(l.id,{qty:num(e.target.value)})}/></td></>:<>
     <td>{label(l)}<div className="text-xs text-slate-500">{l.manual?t.manual:l.formula==='fixed'?t.fixed:t.auto}: <bdi>{formulas[l.formula]}</bdi></div></td><td>{unitSelect(l.unit,unit=>up({settings:{...p.settings,catalog:p.settings.catalog.map(c=>c.id===l.id?{...c,unit}:c)}}))}</td>
     <td><input aria-label={t.qty} type="number" min="0" step="any" className={l.manual?'bg-amber-50!':''} value={l.qty} onChange={e=>up({overrides:{...v.overrides,[l.id]:num(e.target.value)}})}/></td></>}
    <td><input aria-label={t.price} type="number" min="0" value={l.price} onChange={e=>{const price=num(e.target.value);l.group==='equip'?eq(l.id,{price}):up({settings:{...p.settings,catalog:p.settings.catalog.map(c=>c.id===l.id?{...c,price}:c)}})}}/></td>
    <td>{money(l.total)}</td><td>{l.group==='equip'?<button className="btn" onClick={()=>up({equipment:v.equipment.filter(e=>e.id!==l.id)})}>{t.del}</button>:l.manual&&<button className="btn" onClick={()=>{const o={...v.overrides};delete o[l.id];up({overrides:o})}}>{t.reset}</button>}</td></tr>)}
  </tbody></table><button className="btn mt-3" onClick={()=>up({equipment:[...v.equipment,{id:uid(),fr:'',ar:'',unit:'u',price:0,qty:1,formula:'fixed',group:'equip'}]})}>{t.add}</button></section>
  {all.rooms.some(x=>x.q.lines.some(l=>l.qty>0&&!l.price))&&<p className="no-print text-amber-700">{t.noPrice}</p>}
  <section className="card"><div className="print-only"><h1 className="text-xl font-bold">{p.settings.company.name}</h1><p>{p.settings.company.address} {p.settings.company.phone} {p.settings.company.email} {p.settings.company.rc}</p></div>
   <h2 className="font-bold text-lg">{t.proforma} <bdi>{p.number}</bdi></h2><p>{p.date} | {p.client} | {p.name}</p>
   {all.rooms.map(({r,q:rq})=><div key={r.rid} className="print-only"><h3 className="font-bold mt-3">{r.room} – {t[r.type]} – <bdi>{r.L}×{r.W}×{r.H} m, {r.thickness} mm</bdi></h3><table><thead><tr>{['N°',t.item,t.unit,t.qty,t.price,t.amount].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rq.lines.filter(l=>l.qty>0).map((l,i)=><tr key={l.id}><td>{i+1}</td><td>{label(l)}</td><td>{l.unit}</td><td>{l.qty}</td><td>{money(l.price)}</td><td>{money(l.total)}</td></tr>)}{rq.markup>0&&<tr><td/><td colSpan={4}>{t.markup} {p.settings.pct}%</td><td>{money(rq.markup)}</td></tr>}</tbody></table><p>{t.ht}: {money(rq.ht)}</p></div>)}
   <h3 className="font-bold mt-3">{t.summary} ({rooms.length})</h3><p><bdi>{t.ceiling}: {all.ceiling} m² · {t.walls}: {all.walls} m² · {t.total}: {all.surface} m² · {t.volume}: {all.volume} m³</bdi></p>
   <table className="max-w-md ms-auto"><tbody>{totals.map(([a,v])=><tr key={a}><th>{a}</th><td className="text-end">{money(v)}</td></tr>)}</tbody></table>
   <p className="mt-3">{t.words}: <bdi lang="fr">{amountWords(all.ttc)}</bdi></p><p className="text-sm no-print">{t.wordsNote} {t.pdfNote}</p>
   <div className="no-print flex flex-wrap gap-2 mt-3">
    <button className="btn" disabled={!valid} onClick={()=>{setProjects([p,...projects.filter(x=>x.id!==p.id)]);setSaved(true)}}>{saved?t.saved:t.save}</button>
    <button className="btn" disabled={!valid} onClick={()=>downloadPdf(p)}>{t.pdf}</button><button className="btn" disabled={!valid} onClick={()=>print()}>{t.print}</button></div>
  </section>
  <div className="no-print md:hidden fixed inset-x-0 z-20 bottom-[calc(4rem+env(safe-area-inset-bottom))] flex items-center justify-between gap-3 border-t bg-white px-4 py-2 shadow-lg"><div><small>{t.ttc}</small><div className="font-bold text-lg">{money(all.ttc)}</div></div><button className="btn bg-blue-700! text-white!" disabled={!valid} onClick={()=>{setProjects([p,...projects.filter(x=>x.id!==p.id)]);setSaved(true)}}>{saved?t.saved:t.save}</button></div></>}
