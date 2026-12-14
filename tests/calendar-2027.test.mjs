import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const data=JSON.parse(readFileSync(new URL('../data/2027-programmes.json',import.meta.url),'utf8'));
const calendar=readFileSync(new URL('../calendar/index.html',import.meta.url),'utf8');
const battleship=readFileSync(new URL('../battleship/index.html',import.meta.url),'utf8');
const parse=s=>new Date(s+'T12:00:00Z');
const dateString=d=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(parse(d));
const fee=n=>'₦'+n.toLocaleString('en-NG');
const dateRange=(a,b)=>a===b?dateString(a)+' 2027':dateString(a)+' – '+dateString(b)+' 2027';
const dayOf=d=>parse(d).getUTCDay();

test('calendar is proposed, never a payment offer',()=>{assert.equal(data.status,'proposed');assert.match(calendar,/PLANNING PREVIEW/);assert.match(calendar,/NOT OPEN FOR PAYMENT/);});
test('all 26 sessions match the calendar, fees, formats and application links',()=>{const rows=data.programmes.flatMap(p=>p.sessions.map(s=>({p,s}))).sort((a,b)=>a.s.start.localeCompare(b.s.start));assert.equal(rows.length,26);assert.equal(rows[0].p.id,'ai-zero');assert.equal(rows[1].p.id,'ai');assert.equal(rows[2].p.id,'leadership');assert.equal(rows[0].s.format,'Live online');assert.equal(rows[1].s.format,'Physical');for(const {p,s} of rows){assert.ok(calendar.includes(p.name.replaceAll('&','&amp;')));assert.ok(calendar.includes(fee(s.fee_naira)));assert.ok(calendar.includes(dateRange(s.start,s.end)));assert.ok(calendar.includes('/apply/?programme='+p.id+'&amp;cohort='+s.start));assert.ok(['Live online','Physical'].includes(s.format));}assert.equal((calendar.match(/START APPLICATION ↗/g)||[]).length,rows.length);});
test('no conflicts with protected dates or other teaching days',()=>{const occupied=new Set();for(const p of data.programmes)for(const s of p.sessions){let count=0;for(let t=parse(s.start).getTime();t<=parse(s.end).getTime();t+=86400000){const d=new Date(t).toISOString().slice(0,10);if(s.skip.includes(d)||(s.weekday!==undefined&&new Date(t).getUTCDay()!==s.weekday))continue;assert.ok(!occupied.has(d),d);assert.ok(!['2027-01-16','2027-02-06','2027-05-01','2027-06-12','2027-10-01'].includes(d),d);occupied.add(d);count++;}if(p.id==='battleship')assert.equal(count,7);if(['god-mode','ai-agents'].includes(p.id))assert.equal(count,4);}assert.equal(data.programmes.find(p=>p.id==='battleship').sessions.length,2);});
test('email-first application and format filters are retained',()=>{assert.ok(calendar.includes('press Send in your email application'));assert.ok(calendar.includes('data-filter="online"'));assert.ok(calendar.includes('data-filter="physical"'));assert.ok(!calendar.includes('Pay now'));});
