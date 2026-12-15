import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const plan=JSON.parse(fs.readFileSync('data/2027-programmes.json','utf8'));
const outlines=JSON.parse(fs.readFileSync('data/course-outlines.json','utf8'));
const details=JSON.parse(fs.readFileSync('data/brochure-details.json','utf8'));
const courses=[...plan.programmes.map(p=>({...p,...outlines.individual[p.id]})),...outlines.corporate];
const clean=s=>String(s??'').normalize('NFKD').replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[^\x20-\x7e]/g,' ');
const esc=s=>clean(s).replace(/([\\()])/g,'\\$1');
const money=n=>'NGN '+Number(n).toLocaleString('en-GB');
const date=d=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
const range=s=>s.start===s.end?date(s.start):date(s.start)+' - '+date(s.end);
const wrap=(s,max)=>{const lines=[];let line='';for(const w of clean(s).split(/\s+/)){if(line&&line.length+w.length+1>max){lines.push(line);line=w}else line+=(line?' ':'')+w}if(line)lines.push(line);return lines};
function build(p){
 const d=details[p.id];assert.ok(p.audience&&p.topics?.length&&p.outcome&&d&&d.modules.length===p.topics.length&&d.takeaways.length>=3,'Missing detailed outline: '+p.id);
 const pages=[];
 function page(n){
  const ops=['1 1 1 rg 0 0 595 842 re f','0.06 0.07 0.08 rg 0 714 595 128 re f','0.32 0.78 0.95 rg 36 808 42 4 re f'];
  const ink='0.10 0.12 0.14', muted='0.32 0.38 0.41', accent='0.11 0.39 0.49';
  let y=787;
  const text=(s,x,yy,size=11,bold=false,color=ink)=>ops.push(color+' rg BT /'+(bold?'F2':'F1')+' '+size+' Tf 1 0 0 1 '+x+' '+yy+' Tm ('+esc(s)+') Tj ET');
  text('LDMA  /  LAGOS DIGITAL MARKETING ACADEMY',36,y,10,true,'1 1 1');y-=26;
  const title=wrap(p.name,37);assert.ok(title.length<=2,'Header too long '+p.id);
  for(const l of title){text(l,36,y,23,true,'1 1 1');y-=25}
  text(p.category.toUpperCase()+'  /  2027 PROGRAMME GUIDE',36,726,9,true,'0.32 0.78 0.95');
  y=688;
  function paragraph(s,{max=85,size=11,leading=15,after=7,x=36,color=ink,bold=false}={}){for(const l of wrap(s,max)){text(l,x,y,size,bold,color);y-=leading}y-=after}
  function heading(s){y-=7;text(s,36,y,10,true,accent);y-=18}
  function line(s){paragraph(s,{size:10,max:90,leading:13,after:3,color:muted})}
  function footer(){
   assert.ok(y>72,'Outline page '+n+' overflows: '+p.id+' '+y);
   ops.push('0.80 0.84 0.85 RG 36 63 m 559 63 l S');
   text('LDMA  |  info@ldmacademy.com  |  ldmacademy.com',36,47,9,true);
   text('2027 programme guide. Dates, venues and curriculum details subject to confirmation.',36,31,8,false,muted);
   text(n+' / 2',535,47,9,true);
   pages.push(ops.join('\n')+'\n');
  }
  return {paragraph,heading,line,footer};
 }
 const a=page(1);
 a.heading('PROGRAMME OVERVIEW');a.paragraph(p.description);a.paragraph(d.promise);
 a.heading('WHO SHOULD ATTEND');a.paragraph(p.audience);
 a.heading('WHAT YOU WILL TAKE AWAY');for(const t of d.takeaways)a.paragraph('- '+t,{after:3});
 a.heading(p.sessions?'TRAINING FORMAT, TUITION AND DATES':'CORPORATE TRAINING FORMAT');
 if(p.sessions){
  a.paragraph(money(p.fee_naira)+' per participant  |  '+p.duration,{bold:true,max:78,after:4});
  a.line((p.delivery||[...new Set(p.sessions.map(s=>s.format))].join(' / '))+'  |  '+p.location);
  if(!p.sessions.length)a.line('Cohort dates to be announced. Request programme details.');
  for(const s of p.sessions)a.line(range(s)+(s.skip.length?' (planned breaks: '+s.skip.map(date).join(', ')+')':''));
 }else a.paragraph('Tailored delivery and duration. Request a corporate proposal based on team size, learning needs and scope; final fees are agreed during consultation.');
 a.heading('PREPARATION AND INCLUSIONS');
 a.paragraph(d.prep,{size:10,leading:13,max:90,after:4});
 if(p.inclusions)a.paragraph(p.inclusions,{bold:true,size:10,leading:13,max:88,after:4});
 a.line('Instructor-led learning, guided practical exercises and feedback. Any additional licences, materials or expenses must be confirmed.');
 a.heading('NEXT STEP');a.line('View course and enquiry details: ldmacademy.com/programme/?id='+p.id);a.line('See authentic LDMA class experiences at ldmacademy.com/gallery/');
 a.footer();
 const b=page(2);
 b.heading('DETAILED LEARNING OUTLINE');
 p.topics.forEach((t,i)=>{
  b.paragraph(String(i+1).padStart(2,'0')+'  '+t,{bold:true,max:77,size:11,leading:14,after:2});
  b.paragraph(d.modules[i],{max:86,size:10.5,leading:14,after:8,x:36});
 });
 b.heading('PRACTICAL LEARNING EXPERIENCE');b.paragraph(d.practice,{max:84,leading:15,after:5});
 b.heading('INTENDED PRACTICAL OUTPUT');b.paragraph(p.outcome,{bold:true,max:80,after:4});
 b.line('The proposed exercises may be adapted to the cohort, client brief or available tools. No specific commercial or employment result is guaranteed.');
 b.footer();
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [5 0 R 7 0 R] /Count 2 >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
 pages.forEach((stream,i)=>{const content=6+i*2;objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+content+' 0 R >>');objs.push('<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'endstream')});
 let pdf='%PDF-1.4\n',offsets=[0];objs.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const xref=Buffer.byteLength(pdf);pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return Buffer.from(pdf,'ascii');
}
const dir='public/course-outlines';fs.mkdirSync(dir,{recursive:true});for(const p of courses){const pdf=build(p);assert.ok(pdf.length>2000);fs.writeFileSync(path.join(dir,p.id+'.pdf'),pdf)}console.log('Generated '+courses.length+' detailed two-page PDF programme guides.');
