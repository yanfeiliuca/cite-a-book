import {editions as pressBooks} from './algorithm-editions'
import {empty, isbnText,validISBN,type Book} from './citations'
const root='https://openlibrary.org'
// A small local catalogue also works when Open Library is offline. Keep edition identifiers and attribution.
const catalogue:Book[]=[
 {...empty,title:'The Body Keeps the Score: Brain, Mind, and Body in the Healing of Trauma',author:'Bessel van der Kolk',publisher:'Penguin Books',year:'2015',isbn:'9780143127741'},
 {...empty,title:'The Body Keeps the Score: Brain, Mind, and Body in the Healing of Trauma',author:'Bessel van der Kolk',publisher:'Viking',year:'2014',isbn:'9780670785933'},
 {...empty,title:'Pride and Prejudice',author:'Jane Austen',publisher:'Penguin Classics',year:'2003',isbn:'9780141439518'},
 {...empty,title:'The Great Gatsby',author:'F. Scott Fitzgerald',publisher:'Scribner',year:'2004',isbn:'9780743273565'},
 {...empty,title:'1984',author:'George Orwell',publisher:'Signet',year:'1950',isbn:'9780451524935'},
 {...empty,title:'To Kill a Mockingbird',author:'Harper Lee',publisher:'Harper Perennial Modern Classics',year:'2006',isbn:'9780061120084'}
].map(b=>({...b,url:root+'/isbn/'+b.isbn,cover:`https://covers.openlibrary.org/b/isbn/${b.isbn}-S.jpg`}))
const year=(s:string)=>s?.match(/\b\d{4}\b/)?.[0]||''
catalogue.push(...pressBooks)
// Cambridge Core: https://doi.org/10.1017/CCOL0521495172
catalogue.push({...empty,title:'The Cambridge Companion to Jane Austen',editor:'Edward Copeland; Juliet McMaster',publisher:'Cambridge University Press',year:'1997',isbn:'9780521495172',url:'https://www.cambridge.org/core/books/cambridge-companion-to-jane-austen/DF2FE1BFFA5937D2F7C5C117B75B5CE7'})
export async function lookup(query:string,signal:AbortSignal,stage:(n:number)=>void,localOnly=false,onLocal?:(books:Book[])=>void):Promise<Book[]>{
 const code=isbnText(query),exact=validISBN(code)
 // Compare the shared registration digits of ISBN-10 and its 978 ISBN-13.
 if(exact){
  const local=catalogue.find(b=>b.isbn===code||
   (code.length===10&&b.isbn.slice(0,12)==='978'+code.slice(0,9)))
  if(local)return [local]
 }
 const normalized=query.toLowerCase().replace(/\s+/g,' ').trim()
 const dated=normalized.match(/^(.{4,}?)\s+\(?(\d{4})\)?$/)
 const cached=exact?[]:catalogue.filter(b=>{
  const title=b.title.toLowerCase()
  return normalized.length>=4&&(title.includes(normalized)||
   !!dated&&b.year===dated[2]&&title.includes(dated[1]))
 })
 if(localOnly){if(cached.length)return cached;throw Error('library')}
 if(cached.length)onLocal?.(cached)
 async function get(path:string){const r=await fetch(root+path,{signal});if(r.status===404)return null;if(!r.ok)throw Error('library');return r.json()}
 try{
 if(exact){
 const d=await get('/isbn/'+code+'.json');if(!d)return []
 stage(2)
 const authors:string[]=await Promise.all((d.authors||[]).slice(0,10).map(async(a:{key:string})=>{try{return (await get(a.key+'.json'))?.name}catch{return ''}}))
 return [{...empty,title:[d.title,d.subtitle].filter(Boolean).join(': '),author:authors.filter(Boolean).join('; '),year:year(d.publish_date),publisher:d.publishers?.[0]||'',edition:d.edition_name||'',isbn:code,url:root+d.key,cover:`https://covers.openlibrary.org/b/isbn/${code}-S.jpg`}]
 }
 const data=await get('/search.json?title='+encodeURIComponent(query)+'&fields=key,title,author_name,cover_i,editions,editions.key,editions.title,editions.publisher,editions.publish_date,editions.isbn,editions.cover_i,editions.edition_name&limit=6');stage(2)
 const list=[...cached]
 for(const work of data?.docs||[]){
 let editions=work.editions?.docs||[]
 if(work===data.docs[0]&&editions.length<=1){try{editions=[...editions,...((await get(work.key+'/editions.json?limit=8'))?.entries||[])]}catch{ /* search records still usable */ }}
 for(const ed of editions){
 const isbn=ed.isbn_13?.[0]||ed.isbn?.[0]||ed.isbn_10?.[0]||'', cover=ed.cover_i||ed.covers?.[0]
 const b={...empty,title:[ed.title||work.title,ed.subtitle].filter(Boolean).join(': '),author:(work.author_name||[]).join('; '),publisher:ed.publisher?.[0]||ed.publishers?.[0]||'',year:year(ed.publish_date),edition:ed.edition_name||'',url:root+ed.key,isbn,cover:cover?`https://covers.openlibrary.org/b/id/${cover}-S.jpg`:isbn?`https://covers.openlibrary.org/b/isbn/${isbn}-S.jpg`:''}
 if(!list.some(x=>x.url===b.url||isbn&&x.isbn===isbn))list.push(b)
 }
 }
 return list
 }catch(e){if(cached.length)return cached;throw e}
}
