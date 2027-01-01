import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {HeroTool,Section,Closing,Faq} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {CitationDesk} from './CitationDesk'
import {Reading,Text} from './Reading'
export default function MlaPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} route={route}/><main id="main" className="Mla-guide">
 <HeroTool title={content.h1} id="generator" lead={<span><Text s={content.heroText}/></span>}><CitationDesk initial="mla" u={u}/></HeroTool>
 {content.sections.map(s=><Section id={s.id} key={s.id} title={s.title}>
   <Reading s={s}/>
   {s.id==='examples'&&<section className="reading ss-stack" aria-labelledby="same-author">
     <h3 id="same-author">How do I cite two books by the same author?</h3>
     <p>If you cite only <cite>Beloved</cite> by Toni Morrison, write (Morrison 88). If you also cite <cite>Song of Solomon</cite>, use (Morrison, <cite>Beloved</cite> 88) for the first book and (Morrison, <cite>Song of Solomon</cite> 42) for the second.</p>
     <p>If you name Morrison in the sentence, write (<cite>Beloved</cite> 88). These page numbers are examples. Use the page in your edition.</p>
     <p><a href="#cite">Look up each book separately</a> for your Works Cited list. The generator doesn’t detect shared authors, so add a short italicized title to each in-text citation by hand when you use both entries.</p>
     <p>Source: <a href="https://owl.purdue.edu/owl/research_and_citation/mla_style/mla_formatting_and_style_guide/mla_in_text_citations_the_basics.html">Purdue OWL, MLA In-Text Citations: The Basics</a>.</p>
   </section>}
 </Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 <Closing title={u.reset} action={<a href="#cite" className="ss-primary">{u.lookup}</a>}/>
 </main><SiteFooter config={config}/></>
}
