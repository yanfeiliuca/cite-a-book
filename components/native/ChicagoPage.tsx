import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {HeroTool,Section,Closing,Faq} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {CitationDesk} from './CitationDesk'
import {Reading,Text} from './Reading'
export default function ChicagoPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} route={route}/><main id="main" className="Chicago-guide">
 <HeroTool title={content.h1} id="generator" lead={<span><Text s={content.heroText}/></span>}><CitationDesk initial="chicago" u={u}/></HeroTool>
 {content.sections.map(s=><Section id={s.id} key={s.id} title={s.title}>
   {s.id==='examples' ? <div className="reading ss-stack">
     <div className="ss-head"><p className="ss-lead"><Text s={s.body}/></p></div>
     <section className="ss-stack" aria-labelledby="combined-note">
       <h3 id="combined-note">How do I cite two books in one Chicago footnote?</h3>
       <p>Use one note number for both books. Give the full details for each, with the page number right after the publication details.</p>
       <figure>
         <figcaption><strong>First footnote</strong></figcaption>
         <p>1. Michael Pollan, <cite>The Omnivore’s Dilemma: A Natural History of Four Meals</cite> (New York: Penguin Press, 2006), 42; Michael Pollan, <cite>In Defense of Food: An Eater’s Manifesto</cite> (New York: Penguin Press, 2008), 63.</p>
       </figure>
       <p>Look up each book by ISBN or title on this page. Check the edition against your copy, then copy each Chicago footnote and bibliography entry separately. Join only the notes. Replace the first note’s final period with a semicolon and remove the second note number.</p>
     </section>
     <section className="ss-stack" aria-labelledby="shortened-note">
       <h3 id="shortened-note">How do I tell the books apart in later notes?</h3>
       <p>When two books have the same author, the surname alone won’t tell readers which book you mean. In a shortened Chicago note, keep the main title of each book, omit the subtitle and give the page you’re citing now.</p>
       <figure>
         <figcaption><strong>Later footnote</strong></figcaption>
         <p>2. Pollan, <cite>Omnivore’s Dilemma</cite>, 75; Pollan, <cite>In Defense of Food</cite>, 91.</p>
       </figure>
     </section>
     <Reading s={{...s,body:''}}/>
   </div> : <Reading s={s}/>}
 </Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 <Closing title={u.reset} action={<a href="#cite" className="ss-primary">{u.lookup}</a>}/>
 </main><SiteFooter config={config}/></>
}
