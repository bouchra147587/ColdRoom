'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Calculator,History,Tags,Menu} from 'lucide-react';
import {fr} from '@/locales/fr'; import {ar} from '@/locales/ar';

export function useStored<T>(key:string,initial:T){const[v,set]=useState<T>(initial),[ready,setReady]=useState(false);
 useEffect(()=>{try{const s=localStorage.getItem(key);if(s)set(JSON.parse(s))}catch{}setReady(true)},[key]);
 const save=(n:T)=>{set(n);try{localStorage.setItem(key,JSON.stringify(n))}catch{alert('localStorage')}};
 return[v,save,ready]as const}
const Ctx=createContext({t:fr,lang:'fr' as 'fr'|'ar',money:(n:number)=>String(n)});
export const useApp=()=>useContext(Ctx);
export function Shell({children}:{children:ReactNode}){
 const[lang,setLang]=useStored<'fr'|'ar'>('cr-lang','fr'),[open,setOpen]=useState(true);
 const t=lang==='ar'?ar:fr,path=usePathname();
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'},[lang]);
 // libellés des cellules pour l'affichage en cartes sur téléphone
 useEffect(()=>{const label=()=>Array.from(document.querySelectorAll('table')).forEach(tb=>{const h=Array.from(tb.querySelectorAll('thead th')).map(x=>x.textContent??'');Array.from(tb.querySelectorAll('tbody tr')).forEach(r=>Array.from(r.children).forEach((c,i)=>c.setAttribute('data-label',h[i]??'')))});
  label();const o=new MutationObserver(label);o.observe(document.body,{childList:true,subtree:true,characterData:true});return()=>o.disconnect()},[]);
 const money=(n:number)=>n.toLocaleString(lang==='ar'?'ar-DZ':'fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+(lang==='ar'?' دج':' DA');
 const nav=[['/',t.calc,Calculator],['/history',t.history,History],['/prices',t.prices,Tags]]as const;
 return<Ctx.Provider value={{t,lang,money}}><div className="flex min-h-screen">
  <aside className="no-print max-md:hidden bg-[#0f2444] text-white p-3 shrink-0">
   <button aria-label="menu" className="p-2" onClick={()=>setOpen(!open)}><Menu/></button>
   <nav className="mt-4 space-y-1">{nav.map(([href,label,Icon])=><Link key={href} href={href} title={label} className="flex gap-3 rounded p-2 hover:bg-white/10"><Icon size={20}/>{open&&<span className="hidden md:inline">{label}</span>}</Link>)}</nav>
  </aside>
  <div className="flex-1 min-w-0"><header className="no-print sticky top-0 z-20 flex justify-between items-center border-b bg-white px-4 md:px-6 py-2 pt-[calc(.5rem+env(safe-area-inset-top))]"><strong className="text-lg">ColdRoom Pro</strong>
   <button className="btn" onClick={()=>setLang(lang==='fr'?'ar':'fr')}>{lang==='fr'?'AR':'FR'}</button></header>
   <main className="p-3 md:p-6 space-y-4 max-md:pb-44">{children}</main></div>
  <nav className="no-print md:hidden fixed inset-x-0 bottom-0 z-30 flex bg-[#0f2444] text-white pb-[env(safe-area-inset-bottom)]">{nav.map(([href,label,Icon])=><Link key={href} href={href} className={'flex-1 h-16 flex flex-col items-center justify-center gap-1 text-xs '+(path===href?'bg-white/15 font-bold':'opacity-75')}><Icon size={22}/>{label}</Link>)}</nav>
 </div></Ctx.Provider>}
