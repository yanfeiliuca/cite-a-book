import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {HeroTool,Section,Closing,Faq} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {CitationDesk} from './CitationDesk'
import {Reading,Text} from './Reading'
export default function HomePage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} route={route}/><main id="main" className="Home-guide">
 <HeroTool title={content.h1} id="generator" lead={<span><Text s={content.heroText}/>{" "}<small>Last updated <time dateTime="2026-12-20" itemProp="dateModified">December 20, 2026</time></small></span>}><CitationDesk initial="apa" u={u}/></HeroTool>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i===1}><Reading s={s}/></Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 <Closing title={u.reset} action={<a href="#cite" className="ss-primary">{u.lookup}</a>}/>
 </main><SiteFooter config={config}/></>
}
