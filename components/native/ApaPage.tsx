import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '@/components/site/SiteChrome'
import {HeroTool,Section,Closing,Faq} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {CitationDesk} from './CitationDesk'
import {Reading,Text} from './Reading'
export default function ApaPage({config,content,route}:NativeRouteProps){
 const u=uiStringsFor(config.language)
 return <><SiteHeader config={config} route={route}/><main id="main" className="Apa-guide">
 <HeroTool title={content.h1} id="generator" intro={<span><Text s={content.heroText}/>{" "}<small>Last updated <time dateTime="2026-12-21" itemProp="dateModified">December 21, 2026</time></small></span>}><CitationDesk initial="apa" u={u}/></HeroTool>
 {content.sections.map(s=>{
  const items=s.items ?? []
  const split=s.id==='rules' ? items.findIndex(item=>item.title==='Edited book')+1 : 0
  return <Section id={s.id} key={s.id} title={s.title}>
   {split ? <>
    <Reading s={{...s,items:items.slice(0,split)}}/>
    <ChapterExample/>
    <Reading s={{...s,body:'',items:items.slice(split)}}/>
   </> : <Reading s={s}/>}
  </Section>
 })}
 {!!content.faq?.length&&<Section title={u.faq}><Faq items={content.faq.map(f=>({...f,answer:<Text s={f.answer}/>}))}/></Section>}
 <Closing title={u.reset} action={<a href="#cite" className="ss-primary">{u.lookup}</a>}/>
 </main><SiteFooter config={config}/></>
}

function ChapterExample(){
 return <article className="reading ss-stack">
  <div className="ss-head"><h3>How to cite a book chapter in APA 7</h3></div>
  <div className="ss-head"><p className="ss-lead">If the same authors wrote every chapter, reference the whole book. If a chapter in an edited collection has its own byline, cite that chapter. The lookup gives you a whole-book reference and in-text citation. Neither works as a chapter citation without manual changes.</p></div>
  <div className="ss-head"><p className="ss-lead">We found no match for ISBN 9780998882000 in the lookup. If that happens, enter the book details manually. Use the <a href="https://textbooks.lib.wvu.edu/badideas/badideasaboutwriting-book.pdf#page=4">title and copyright pages</a> to confirm the ISBN, editors, year and publisher. The <a href="https://textbooks.lib.wvu.edu/badideas/badideasaboutwriting-book.pdf#page=7">contents</a> list chapter starts on pages 71 and 76. Check the byline and title on the <a href="https://textbooks.lib.wvu.edu/badideas/badideasaboutwriting-book.pdf#page=82">chapter opener on printed page 71</a>. Jill Parrott wrote this chapter, so her name goes first.</p></div>
  <figure>
   <figcaption>Reference list entry</figcaption>
   <div className="ss-head"><p className="ss-lead">Parrott, J. (2017). Some people are just born good writers. In C. E. Ball &amp; D. M. Loewe (Eds.), <em>Bad ideas about writing</em> (pp. 71–75). West Virginia University Libraries.</p></div>
  </figure>
  <div className="ss-scroll"><table><tbody>
   <tr><th scope="row">Chapter</th><td>Write the author’s surname and initials, the book’s year in parentheses and the chapter title in sentence case. Leave the chapter title in plain type.</td></tr>
   <tr><th scope="row">Editors</th><td>Write “In” followed by each editor’s initials and then surname. Use (Ed.) for one editor or (Eds.) for several.</td></tr>
   <tr><th scope="row">Book and pages</th><td>Italicize the book title. Give the full chapter range in parentheses. For a later edition, put the edition first, as in (2nd ed., pp. 71–75). Finish with the publisher and add the chapter DOI as a URL if available.</td></tr>
  </tbody></table></div>
  <h4>In-text examples</h4>
  <div className="ss-head"><p className="ss-lead">For a paraphrase, use Parrott (2017) or (Parrott, 2017), not the editors’ names. For a quotation, give the exact printed page instead of the full range: Parrott (2017) describes “the idea of individual genius authorship” (p. 71).</p></div>
 </article>
}
