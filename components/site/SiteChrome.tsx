import { Header, Footer } from '@/components/Layout'
import { AccountArea } from '@/components/AccountArea'
import type { SiteConfig, Route } from '@/lib/site-config'
import {uiStringsFor} from '@/lib/ui-strings'
export function SiteHeader({config,route}:{config:SiteConfig,route:Route}){
 const u=uiStringsFor(config.language)
 const links=config.nav.map(link=><a key={link.href} href={link.href} aria-current={route.path===link.href?'page':undefined}>{link.label}</a>)
 return <><a className="skip" href="#main">{u.skip}</a><Header menuLabel={u.menu} brand={<a className="brand" href="/">{config.brandLogo&&<img width="34" height="34" alt="" src={config.brandLogo}/>}{config.brandName}</a>} links={links} actions={<AccountArea/>}/></>
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={<><p>{config.footerNote}</p><a href="https://shipsite.ai/">{uiStringsFor(config.language).credit}</a></>}>{(config.footerGroups??[]).map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div>)}</Footer>
}
