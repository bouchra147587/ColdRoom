'use client';
import {uid} from '@/lib/uid';
import {useApp,useStored} from '@/lib/app'; import {UNITS,defaults,type Item} from '@/lib/calculations';
export default function Prices(){const{t,lang}=useApp(),[s,set,ready]=useStored('cr-settings',defaults);if(!ready)return null;
 const edit=(id:string,x:Partial<Item>)=>set({...s,catalog:s.catalog.map(i=>i.id===id?{...i,...x}:i)}),num=(v:string)=>Math.max(0,Number(v)||0);
 return<><p>{t.pricesNote}</p><section className="card"><table><thead><tr>{[t.item,t.unit,t.price,t.formula,t.defaultQty,''].map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{s.catalog.map(i=><tr key={i.id}>
  <td><input value={i[lang]} onChange={e=>edit(i.id,{[lang]:e.target.value})}/></td><td><select value={i.unit} onChange={e=>edit(i.id,{unit:e.target.value})}>{[...new Set([...Object.keys(UNITS),...(s.units??[]),i.unit])].map(u=><option key={u}>{u}</option>)}</select></td><td><input type="number" min="0" value={i.price} onChange={e=>edit(i.id,{price:num(e.target.value)})}/></td><td><bdi>{i.formula}</bdi></td>
  <td>{i.formula==='fixed'&&<input type="number" min="0" value={i.qty} onChange={e=>edit(i.id,{qty:num(e.target.value)})}/>}</td><td><button className="btn" onClick={()=>set({...s,catalog:s.catalog.filter(x=>x.id!==i.id)})}>{t.del}</button></td></tr>)}</tbody></table>
  <button className="btn mt-3" onClick={()=>set({...s,catalog:[...s.catalog,{id:uid(),fr:'',ar:'',unit:'u',price:0,formula:'fixed',qty:1}]})}>{t.add}</button></section>
 <section className="card grid gap-3 sm:grid-cols-3">{(['tva','pct','waste'] as const).map(k=><label key={k}>{k==='tva'?t.tva+' (%)':t[k]}<input type="number" min="0" value={s[k]} onChange={e=>set({...s,[k]:num(e.target.value)})}/></label>)}
  <label className="flex gap-2"><input type="checkbox" checked={s.roundUp} onChange={e=>set({...s,roundUp:e.target.checked})}/>{t.roundUp}</label>
  <label>{t.customUnits}<input defaultValue={(s.units??[]).join(', ')} onBlur={e=>set({...s,units:e.target.value.split(',').map(x=>x.trim()).filter(Boolean)})}/></label>
  {(['name','address','phone','email','rc'] as const).map(k=><label key={k}>{k==='name'?t.company:t[k]}<input value={s.company[k]} onChange={e=>set({...s,company:{...s.company,[k]:e.target.value}})}/></label>)}</section></>}
