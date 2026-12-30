import type {PageSection} from '@/lib/content'
export function Text({s}:{s?:string}){return <>{s?.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((t,i)=>{const a=t.match(/^\[(.+)\]\((.+)\)$/);return a?<a key={i} href={a[2]}>{a[1]}</a>:t.startsWith('**')?<strong key={i}>{t.slice(2,-2)}</strong>:t.startsWith('*')?<em key={i}>{t.slice(1,-1)}</em>:t})}</>}
export function Reading({s}:{s:PageSection}){const t=s.table, rows=s.steps??s.items;return <div className="reading ss-stack">{s.body?.split('\n\n').map((line,i)=><div className="ss-head" key={i}><p className="ss-lead"><Text s={line}/></p></div>)}{rows?.some(x=>x.body?.includes('· Works Cited**')) ? rows.map(x=>{
 const [intro,...examples]=(x.body??'').split(/\s+(?=\*\*[^*]+Works Cited)/)
 const paragraphs=(text:string)=>text.split(/\s+(?=\*\*In-text:|The \[Cambridge|\[Return to|The generator formats)|(?<=\*\*)\s+(?!\()|(?<=UP:)\s+/).map((part,i)=><p key={i}><Text s={part}/></p>)
 return <article className="ss-stack" key={x.title}>
 <h3>{x.title}</h3>
 {paragraphs(intro)}
 {examples.length>0&&<div className="ss-switcher">{examples.map(example=><div className="ss-stack" key={example}>{paragraphs(example)}</div>)}</div>}
 </article>
 }) : rows&&<div className="ss-scroll"><table><tbody>{rows.map(x=><tr key={x.title}><th scope="row">{x.title}</th><td><Text s={x.body}/></td></tr>)}</tbody></table></div>}{t&&<div className="ss-scroll"><table><caption>{t.caption} {t.lastCheckedAt&&<time dateTime={t.lastCheckedAt}>{t.lastCheckedAt}</time>}</caption><thead><tr>{t.columns.map(c=><th key={c} style={{whiteSpace:'nowrap'}}>{c}</th>)}</tr></thead><tbody>{t.rows.map((r,i)=><tr key={i}>{r.cells.map((c,j)=><td key={j}><Text s={c}/></td>)}</tr>)}</tbody></table></div>}</div>}
