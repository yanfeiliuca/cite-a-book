'use client'
import {track} from '@/lib/shipsite-events'
import {useState,useRef,useEffect} from 'react'
import {ToolFrame,Field,Fields,PrimaryAction} from '@/components/Layout'
import type {UiStrings} from '@/lib/ui-strings'
import {styles,empty,cite,plain,validISBN,isbnText,type Style,type Book,type Entry} from '@/lib/citations'
import {download,type Format} from '@/lib/exports'
import {lookup} from '@/lib/library'
const store='cite-books-v1'
function Print({entry:e}:{entry:Entry}){return <>{e.prefix}<i>{e.title}</i>{e.suffix}</>}
function reveal(id:string){requestAnimationFrame(()=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().bottom>innerHeight)el.scrollIntoView({block:'start'})})}
export function CitationDesk({u,initial,prefill}:{u:UiStrings,initial:Style,prefill?:Book}){
 const [query,Q]=useState(prefill?.isbn??''),[style,S]=useState(initial),[book,B]=useState(prefill??empty),[manual,M]=useState(false),[results,R]=useState<Book[]>(prefill?[prefill]:[]),[done,D]=useState(!!prefill),[error,E]=useState(''),[progress,P]=useState(0),[toast,T]=useState(''),[books,L]=useState<Book[]>([]),[editing,H]=useState(false)
 const controller=useRef<AbortController|null>(null), timer=useRef(0)
 const queryInput=useRef<HTMLInputElement>(null)
 const [hydrated,setHydrated]=useState(false)
 // Preserve text entered before React attaches the submit handler.
 useEffect(()=>{
  if(queryInput.current && queryInput.current.value!==query){clear();Q(queryInput.current.value)}
  setHydrated(true)
 },[])
 useEffect(()=>{try{const shelf=JSON.parse(localStorage.getItem(store)||'[]');if(Array.isArray(shelf))L(shelf.filter(b=>typeof b?.title==='string'))}catch{}return ()=>controller.current?.abort()},[])
 const update=(list:Book[])=>{L(list);try{localStorage.setItem(store,JSON.stringify(list))}catch{notify(u.problem)}}
 function notify(s:string){T(s);clearTimeout(timer.current);timer.current=window.setTimeout(()=>T(''),2000)}
 const ready=!!(manual?book.title:query).trim(),busy=progress>0
 function clear(){controller.current?.abort();P(0);D(false);R([]);B(empty);E('');H(false)}
 async function run(form:HTMLFormElement){
 if(busy){clear();return}
 if(controller.current&&!controller.current.signal.aborted)return
 const input=String(new FormData(form).get('query')??'')
 if(!manual)Q(input)
 const term=input.trim()
 if(manual?!ready:!term){E(manual?u.needTitle:u.required);document.getElementById(manual?'title':'query')?.focus();return}
 E('');if(manual){track('task_start',{tool:'cite'});D(true);track('task_complete',{tool:'cite'});H(false);reveal('answer');return}
 const isbn=isbnText(term);if(/^\d{8,}[X]?$/.test(isbn)&&!validISBN(isbn)){E(u.invalid);return}
 clear();const ctrl=new AbortController();controller.current=ctrl;P(5)
 let searching=false
 try{
 let localOnly=false
 const charge=async()=>{
  const response=await fetch('/api/lookup/allowance',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',signal:ctrl.signal})
  // Static hosts without a POST handler can only search the bundled catalogue.
  if(![404,405,501].includes(response.status)||response.headers.get('content-type')?.includes('application/json')){
   if(response.status===429)return u.limit
   return response.ok&&(await response.json()).ok?'':u.service
  }
  localOnly=true
  const key='cite-local-allowance',day=new Date().toISOString().slice(0,10)
  const saved=JSON.parse(localStorage.getItem(key)||'{}')
  const used=saved.day===day?Number(saved.used):0
  if(!(used<5))return u.limit
  localStorage.setItem(key,JSON.stringify({day,used:used+1}))
  return ''
 }
 // Serialize first use across tabs so they share the server-issued cookie.
 const a=await (navigator.locks?navigator.locks.request('cite-allowance',{signal:ctrl.signal},charge):charge())
 if(ctrl.signal.aborted)return
 if(a){E(a);return}
 searching=true
 const found=await lookup(term,ctrl.signal,n=>{if(!ctrl.signal.aborted)P(n)},localOnly)
 if(ctrl.signal.aborted)return
 R(found);if(!found.length)E(u.notFound);else reveal('editions')
 }catch{if(!ctrl.signal.aborted)E(searching?u.unavailable:u.service)}finally{if(controller.current===ctrl){controller.current=null;P(0)}}
 }
 function select(b:Book){B(b);D(true);track('task_complete',{tool:'cite'});E('');H(false);reveal('answer')}
 const field=(k:keyof Book)=>{
  const props={id:k,name:k,'data-tool-input':k,value:book[k],onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>{B({...book,[k]:e.target.value.replace(/[\r\n]/g,'')});E('')}}
  return <Field key={k} htmlFor={k} label={u[k]}>{k==='author'||k==='url'
   ? <textarea rows={3} {...props}/>
   : <input {...props}/>}</Field>
 }
 const editor=<div className="editor">{field('title')}{field('author')}<small>{u.names}</small><Fields columns={2}>{field('publisher')}{field('year')}{field('edition')}{field('page')}</Fields><details><summary>{u.more}</summary><Fields columns={2}>{field('editor')}{field('translator')}{field('doi')}{field('url')}{field('isbn')}</Fields></details></div>
 const check=(['author','year','publisher','title'] as const).filter(k=>!book[k].trim()||k==='year'&&!/^\d{4}$/.test(book.year))
 const same=books.some(b=>JSON.stringify(b)===JSON.stringify(book))
 function copy(entries:(Entry|string)[],label=u.copy){return <button type="button" className="mini" onClick={async()=>{
 const text=entries.map(e=>typeof e==='string'?e:plain(e)).join('\n\n');const div=document.createElement('div');for(const entry of entries){const p=document.createElement('p');if(typeof entry==='string')p.textContent=entry;else{const i=document.createElement('i');i.textContent=entry.title;p.append(entry.prefix,i,entry.suffix)}div.append(p)}
 try{if(navigator.clipboard.write&&typeof ClipboardItem!=='undefined')await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([text],{type:'text/plain'}),'text/html':new Blob([div.innerHTML],{type:'text/html'})})]);else await navigator.clipboard.writeText(text);notify(u.copied)}catch{try{await navigator.clipboard.writeText(text);notify(u.copied)}catch{notify(u.failed)}}}}>{label}</button>}
 const formats=(list:Book[])=><div className="actions ss-cluster"><strong>{u.downloads}</strong>{(['docx','bib','ris'] as Format[]).map(f=><button className="ss-secondary" type="button" key={f} onClick={async()=>{await download(list,style,f);track('export',{format:f})}}>.{f}</button>)}</div>
 const switches=<div className="switches ss-cluster" role="group" aria-label={u.style}>{styles.map(s=><button className="ss-secondary" key={s} type="button" aria-pressed={s===style} onClick={()=>S(s)}>{u[s]}</button>)}</div>
 const state=busy?'working':error?'error':done?'result':'idle'
 return <ToolFrame id="cite" label={u.tool} state={state} className="desk">
 <div className="ss-stack" data-capability="cite" data-operation="cite" data-tool="cite" data-state={state} data-error={error?'lookup':undefined}>
 <p role="alert" hidden data-chunk-error="">Part of the citation tool couldn’t load. Your work is still here. Check your connection and try the action again.</p>
 <form className={!manual&&!done?"ss-region ss-stack":"ss-stack"} onSubmit={e=>{e.preventDefault();run(e.currentTarget)}}>
 {!manual?<Field htmlFor="query" label={u.query}><input ref={queryInput} id="query" name="query" data-tool-input="query" autoComplete="off" placeholder={u.placeholder} value={query} onChange={e=>{clear();Q(e.target.value)}}/></Field>:!done?editor:null}
 {error&&<p role="alert">{error}</p>}
 {(!manual||!done)&&<PrimaryAction type="submit" disabled={!hydrated} aria-disabled={!hydrated||(manual&&!ready)} data-tool-action="primary" data-tool-primary="cite">{busy?u.cancel:manual?ready?u.make:u.needTitle:ready?u.start:u.wait}</PrimaryAction>}
 </form>
 {busy&&<div role="status">{u.search}<progress value={progress} max="100"/></div>}
 {(!done||(!manual&&book===prefill))&&<button className="alternate ss-secondary" type="button" onClick={()=>{clear();M(!manual)}}>{manual?u.back:u.manual}</button>}
 {!done&&results.length>0&&<div id="editions"><h2>{u.choose}</h2>{results.map((b,i)=><button key={i} className="edition" data-edition={i} onClick={()=>select(b)}>{b.cover&&<img src={b.cover} alt="" width="48" height="72" onError={e=>e.currentTarget.hidden=true}/>}<span><strong>{b.title}</strong><br/>{[b.author,b.publisher,b.year,/^[0-9]+$/.test(b.edition)?'Edition '+b.edition:b.edition,b.isbn].filter(Boolean).join(', ')}<br/><small>{b.url.startsWith('https://mitpress.mit.edu/')?'The MIT Press':u.library}</small></span></button>)}</div>}
 {done&&<div className="ss-stack" id="answer" data-tool-output="cite" data-state="result">
 {switches}
 <div className="actions ss-cluster"><button onClick={()=>H(!editing)} aria-expanded={editing}>{editing?u.close:u.edit}</button>{!!results.length&&<button onClick={()=>D(false)}>{u.choose}</button>}<button onClick={()=>{clear();M(false);Q('');document.getElementById('cite')?.scrollIntoView()}}>{u.reset}</button></div>
 {check.length>0&&<p className="review">{u.review} {check.map(k=>u[k]).join(', ')}</p>}
 {editing&&editor}
 {book.title.trim()&&<>{[style,...styles.filter(s=>s!==style)].map(s=>{const c=cite(book,s);return <div className="imprint" key={s}><div className="line"><div><strong>{u[s]} {s==='mla'?u.works:s==='apa'?u.citation:u.bibliography}</strong><p><Print entry={c}/></p></div>{copy([c])}</div>{s===style&&<><div className="line"><div><strong>{c.note?u.note:u.inline}</strong><p>{c.note?<Print entry={c.note}/>:c.inline}</p></div>{copy([c.note||c.inline])}</div><div className="actions ss-cluster"><button className="ss-secondary" disabled={same} onClick={()=>update([...books,book])}>{same?u.saved:u.save}</button>{formats([book])}</div></>}</div>})}</>}
 </div>}
 {books.length>0&&<details className="shelf"><summary>{u.shelf} ({books.length})</summary><p>{u.local}</p>{!done&&switches}{books.map((b,i)=><div key={i} className="line"><p><Print entry={cite(b,style)}/></p><button onClick={()=>update(books.filter((_,j)=>j!==i))}>{u.remove}</button></div>)}{copy(books.map(b=>cite(b,style)),u.copyAll)}{formats(books)}</details>}
 {toast&&<div className="toast" role="status">{toast}</div>}
 </div></ToolFrame>
}
