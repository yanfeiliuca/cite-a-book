// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  skip:'Skip to content', menu:'Menu', close:'Close', navigation:'Main navigation', credit:'Built with ShipSite',
  replyTo:'Reply email',writeMessage:'Message',sendMessage:'Send message',sendingMessage:'Sending…',messageSaved:'Message received. Thank you.',sendFailed:'Your message was not saved. Please try again.',slowDown:'Too many messages. Please wait before sending another.',
  freePlan:'Free',futurePlan:'Plus',freePrice:'$0',planned:'Coming soon',freeBenefits:'Five book lookups per day|Manual entry and citation editing|A reading list saved in this browser',plannedBenefits:'Look up several ISBNs at once|Sync your shelf across devices',
  query:'ISBN or title', placeholder:'9780143127741', start:'Look up book', wait:'Enter ISBN or title', tool:'Look up your book', search:'Searching Open Library', cancel:'Cancel', choose:'Choose your edition', library:'Open Library',
  notFound:'No matching edition found. Check the ISBN or enter the book manually.', service:'We couldn’t check your daily allowance. Try again or enter the book manually.', unavailable:'Open Library didn’t respond. Try again or enter the book manually.', invalid:'Check the ISBN digits and try again.', required:'Enter an ISBN or book title first.', manual:'Enter manually', back:'Search by ISBN or title',
  style:'Citation style', apa:'APA 7', mla:'MLA 9', chicago:'Chicago', author:'Author', title:'Book title', publisher:'Publisher', year:'Publication year', edition:'Edition', page:'Page number', translator:'Translator', editor:'Editor', doi:'DOI', url:'URL', isbn:'ISBN', cover:'Cover', names:'Use first name then last name. Separate authors with semicolons.',
  more:'More options', edit:'Edit book details', make:'Create citation', needTitle:'Enter a book title', review:'Check these fields against your copy:', citation:'Reference', bibliography:'Bibliography', works:'Works Cited', inline:'In-text citation', note:'Footnote', copy:'Copy', copied:'Copied', copyAll:'Copy all', failed:'Select the text and copy it with your keyboard.', save:'Save to list', saved:'Saved', remove:'Remove', shelf:'My bibliography', downloads:'Download', local:'Saved in this browser', reset:'Cite another book', faq:'Frequently asked questions', email:'Reply email', message:'Message', submit:'Send message', sending:'Sending…', sent:'Your message was saved. Thank you.', problem:'We couldn’t save your message. Please try again.', lookup:'Enter ISBN or title', limit:'You’ve used today’s free lookups. Enter the details manually or try again tomorrow.',
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
