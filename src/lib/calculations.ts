import {uid} from '@/lib/uid';
export type Item = { id:string; fr:string; ar:string; unit:string; price:number; formula:'plinthe'|'sanitaire'|'perimeter'|'width'|'fixed'|'panel'; qty:number };
export type Line = Item & { group:'acc'|'panel'|'equip' };
export type Settings = { catalog:Item[]; tva:number; pct:number; waste:number; units?:string[]; roundUp:boolean; company:{name:string;address:string;phone:string;email:string;rc:string} };
export type Door={wall:'front'|'back'|'left'|'right';pos:number;w:number;h:number};
export type Room={rid:string;room:string;type:'pos'|'neg';L:number;W:number;H:number;thickness:number;overrides:Record<string,number>;equipment:Line[];door:Door};
export type Project = { rooms?:Room[]; id:string; number:string; date:string; name:string; client:string; location:string; type:'pos'|'neg'; L:number; W:number; H:number; thickness:number; overrides:Record<string,number>; equipment:Line[]; settings:Settings };

const item=(id:string,fr:string,ar:string,unit:string,price:number,formula:Item['formula'],qty=0):Item=>({id,fr,ar,unit,price,formula,qty});
export const defaults:Settings={tva:19,pct:15,waste:0,roundUp:false,company:{name:'DIMAFROID',address:'',phone:'',email:'',rc:''},catalog:[
 item('plinthe','Plinthe','وزرة','m',700,'plinthe'), item('sanitaire','Sanitaire','زاوية صحية','m',750,'sanitaire'),
 item('udesol','U de sol','مقطع U للأرضية','m',1000,'perimeter'), item('corniere','Cornière','زاوية معدنية','m',970,'perimeter'),
 item('coquille','Coquille','قوقعة','m',550,'width'), item('embout','Embout','سدادة طرفية','PCS',300,'fixed',4),
 item('tj','TJ','TJ','u',15500,'fixed',2), item('eclairage','Éclairage','الإضاءة','PCS',0,'fixed',9),
 item('panel','Panneau isolant','لوح عازل','m²',0,'panel')]};
export const equipmentDefaults=():Line[]=>[['Groupe frigorifique','مجموعة التبريد'],['Évaporateur','المبخر'],['Condenseur','المكثف'],['Accessoires frigorifiques','ملحقات التبريد'],['Porte coulissante positive','باب منزلق موجب'],['Pose et mise en service','التركيب والتشغيل']]
 .map(([fr,ar],i)=>({...item('eq'+i,fr,ar,'u',0,'fixed',1),group:'equip' as const}));

const r2=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
export function geometry(L:number,W:number,H:number){const ceiling=r2(L*W),perimeter=r2(2*(L+W)),walls=r2(perimeter*H);return{ceiling,perimeter,walls,total:r2(ceiling+walls),volume:r2(ceiling*H)}}
export function autoQty(i:Item,p:Project){const g=geometry(p.L,p.W,p.H);
 if(i.formula==='panel'){const q=g.total*(1+p.settings.waste/100);return p.settings.roundUp?Math.ceil(r2(q)):r2(q)}
 return r2({plinthe:g.perimeter*2,sanitaire:g.perimeter+4*p.H,perimeter:g.perimeter,width:p.W,fixed:i.qty}[i.formula])}
export function quote(p:Project){
 const lines:(Line&{manual:boolean;total:number})[]=[...p.settings.catalog.map(i=>({...i,group:i.formula==='panel'?'panel' as const:'acc' as const})),...p.equipment]
  .map(i=>{const manual=p.overrides[i.id]!==undefined;const qty=i.group==='equip'?i.qty:manual?p.overrides[i.id]:autoQty(i,p);return{...i,qty,manual,total:r2(qty*i.price)}});
 const sum=(g:string)=>r2(lines.filter(l=>l.group===g).reduce((s,l)=>s+l.total,0));
 const accessories=sum('acc'),markup=r2(accessories*p.settings.pct/100),ht=r2(accessories+markup+sum('panel')+sum('equip')),tva=r2(ht*p.settings.tva/100);
 return{lines,accessories,markup,ht,tva,ttc:r2(ht+tva)}}

const U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const D=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
function below100(n:number,last:boolean):string{if(n<20)return U[n];const t=Math.floor(n/10);let u=n%10;if(t===7||t===9)u+=10;
 if(!u)return D[t]+(t===8&&last?'s':'');return D[t]+((u===1||u===11)&&t<8?' et ':'-')+U[u]}
function below1000(n:number,last:boolean){const h=Math.floor(n/100),r=n%100,out:string[]=[];if(h)out.push((h>1?U[h]+' ':'')+'cent'+(h>1&&!r&&last?'s':''));if(r)out.push(below100(r,last));return out.join(' ')}
export function words(n:number):string{if(!n)return U[0];const out:string[]=[];
 for(const[v,name]of[[1e9,'milliard'],[1e6,'million']]as const){const q=Math.floor(n/v);if(q){out.push(words(q)+' '+name+(q>1?'s':''));n%=v}}
 const k=Math.floor(n/1000);if(k)out.push((k>1?below1000(k,false)+' ':'')+'mille');if(n%1000)out.push(below1000(n%1000,true));return out.join(' ')}
export function amountWords(x:number){const c=Math.round(x*100),d=Math.floor(c/100),r=c%100;return words(d)+(d>=1e6&&d%1e6===0?' de':'')+' dinars algériens'+(r?' et '+words(r)+' centimes':'')}

export const UNITS:Record<string,[string,string]>={m:['Mètre linéaire','متر طولي'],'m²':['Mètre carré','متر مربع'],'m³':['Mètre cube','متر مكعب'],PCS:['Pièce','قطعة'],ENS:['Ensemble','مجموعة'],KG:['Kilogramme','كيلوغرام'],L:['Litre','لتر'],U:['Unité','وحدة'],Forfait:['Forfait','سعر إجمالي']};
export const newRoom=(n:number):Room=>({rid:uid(),room:'Chambre '+n,type:'pos',L:12,W:12,H:3.5,thickness:100,overrides:{},equipment:equipmentDefaults(),door:{wall:'front',pos:50,w:1.5,h:2.4}});
/** Ancien projet (une seule chambre) -> liste de chambres, sans perte. */
export function migrate(p:Project):Project&{rooms:Room[]}{if(p.rooms?.length)return p as Project&{rooms:Room[]};const{type,L,W,H,thickness,overrides,equipment}=p;return{...p,rooms:[{...newRoom(1),type,L,W,H,thickness,overrides,equipment}]}}
export const roomView=(p:Project,r:Room):Project=>({...p,type:r.type,L:r.L,W:r.W,H:r.H,thickness:r.thickness,overrides:r.overrides,equipment:r.equipment});
export function totals(p:Project){const rooms=migrate(p).rooms.map(r=>{const v=roomView(p,r);return{r,q:quote(v),g:geometry(r.L,r.W,r.H)}});
 const add=(f:(x:typeof rooms[number])=>number)=>r2(rooms.reduce((s,x)=>s+f(x),0));const ht=add(x=>x.q.ht),tva=r2(ht*p.settings.tva/100);
 return{rooms,ht,tva,ttc:r2(ht+tva),ceiling:add(x=>x.g.ceiling),walls:add(x=>x.g.walls),surface:add(x=>x.g.total),volume:add(x=>x.g.volume)}}
