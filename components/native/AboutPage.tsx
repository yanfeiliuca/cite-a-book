import type { NativeRouteProps } from './registry'
import { SiteHeader, SiteFooter } from '@/components/site/SiteChrome'
import { Section } from '@/components/Layout'
import { Reading, Text } from './Reading'

export default function AboutPage({ config, content, route }: NativeRouteProps) {
  return <>
    <SiteHeader config={config} route={route} />
    <main id="main" className="folio">
      <div className="folioHead">
        <h1>{content.h1}</h1>
        <p><Text s={content.heroText} /></p>
      </div>
      {content.sections.map(section => (
        <Section key={section.id} id={section.id} title={section.title} band={section.id === 'fictional-example'}>
          <Reading s={section} />
        </Section>
      ))}
    </main>
    <SiteFooter config={config} />
  </>
}
