import React,{useEffect} from 'react';
import {ArrowUpRight} from 'lucide-react';
import './two-audience.css';
export const nav=[['Individuals','/individuals/'],['Businesses','/for-business/'],['Courses','/courses/'],['Gallery','/gallery/'],['About Us','/#about'],['Contact','/#contact']];
export function Header({active=''}){return <><a className="ta-skip" href="#main-content">Skip to content</a><header className="ta-header"><a className="ta-brand" href="/" aria-label="LDMA home"><img src="/ldma-logo.webp" alt="LDMA" width="48" height="48"/><span>LAGOS DIGITAL<br/>MARKETING ACADEMY</span></a><nav aria-label="Main navigation">{nav.map(([name,href])=><a key={name} href={href} aria-current={active===name?'page':undefined}>{name}</a>)}</nav></header></>}
export function Footer(){return <footer className="ta-footer"><a className="ta-brand" href="/"><img src="/ldma-logo.webp" alt="LDMA" width="42" height="42"/><span>LAGOS DIGITAL<br/>MARKETING ACADEMY</span></a><div><a href="/insights/">Resources</a><a href="/privacy/">Privacy</a><a href="mailto:info@ldmacademy.com">Email LDMA</a></div><small>© {new Date().getFullYear()} Lagos Digital Marketing Academy</small></footer>}
export function Action({href,children,secondary=false}){return <a className={'ta-action'+(secondary?' ta-secondary':'')} href={href}>{children}<ArrowUpRight size={18}/></a>}
export function useHash(){useEffect(()=>{const id=window.location.hash.slice(1);if(id)requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));},[])}
