import {zipSync,strToU8} from 'fflate'
import {cite,type Book,type Style} from './citations'
export type Format='docx'|'bib'|'ris'
const xml=(t:string)=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const run=(t:string,i=false)=>`<w:r><w:rPr>${i?'<w:i/>':''}<w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${xml(t)}</w:t></w:r>`
export function download(books:Book[],style:Style,format:Format){
 let file:Blob
 if(format==='docx'){
 const type='application/vnd.openxmlformats-officedocument.wordprocessingml.document'
 const refs=books.map(b=>cite(b,style)).sort((a,b)=>(a.prefix+a.title).localeCompare(b.prefix+b.title)).map(c=>`<w:p><w:pPr><w:spacing w:line="480" w:lineRule="auto"/><w:ind w:left="720" w:hanging="720"/></w:pPr>${run(c.prefix)}${run(c.title,true)}${run(c.suffix)}</w:p>`).join('')
 const doc=zipSync({'[Content_Types].xml':strToU8(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${type}.main+xml"/></Types>`),'_rels/.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),'word/document.xml':strToU8(`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${refs}</w:body></w:document>`)})
 file=new Blob([new Uint8Array(doc)],{type})
 }else{
 file=new Blob([books.map((b,i)=>{
 const fields={title:b.title,author:b.author,editor:b.editor,year:b.year,publisher:b.publisher,isbn:b.isbn,edition:b.edition,doi:b.doi}
 const tags=['TI','AU','ED','PY','PB','SN','ET','DO']
 const bib=format==='bib'
 const lines=Object.entries(fields).map(([k,v],j)=>!v?'':bib?`  ${k} = {${v.replace(/;/g,' and ').replace(/[{}\\]/g,'').replace(/[%#_&$]/g,'\\$&')}}`:v.split(';').map(t=>tags[j]+'  - '+t.trim()).join('\r\n')).filter(Boolean)
 return bib?`@book{book${i+1},\n${lines.join(',\n')}\n}`:`TY  - BOOK\r\n${lines.join('\r\n')}\r\nER  -\r\n`
 }).join('\r\n')],{type:format==='bib'?'application/x-bibtex':'application/x-research-info-systems'})
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='references.'+format;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
