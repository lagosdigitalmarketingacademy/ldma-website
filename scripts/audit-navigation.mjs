import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const pages={"/insights/beginner-ai-roadmap-nigeria/":"public/insights/beginner-ai-roadmap-nigeria/index.html","/insights/ai-training-cost-nigeria-2027/":"public/insights/ai-training-cost-nigeria-2027/index.html","/insights/lagos-vs-nigeria-search/":"public/insights/lagos-vs-nigeria-search/index.html","/guides/ai-skills-test/":"public/guides/ai-skills-test/index.html","/guides/":"public/guides/index.html","/guides/digital-marketing/":"public/guides/digital-marketing/index.html","/guides/corporate-training/":"public/guides/corporate-training/index.html","/guides/ai-for-business/":"public/guides/ai-for-business/index.html","/guides/ai-from-zero/":"public/guides/ai-from-zero/index.html",'/':'index.html','/courses/':'courses/index.html','/gallery/':'gallery/index.html','/individuals/':'individuals/index.html','/programme/':'programme/index.html','/for-business/':'for-business/index.html','/calendar/':'calendar/index.html','/apply/':'apply/index.html','/battleship/':'battleship/index.html','/insights/':'insights/index.html','/insights/why-instagram-views-dont-become-sales/':'insights/why-instagram-views-dont-become-sales/index.html','/insights/how-to-build-a-marketing-plan-in-nigeria/':'insights/how-to-build-a-marketing-plan-in-nigeria/index.html','/insights/practical-ai-for-nigerian-business-teams/':'insights/practical-ai-for-nigerian-business-teams/index.html','/privacy/':'privacy/index.html'};
const components={'/':['src/App.jsx','src/SiteShell.jsx'],'/courses/':['src/Courses.jsx','src/SiteShell.jsx'],'/gallery/':['src/Gallery.jsx','src/SiteShell.jsx'],'/individuals/':['src/Individuals.jsx','src/StrategicExperience.jsx','src/Testimonials.jsx','src/SiteShell.jsx'],'/programme/':['src/Programme.jsx','src/SiteShell.jsx'],'/for-business/':['src/CorporatePage.jsx','src/SiteShell.jsx'],'/battleship/':['src/Testimonials.jsx']};
const ids=new Map();for(const [route,path] of Object.entries(pages)){const s=[read(path),...(components[route]||[]).map(read)].join('\n');ids.set(route,new Set([...s.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1])));}
const nav=['/individuals/','/for-business/','/courses/','/gallery/','/#about','/#contact'];
const shell=read('src/SiteShell.jsx');assert.equal((shell.match(/export const nav=\[[^\n]+/)||[])[0].match(/\['[^']+','[^']+'\]/g).length,6);
for(const path of nav)assert.ok(shell.includes(path));
const home=read('src/App.jsx');assert.ok(home.includes('href="/individuals/"'));assert.ok(home.includes('href="/for-business/"'));assert.ok(!home.includes('<Adviser/>'));assert.ok(!home.includes('<Testimonials/>'));
let checked=0;
for(const [route,path] of Object.entries(pages)){
 const html=read(path);const header=html.match(/<header\b[\s\S]*?<\/header>/)?.[0];
 if(header){const links=[...header.matchAll(/<nav\b[\s\S]*?<\/nav>/g)][0][0];assert.deepEqual([...links.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),nav,route+' navigation');assert.ok(header.includes('href="/"'));}
 const sources=[html,...(components[route]||[]).map(read)];
 for(const source of sources)for(const m of source.matchAll(/\bhref=["']([^"']+)["']/g)){
  const href=m[1].replaceAll('&amp;','&');if(!href.startsWith('/')&&!href.startsWith('#'))continue;
  const u=new URL(href,'https://ldma.local'+route);if(u.pathname.startsWith('/course-outlines/')&&u.pathname.endsWith('.pdf')){assert.ok(read('public'+u.pathname).startsWith('%PDF-'),route+' invalid PDF');checked++;continue;}if(/\.(?:webp|png|jpg|css|js|svg|ico)$/.test(u.pathname))continue;
  assert.ok(pages[u.pathname],route+' invalid route '+href);if(u.hash)assert.ok(ids.get(u.pathname).has(u.hash.slice(1)),route+' invalid anchor '+href);checked++;
 }
}
const individual=read('src/Individuals.jsx'),programme=read('src/Programme.jsx'),calendar=read('calendar/index.html'),business=read('src/CorporatePage.jsx'),application=read('apply/main.js');
assert.ok(individual.includes('setCategory(c)'));assert.ok(individual.includes('<Testimonials/>'));assert.ok(programme.includes('apply(p,s)'));assert.ok(business.includes("fetch('/api/corporate-enquiry'"));
for(const id of ['month-filter','format-filter','category-filter'])assert.ok(calendar.includes('id="'+id+'"'));
assert.ok(calendar.includes("addEventListener('change',filter)"));assert.ok(application.includes("fetch('/api/student-application'"));
console.log('Navigation audit passed: '+Object.keys(pages).length+' pages, '+checked+' checked local links, six shared navigation destinations and separate audience journeys.');
