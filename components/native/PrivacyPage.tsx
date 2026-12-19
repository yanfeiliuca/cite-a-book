import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {Section,Faq,Plans,PlanCard} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Reading,Text} from './Reading'
export default function PrivacyPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="folio privacy">
 <div className="folioHead"><h1>{content.h1}</h1><p><Text s={content.heroText}/></p></div>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i===2}><Reading s={s}/>{s.id==='your-choices'&&content.ctas?.map(a=><a key={a.href} href={a.href}>{a.label}</a>)}</Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 </main><SiteFooter config={config}/></>
}
