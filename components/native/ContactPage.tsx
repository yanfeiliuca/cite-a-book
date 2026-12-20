import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {Section,Faq,Plans,PlanCard} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Reading,Text} from './Reading'
import {MessageForm} from './MessageForm'
export default function ContactPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="folio contact">
 <div className="folioHead"><h1>{content.h1}</h1><p><Text s={content.heroText}/></p><p><a href="mailto:support@citeabook.com">support@citeabook.com</a></p><MessageForm u={u}/></div>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i===0}><Reading s={s}/></Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 </main><SiteFooter config={config}/></>
}
