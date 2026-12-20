'use client'
import {usePathname} from 'next/navigation'
import { Header, Footer } from '@/components/Layout'
import type { SiteConfig, Route } from '@/lib/site-config'
import {uiStringsFor} from '@/lib/ui-strings'
export function SiteHeader({config,route,currentPath}:{config:SiteConfig,route?:Route,currentPath?: string}){
 const pathname = usePathname()
 const active = currentPath ?? pathname ?? route?.path
 const u=uiStringsFor(config.language)
 const links=config.nav.map(link=><a key={link.href} href={link.href} aria-current={active?.replace(/\/$/, '')===link.href.replace(/\/$/, '')?'page':undefined}>{link.label}</a>)
 return <><a className="skip" href="#main">{u.skip}</a><Header menuLabel={u.menu} brand={<a className="brand" href="/">{config.brandLogo&&<img width="34" height="34" alt="" src={config.brandLogo}/>}{config.brandName}</a>} links={links}/></>
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={<><p>{config.footerNote}</p><a href="mailto:support@citeabook.com">support@citeabook.com</a><a href="https://shipsite.ai/">{uiStringsFor(config.language).credit}</a></>}>{(config.footerGroups??[]).map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.map(link=><a key={link.href} href={link.href} className="inline-flex min-h-(--ss-control) min-w-(--ss-control) items-center">{link.label}</a>)}</div>)}</Footer>
}
