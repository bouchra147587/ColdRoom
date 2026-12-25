import jsPDF from 'jspdf'; import autoTable from 'jspdf-autotable';
import {totals,amountWords,type Project} from './calculations';
const n=(x:number)=>x.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/\s/g,' ');
export function downloadPdf(p:Project){const d=new jsPDF(),c=p.settings.company,q=totals(p);
 d.setFontSize(18);d.text(c.name,14,18);d.setFontSize(9);d.text([c.address,`Tél : ${c.phone}   Email : ${c.email}`,`RC : ${c.rc}`],14,25);
 d.setFontSize(14);d.text('FACTURE PROFORMA',196,18,{align:'right'});d.setFontSize(9);d.text([p.number,p.date],196,25,{align:'right'});
 d.text([`Client : ${p.client}`,`Projet : ${p.name} - ${p.location}`],14,42);
 let at=56;
 for(const{r,q:rq}of q.rooms){const body=rq.lines.filter(l=>l.qty>0).map(l=>[l.fr,l.unit,n(l.qty),n(l.price),n(l.total)]);
  if(rq.markup)body.push([`Majoration accessoires ${p.settings.pct} %`,'','','',n(rq.markup)]);
  if(at>250){d.addPage();at=20}
  d.setFontSize(10);d.text(`${r.room} - ${r.type==='pos'?'positive':'négative'} : ${r.L} x ${r.W} x ${r.H} m, panneau ${r.thickness} mm - HT : ${n(rq.ht)} DA`,14,at);
  autoTable(d,{startY:at+3,head:[['N°','Désignation','Unité','Qté','Prix unitaire HT','Montant HT']],body:body.map((x,i)=>[i+1,...x]),headStyles:{fillColor:[15,36,68]},columnStyles:{3:{halign:'right'},4:{halign:'right'},5:{halign:'right'}}});
  at=(d as any).lastAutoTable.finalY+10}
 d.setFontSize(9);
 autoTable(d,{body:[['Total HT',n(q.ht)],['Net HT',n(q.ht)],[`TVA ${p.settings.tva} %`,n(q.tva)],['Total TTC (DA)',n(q.ttc)]],startY:at,margin:{left:116},theme:'grid',columnStyles:{1:{halign:'right'}}});
 let y=(d as any).lastAutoTable.finalY+10;if(y>270){d.addPage();y=20}
 d.text(d.splitTextToSize(`Arrêtée la présente facture à la somme de : ${amountWords(q.ttc)}.`,180),14,y);d.save(p.number+'.pdf')}
