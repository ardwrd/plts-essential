'use client';
import {useEffect,useRef,useState,type ReactNode,type ButtonHTMLAttributes} from 'react';
import glyphs from './glyphs.json';
import type {IconName} from './model';

export function Icon({name,className='',size='inline'}:{name:IconName;className?:string;size?:'inline'|'nav'|'control'|'display'}) {
 const g=glyphs[name]||glyphs.box;
 return <svg className={`ico fa-glyph admin-icon admin-icon--${size} ${className}`} viewBox={g.viewBox} data-fa-icon={g.icon} data-fa-style={g.style} fill="currentColor" stroke="none" aria-hidden="true" focusable="false">{g.paths.map((d,i)=><path d={d} key={i}/>)}</svg>;
}
export function Button({children,icon,primary=false,className='',...args}:ButtonHTMLAttributes<HTMLButtonElement>&{icon?:IconName;primary?:boolean}){return <button type="button" className={`btn ${primary?'primary':''} ${className}`} {...args}>{icon&&<Icon name={icon} size="control"/>}{children}</button>}
export function TextButton({children,icon='chevron',...args}:ButtonHTMLAttributes<HTMLButtonElement>&{icon?:IconName|null}){return <button type="button" {...args} className={`link ${args.className||''}`}>{children}{icon&&<Icon name={icon}/>}</button>}
export function Heading({title,description,actions}:{title:string;description:string;actions?:ReactNode}){return <div className="heading"><div><h1>{title}</h1><p>{description}</p></div><div className="actions">{actions}</div></div>}
export function PanelHead({title,description,action}:{title:string;description?:string;action?:ReactNode}){return <div className="panelhead"><div><h2>{title}</h2>{description&&<p>{description}</p>}</div>{action}</div>}
export function Status({value}:{value:string}){return <span className={'status '+value.toLowerCase().split(' ')[0]}>{value}</span>}
export function DataTable({headers,rows,label}:{headers:string[];rows:ReactNode[][];label:string}){
 const ref=useRef<HTMLDivElement>(null),[overflow,setOverflow]=useState(false);
 useEffect(()=>{const el=ref.current;if(!el)return;const check=()=>setOverflow(el.scrollWidth>el.clientWidth+1);check();const ro=new ResizeObserver(check);ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild);document.fonts?.ready.then(check);return()=>ro.disconnect()},[rows]);
 return <><p className="table-scroll-hint" hidden={!overflow}>Scroll to see all columns</p><div ref={ref} className="tablewrap" data-parent-table tabIndex={overflow?0:undefined} role={overflow?'region':undefined} aria-label={overflow?label+' table, horizontally scrollable':undefined}><table><thead><tr>{headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.length?rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>):<tr><td colSpan={headers.length} className="empty">No results found</td></tr>}</tbody></table></div></>
}
export function Toolbar({options,placeholder='Search…',search,filter,setSearch,setFilter}:{options:string[];placeholder?:string;search:string;filter:string;setSearch:(s:string)=>void;setFilter:(s:string)=>void}){return <div className="toolbar"><label className="search"><Icon name="search" size="control"/><input id="search" aria-label="Search" placeholder={placeholder} value={search} onChange={e=>setSearch(e.target.value)}/></label><select className="select" id="filter" aria-label="Filter" value={filter} onChange={e=>setFilter(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></div>}
export function Dialog({title,description,children,onClose,onSubmit,submit='Save changes'}:{title:string;description:string;children:ReactNode;onClose:()=>void;onSubmit?:(data:FormData)=>void;submit?:string}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[]);
 return <dialog ref={ref} className="modal" id="dialog" onCancel={e=>{e.preventDefault();onClose()}}><form className="modalbody" id="modalform" onSubmit={e=>{e.preventDefault();onSubmit?.(new FormData(e.currentTarget))}}><h2>{title}</h2><p>{description}</p>{children}<div className="modalfoot"><Button onClick={onClose}>Close</Button>{onSubmit&&<Button type="submit" primary>{submit}</Button>}</div></form></dialog>
}
export function Field({label,name,value='',type='text',required=true,min}:{label:string;name:string;value?:string|number;type?:string;required?:boolean;min?:number}){return <div className="formrow"><label htmlFor={'f-'+name}>{label}</label><input className="field" id={'f-'+name} name={name} type={type} defaultValue={value} required={required} min={min}/></div>}
export function FieldSelect({label,name,value,options}:{label:string;name:string;value?:string;options:string[]}){return <div className="formrow"><label htmlFor={'f-'+name}>{label}</label><select className="select" id={'f-'+name} name={name} defaultValue={value}>{options.map(v=><option key={v}>{v}</option>)}</select></div>}
