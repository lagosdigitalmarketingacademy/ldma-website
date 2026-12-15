import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const plan=JSON.parse(fs.readFileSync('data/2027-programmes.json','utf8'));
const outlines=JSON.parse(fs.readFileSync('data/course-outlines.json','utf8'));
const courses=[...plan.programmes.map(p=>({...p,...outlines.individual[p.id]})),...outlines.corporate];
const clean=s=>String(s??'').normalize('NFKD').replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[^\x20-\x7e]/g,' ');
const esc=s=>clean(s).replace(/([\\()])/g,'\\$1');
const money=n=>'NGN '+Number(n).toLocaleString('en-GB');
const date=d=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const range=s=>s.start===s.end?date(s.start):date(s.start)+' - '+date(s.end);
function build(p){
 assert.ok(p.audience&&p.topics?.length&&p.outcome,'Missing outline: '+p.id);
 const ops=['0.96 0.97 0.96 rg 0 0 595 842 re f','0.06 0.07 0.08 rg 0 694 595 148 re f','0.32 0.78 0.95 rg 36 798 52 5 re f'];
 let y=778;
 const text=(s,x,yy,size=11,bold=false,color='0.10 0.12 0.14')=>ops.push(color+' rg BT /'+(bold?'F2':'F1')+' '+size+' Tf 1 0 0 1 '+x+' '+yy+' Tm ('+esc(s)+') Tj ET');
 const wrap=(s,max)=>{const lines=[];let line='';for(const w of clean(s).split(/\s+/)){if(line&&line.length+w.length+1>max){lines.push(line);line=w}else line+=(line?' ':'')+w}if(line)lines.push(line);return lines};
 text('LDMA  /  LAGOS DIGITAL MARKETING ACADEMY',36,y,10,true,'1 1 1');y-=27;
 for(const l of wrap(p.name,38)){text(l,36,y,25,true,'1 1 1');y-=29}
 text(p.category.toUpperCase(),36,705,9,true,'0.32 0.78 0.95');
 y=667;
 const paragraph=(s,max=84,size=11)=>{for(const l of wrap(s,max)){text(l,36,y,size);y-=14}y-=4};
 const heading=s=>{y-=3;text(s,36,y,10,true,'0.13 0.35 0.45');y-=19};
 paragraph(p.description);
 heading('WHO SHOULD ATTEND');paragraph(p.audience);
 heading('PROPOSED LEARNING OUTLINE');
 for(const t of p.topics)paragraph('- '+t,80,11);
 heading('INTENDED PRACTICAL OUTPUT');paragraph(p.outcome);
 heading(p.sessions?'DATES, DELIVERY AND TUITION':'CORPORATE DELIVERY AND QUOTATION');
 if(p.sessions){paragraph('Duration: '+p.duration,84,10);if(!p.sessions.length)paragraph('Dates to be announced | '+p.delivery+' | '+money(p.fee_naira),90,10);for(const s of p.sessions){paragraph(range(s)+' | '+s.format+' | '+money(s.fee_naira),90,10)}}
 else paragraph('Duration, delivery format and fee are agreed after consultation. Request a tailored quotation for your team.');
 heading('WHAT THE TUITION / QUOTE COVERS');
 if(p.inclusions)paragraph(p.inclusions,90,10);
 paragraph('Proposed scope: instructor-led training, guided practical exercises and feedback. Software licences, devices, internet, transport, materials and any other inclusions must be confirmed before booking.',90,10);
 assert.ok(y>75,'Outline overflows page: '+p.id+' '+y);
 ops.push('0.78 0.81 0.82 RG 36 65 m 559 65 l S');
 text('2027 planning outline - curriculum, dates and inclusions subject to confirmation.',36,48,8);
 text('info@ldmacademy.com  |  ldmacademy.com',36,33,9,true);
 const stream=ops.join('\n')+'\n';
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>','<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'endstream'];
 let pdf='%PDF-1.4\n',offsets=[0];objs.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const xref=Buffer.byteLength(pdf);pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return Buffer.from(pdf,'ascii');
}
const dir='public/course-outlines';fs.mkdirSync(dir,{recursive:true});for(const p of courses){const pdf=build(p);assert.ok(pdf.length>1000);fs.writeFileSync(path.join(dir,p.id+'.pdf'),pdf)}console.log('Generated '+courses.length+' downloadable PDF course outlines.');
