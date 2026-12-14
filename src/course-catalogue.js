import plans from '../data/2027-programmes.json';import outlines from '../data/course-outlines.json';
export const publicCourses=plans.programmes.map(p=>({...p,...outlines.individual[p.id],audienceType:'individual'}));
export const corporateCourses=outlines.corporate.map(p=>({...p,audienceType:'business'}));
export const catalogue=[...publicCourses,...corporateCourses];
export const outlineUrl=id=>'/course-outlines/'+id+'.pdf';
export const courseUrl=p=>p.audienceType==='business'?'/programme/?id='+p.id:'/programme/?id='+p.id;
