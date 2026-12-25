'use client';
import {useState} from 'react';
import {Canvas} from '@react-three/fiber';
import {OrbitControls,Edges,Html,Line} from '@react-three/drei';
import {useApp} from '@/lib/app';
import type {Room,Door} from '@/lib/calculations';

type V=[number,number,number];
const Box=({p,s,c='#eef1f4',o=1}:{p:V;s:V;c?:string;o?:number})=><mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} transparent={o<1} opacity={o} metalness={.15} roughness={.55}/><Edges color="#8b97a8"/></mesh>;
const Dim=({a,b,text}:{a:V;b:V;text:string})=><><Line points={[a,b]} color="#1d5fd6" lineWidth={2}/><Html center position={[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]}><bdi dir="ltr" className="whitespace-nowrap rounded bg-white px-1 text-xs font-bold text-blue-800 shadow">{text}</bdi></Html></>;
const sides=['front','back','left','right'] as const;

export default function Room3D({room,lights,onDoor}:{room:Room;lights:number;onDoor:(d:Door)=>void}){
 const{t}=useApp(),[full,setFull]=useState(false);
 const[show,set]=useState({ceil:false,dims:true,equip:true,led:true,front:true,back:true,left:true,right:true});
 const[view,setView]=useState({top:false,n:0});
 const{L,W,H,door}=room,e=room.thickness/1000,m=Math.max(L,W,H);
 const dw=Math.min(door.w,(door.wall==='front'||door.wall==='back'?L:W)),dh=Math.min(door.h,H);
 const toggle=(k:keyof typeof show,label:string)=><label key={k} className="flex items-center gap-1"><input type="checkbox" checked={show[k]} onChange={()=>set({...show,[k]:!show[k]})}/>{label}</label>;
 const wall=(side:Door['wall'])=>{const alongX=side==='front'||side==='back',len=alongX?L:W,n=Math.ceil(len/1.15),pw=len/n,sign=side==='front'||side==='right'?1:-1,off=sign*((alongX?W:L)/2-e/2);
  const at=(u:number,y:number,d=0):V=>alongX?[u,y,off+d*sign]:[off+d*sign,y,u];
  const size=(w:number,h:number,d:number):V=>alongX?[w,h,d]:[d,h,w];
  return<group key={side} visible={show[side]}>{Array.from({length:n},(_,i)=><Box key={i} p={at(-len/2+pw*(i+.5),H/2)} s={size(pw-.015,H,e)}/>)}
   {door.wall===side&&<><Box p={at((door.pos/100-.5)*(len-dw),dh/2,e)} s={size(dw,dh,e)} c="#9fb3c8"/><Box p={at((door.pos/100-.5)*(len-dw),dh+.08,e)} s={size(dw*1.8,.08,e*1.5)} c="#475569"/></>}</group>};
 const cols=Math.ceil(Math.sqrt(lights)),rows=cols?Math.ceil(lights/cols):0;
 return<section className={'card no-print space-y-2 flex flex-col '+(full?'fixed inset-0 z-50 overflow-auto! rounded-none! pt-[calc(1rem+env(safe-area-inset-top))]!':'')}>
  <div className="flex flex-wrap gap-3 items-center text-sm"><h2 className="font-bold">{t.sim}</h2>
   {toggle('ceil',t.ceil)}{toggle('dims',t.dimsShow)}{toggle('equip',t.equip)}{toggle('led',t.led)}<span>{t.wallsShow}:</span>{sides.map(s=>toggle(s,t[s]))}
   <button className="btn" onClick={()=>setView({top:!view.top,n:view.n+1})}>{view.top?t.persp:t.top}</button>
   <button className="btn" onClick={()=>setView({top:false,n:view.n+1})}>{t.reset}</button>
   <button className="btn" onClick={()=>setFull(!full)}>{t.full}</button></div>
  <div className="h-[55vh] min-h-72 md:h-[420px] shrink-0 grow bg-slate-100 rounded" dir="ltr">
   <Canvas key={`${view.n}-${L}-${W}-${H}`} shadows frameloop="demand" camera={{position:view.top?[0,m*2,.01]:[m*1.1,m*.9,m*1.3],fov:42,far:m*20}}>
    <ambientLight intensity={1.1}/><directionalLight position={[m,m*2,m]} intensity={1.4} castShadow/>
    <Box p={[0,-.06,0]} s={[L,.12,W]} c="#cbd2da"/>{sides.map(wall)}
    {show.ceil&&<Box p={[0,H+e/2,0]} s={[L,e,W]} o={.45}/>}
    {show.led&&Array.from({length:Math.min(lights,100)},(_,i)=><Box key={i} p={[((i%cols+.5)/cols-.5)*L,H-.06,((Math.floor(i/cols)+.5)/rows-.5)*W]} s={[Math.min(1.2,L/cols*.6),.06,.15]} c="#fde68a"/>)}
    {show.equip&&<Box p={[0,H-.45,-W/2+e+.3]} s={[Math.min(2,L*.6),.5,.5]} c="#64748b"/>}
    {show.dims&&<><Dim a={[-L/2,0,W/2+.7]} b={[L/2,0,W/2+.7]} text={`L = ${L} m`}/><Dim a={[L/2+.7,0,-W/2]} b={[L/2+.7,0,W/2]} text={`W = ${W} m`}/><Dim a={[-L/2-.4,0,W/2+.4]} b={[-L/2-.4,H,W/2+.4]} text={`H = ${H} m`}/></>}
    <OrbitControls target={[0,H/3,0]}/>
   </Canvas></div>
  <div className="grid gap-2 grid-cols-2 sm:grid-cols-4 text-sm">
   <label>{t.door}<select value={door.wall} onChange={x=>onDoor({...door,wall:x.target.value as Door['wall']})}>{sides.map(s=><option key={s} value={s}>{t[s]}</option>)}</select></label>
   <label>{t.pos_}<input type="range" min="0" max="100" value={door.pos} onChange={x=>onDoor({...door,pos:+x.target.value})}/></label>
   {(['w','h'] as const).map(k=><label key={k}>{k==='w'?t.dw:t.dh}<input type="number" min="0.5" step="0.1" value={door[k]} onChange={x=>onDoor({...door,[k]:Math.max(0,+x.target.value)})}/></label>)}</div>
  <small>{t.visual}</small></section>}
