import {editions} from '@/lib/algorithm-editions'
import {cite} from '@/lib/citations'
function changes(text:string){
 return text.split(/(2009|2022|3rd ed\.|4th ed\.)/).map((part,i)=>i%2?<mark key={i}>{part}</mark>:part)
}
function EditionCheck(){
 return <figure className="ss-stack">
 <figcaption><strong>Can a complete record still be wrong?</strong> Yes. Even if nothing is flagged, check the edition and publication year against your copy’s copyright page.</figcaption>
 <p>Suppose you have the fourth edition of <em>Introduction to Algorithms</em> (2022). A title search also finds the third edition. Both are MIT Press hardcovers. In APA 7, only the highlighted fields change.</p>
 <Cards>{editions.map((b,i)=>{
 const c=cite(b,'apa')
 return <div key={b.isbn} className="ss-stack">
 <strong>{i?'Correct match':'Wrong match'} · {i?'Fourth':'Third'} edition ({b.year})</strong>
 <a href={b.url}>ISBN {b.isbn}</a>
 <p>{changes(c.prefix)}<em>{c.title}</em>{changes(c.suffix)}</p>
 <p>In-text citation<br/>{changes(c.inline)}</p>
 </div>
 })}</Cards>
 <p>Try the fourth edition with ISBN {editions[1].isbn}, prefilled in the lookup box above. Select the 2022 record, then copy the reference and in-text citation separately.</p>
 </figure>
}
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {Cards,HeroTool,Section,Closing,Faq} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {CitationDesk} from './CitationDesk'
import {Reading,Text} from './Reading'
export default function HomePage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} route={route}/><main id="main" className="Home-guide">
 <HeroTool title={content.h1} id="generator" intro={<span><Text s={content.heroText}/>{" "}<small>Last updated <time dateTime="2026-12-20" itemProp="dateModified">December 20, 2026</time></small></span>}><CitationDesk prefill={editions[1].isbn} initial="apa" u={u}/></HeroTool>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i===1}>{s.id==='how-it-works'?<div className="ss-stack"><p><Text s={s.body}/></p>{s.steps?.map((step,j)=><div className="ss-stack" key={step.title}>
 <h3>{j+1}. {step.title}</h3><p><Text s={step.body}/></p>{j===0&&<><img src="/images/verso.png" alt="An open book with the edition line highlighted on the copyright page." loading="lazy"/><EditionCheck/></>}
 </div>)}</div>:<Reading s={s}/>}</Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 <Closing title={u.reset} action={<a href="#cite" className="ss-primary">{u.lookup}</a>}/>
 </main><SiteFooter config={config}/></>
}
