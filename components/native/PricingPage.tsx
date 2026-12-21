import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {Section,Faq,Plans,PlanCard} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {Reading,Text} from './Reading'
export default function PricingPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="folio pricing">
 <div className="folioHead"><h1>{content.h1}</h1><p><Text s={content.heroText}/>{" "}<small>Last updated <time dateTime="2026-12-21" itemProp="dateModified">December 21, 2026</time></small></p></div>
 {content.sections.map((s,i)=><Section id={s.id} key={s.id} title={s.title} band={i===1}><Reading s={s}/>
 {s.id==='plans'&&<Plans><PlanCard featured name={u.freePlan} price={u.freePrice} features={u.freeBenefits.split('|')} action={content.ctas?.map(a=><a key={a.href} className="ss-primary" href={a.href}>{a.label}</a>)}/><PlanCard name={u.futurePlan} price={u.planned} features={u.plannedBenefits.split('|')}/></Plans>}</Section>)}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 </main><SiteFooter config={config}/></>
}
