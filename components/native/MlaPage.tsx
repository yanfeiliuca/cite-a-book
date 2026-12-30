import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {HeroTool,Section,Closing,Faq} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {CitationDesk} from './CitationDesk'
import {Reading,Text} from './Reading'
export default function MlaPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} route={route}/><main id="main" className="Mla-guide">
 <HeroTool title={content.h1} id="generator" lead={<span><Text s={content.heroText}/></span>}><p>Enter an ISBN or title for MLA 9 Works Cited and in-text citations.</p><CitationDesk prefill="The Cambridge Companion to Jane Austen" initial="mla" u={u}/></HeroTool>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title}><Reading s={s}/></Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 <Closing title={u.reset} action={<a href="#cite" className="ss-primary">{u.lookup}</a>}/>
 </main><SiteFooter config={config}/></>
}
