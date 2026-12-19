export type Style='apa'|'mla'|'chicago'
export const empty={title:'',author:'',publisher:'',year:'',edition:'',isbn:'',page:'',url:'',cover:'',translator:'',editor:'',doi:''}
export type Book=typeof empty
export const styles: Style[]=['apa','mla','chicago']
export type Entry={prefix:string;title:string;suffix:string}
export type Citation=Entry & {inline:string;note?:Entry}
const end=(s:string)=>s && !/[.?!]$/.test(s)?s+'.':s
const names=(s:string)=>s.split(/;|\n/).map(v=>v.trim()).filter(Boolean).map(n=>{
 const [a,b]=n.split(/,\s*/);const parts=a.split(/\s+/);let i=parts.length-1
 while(i>0&&/^(van|von|de|la|del|der|den|da|di|du|le|dos|al)$/i.test(parts[i-1]))i--
 const family=b?a:parts.slice(i).join(' '),given=b||parts.slice(0,i).join(' ')
 const initial=given.split(/\s+/).filter(Boolean).map(w=>w.split('-').map(p=>p.charAt(0).toUpperCase()+'.').join('-')).join(' ')
 return {family,full:[given,family].filter(Boolean).join(' '),inv:[family,given].filter(Boolean).join(', '),apa:[family,initial].filter(Boolean).join(', ')}
})
function join(a:string[],conj='and',comma=false){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+(a.length>2||comma?', ':' ')+conj+' '+a.at(-1)}
function sentence(t:string){return t.replace(/\p{L}[\p{L}’'-]*/gu,(w,i)=>{
 const lower=w.toLowerCase();if(w==='I'||(/^[A-Z]+$/.test(w)&&w.length>1&&t!==t.toUpperCase())||/[a-z][A-Z]/.test(w))return w
 return !i||/[:.!?]\s*$/.test(t.slice(0,i))?w[0].toUpperCase()+lower.slice(1):lower
})}
function headline(t:string){return t.replace(/\p{L}[\p{L}’']*/gu,(w,i)=>i&&!/[:.!?]\s*$/.test(t.slice(0,i))&&i+w.length<t.length&&/^(the|an?|and|or|nor|for|on|of|at|to|in|with|by|from|but|as)$/i.test(w)?w.toLowerCase():w.charAt(0).toUpperCase()+w.slice(1))}
export const plain=(c:Entry)=>c.prefix+c.title+c.suffix
export function cite(book:Book,style:Style):Citation{
 const {author,editor,translator,year,publisher,page,doi}=book, people=names(author||editor), n=people.length
 const ed=book.edition.replace(/\s*(ed\.?|edition)$/i,'').trim().replace(/^(\d+)$/,(_,v)=>v+(/1\d$/.test(v)?'th':(['th','st','nd','rd'][+v%10]||'th')))
 const edition=ed&&!/^1st$|^first$/i.test(ed)?ed+' ed.':''
 const link=doi?doi.replace(/^(?:https?:\/\/(?:dx\.)?doi.org\/|doi:\s*)/i,'https://doi.org/').replace(/^10\./,'https://doi.org/10.'):''
 const loc=page.replace(/^pp?\.\s*/i,'').replace(/(\d)-(\d)/g,'$1–$2')
 const title=headline(book.title), label=people[0]?.family||title
 const byEditor=!author&&editor, extra=[translator&&'Translated by '+translator,editor&&author&&'Edited by '+editor,edition].filter(Boolean)
 if(style==='apa'){
 const seq=people.map(p=>p.apa),date=year||'n.d.', authors=(n>20?seq.slice(0,19).join(', ')+', … '+seq.at(-1):join(seq,'&',true))+(byEditor?(n>1?' (Eds.)':' (Ed.)'):'')
 const desc=[translator&&translator+', Trans.',editor&&author&&editor+', Ed.',edition].filter(Boolean).join('; ')
 const post=desc?' ('+desc+').':/[?!]$/.test(book.title)?'':'.'
 return {prefix:n?`${end(authors)} (${date}). `:'',title:sentence(book.title),suffix:post+(!n?` (${date}).`:'')+(publisher?' '+end(publisher):'')+(link?' '+link:''),inline:`(${n>2?label+' et al.':n===2?label+' & '+people[1].family:label}, ${date}${loc?', '+(/[–,]/.test(loc)?'pp. ':'p. ')+loc:''})`}
 }
 const regular=people.map((p,i)=>i?p.full:p.inv), mla=style==='mla'
 const authors=(n>(mla?2:6)?regular.slice(0,mla?1:3).join(', ')+', et al.':join(regular))+(byEditor?', editor'+(n>1?'s':''):'')
 const prefix=n?end(authors)+' ':'', details=[publisher,year].filter(Boolean).join(', ')
 if(mla)return {prefix,title:end(title),suffix:' '+end([...extra,details,link].filter(Boolean).join(', ')),inline:`(${n>2?label+' et al.':n===2?label+' and '+people[1].family:label}${loc?' '+loc:''})`}
 const start=(n>2?people[0].full+' et al.':join(people.map(p=>p.full)))+(byEditor?', ed'+(n>1?'s':'')+'.':'')
 const note={prefix:'1. '+(start?start+', ':''),title,suffix:end((extra.length?', '+extra.join(', ').replace('Translated by','trans.').replace('Edited by','ed.'): '')+` (${details||'n.d.'})`+(loc?', '+loc:'')+(link?', '+link:''))}
 return {prefix,title:end(title),suffix:' '+[...extra,details,link].filter(Boolean).map(end).join(' '),inline:plain(note),note}
}
export function isbnText(query:string){return query.replace(/^ISBN(?:-1[03])?:?\s*/i,'').replace(/[\s–-]/g,'').toUpperCase()}
export function validISBN(s:string){return /^\d{13}$/.test(s)?[...s].reduce((a,d,i)=>a+Number(d)*(i%2?3:1),0)%10===0:/^\d{9}[\dX]$/.test(s)&&[...s].reduce((a,d,i)=>a+(d==='X'?10:Number(d))*(10-i),0)%11===0}
