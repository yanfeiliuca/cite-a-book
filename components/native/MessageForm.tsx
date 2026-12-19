"use client"
import {useState} from 'react'
import {Field,PrimaryAction} from '@/components/Layout'
import type {UiStrings} from '@/lib/ui-strings'
export function MessageForm({u}:{u:UiStrings}) {
 const [busy,setBusy]=useState(false), [status,setStatus]=useState('')
 return <form data-shipsite-contact="" className="inbox" method="post" action="/api/_site/contact" onSubmit={async e=>{
  e.preventDefault(); if(busy)return
  const form=e.currentTarget
  setBusy(true);setStatus('')
  try {
   const r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
   if(!r.ok){setStatus(r.status===429?u.slowDown:u.sendFailed);return}
   if(!(await r.json()).ok)throw Error()
   form.reset();setStatus(u.messageSaved)
  } catch {setStatus(u.sendFailed)} finally {setBusy(false)}
 }}>
 <Field label={u.replyTo} htmlFor="reply"><input type="email" id="reply" name="email" autoComplete="email" maxLength={254} required/></Field>
 <Field label={u.writeMessage} htmlFor="note"><textarea id="note" name="message" rows={5} required maxLength={4000}/></Field>
 <PrimaryAction type="submit" disabled={busy} aria-busy={busy}>{busy?u.sendingMessage:u.sendMessage}</PrimaryAction>
 <p data-shipsite-status="" role="status" aria-live="polite">{status}</p>
 </form>
}
