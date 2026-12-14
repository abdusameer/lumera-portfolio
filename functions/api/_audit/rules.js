// rules.js: the free website audit without any AI. Plain checks over the facts extract.js pulled from up to three pages,
// for the basics a small business's website most often misses. Same result shape as write.js, so the page shows it the same way.
// Every point names what it is based on, and something not found is worded as "the pages we checked don't show…", never "you have no…":
// the check reads at most three pages, and only their code.

const GENERIC_TITLE = /^(home|homepage|home page|welcome|untitled|index|default|my site|my website|website|new page|page \d*|wordpress|wix|squarespace|shopify)$/i;
const BOOK = /\b(book|call|contact|quote|estimate|order|schedule|appointment|reserve|get started|request|get in touch|enquire|inquire|message|text us|email us|consult|free)\b/i;

const obs = (text, evidence) => ({ kind: 'observation', text, evidence });
const sug = (text, evidence) => ({ kind: 'suggestion', text, evidence });
const q = s => `“${s}”`;
// a sentence that ends in a quote that already ends in punctuation gets no second full stop
const dot = s => /[.!?…]”$/.test(s) ? s : s + '.';
const FAKE_PHONE = /^\D*(?:1\D*)?(?:0{3}\D*0{3}\D*0{4}|123\D*456\D*7890|\d{3}\D*555\D*\d{4})\D*$/;
const FAKE_MAIL = /@(example\.(com|org|net)|domain\.com|email\.com|yourdomain\.com|yoursite\.com|test\.com)$|^(you|your|name|email|info)@(your|my)/i;
const ROLE = { homepage: 'Homepage', contact: 'Contact page', services: 'Services page' };

export function rulesResult(pages, now = new Date()) {
  const home = pages[0].facts, all = pages.map(p => ({ role: ROLE[p.role] || p.role, f: p.facts, text: p.text }));
  const any = fn => all.find(p => fn(p.f, p.text));
  const read = all.map(p => p.role.toLowerCase()).join(', '), Read = read[0].toUpperCase() + read.slice(1);
  const clear = [], confusing = [], fixes = [];
  // fixes are ranked: the lower the number, the sooner it should be fixed
  const fix = (rank, point) => fixes.push({ rank, point });

  // ---- 1. does the website say which business this is, and what it does?
  const h1 = home.headings.find(h => h.level === 1);
  const sd = all.flatMap(p => p.f.structuredData).find(d => d.name);
  const titleOk = home.title && !GENERIC_TITLE.test(home.title.trim()) && home.title.trim().length >= 4;
  const name = (sd && sd.name) || (titleOk ? home.title.split(/\s[|\-–—:·]\s|\s[|·]\s?/)[0].trim() : '') || '';
  if (titleOk) clear.push(obs(`The homepage's title, the name shown in Google results and on the browser tab, is ${q(home.title)}.`, `Homepage: page title ${q(home.title)}`));
  else {
    confusing.push(obs(home.title ? `The homepage's title is just ${q(home.title)}, so Google results and browser tabs don't show your business name or what you do.` : "The homepage has no title, so Google results and browser tabs can't show your business name or what you do.", home.title ? `Homepage: page title ${q(home.title)}` : 'Homepage: no <title>'));
    fix(1, sug('Give the homepage a title with your business name, what you do and where, for example “Rosa’s Bakery · Fresh bread in Pasadena”.', 'Homepage: page title'));
  }
  if (h1) clear.push(obs(dot(`The main heading on the homepage reads ${q(h1.text)}`), `Homepage: main heading (h1) ${q(h1.text)}`));
  else {
    confusing.push(obs("The homepage doesn't have a main heading in its code, so the first thing a visitor (and Google) reads may not say what the business does.", 'Homepage: no h1 heading'));
    fix(2, sug('Add one clear main heading near the top that says what you do and for whom, in plain words.', 'Homepage: headings'));
  }
  if (home.metaDescription) clear.push(obs('The homepage has a description for search results (the short text Google can show under your link).', `Homepage: meta description ${q(home.metaDescription.slice(0, 120))}`));
  else {
    confusing.push(obs("The homepage doesn't give Google a description, so Google picks its own snippet of text to show under your link.", 'Homepage: no meta description'));
    fix(6, sug('Write a one- or two-sentence description of what you do and where, for Google to show under your link.', 'Homepage: meta description'));
  }

  // ---- 2. can a customer reach you? Placeholder numbers and addresses left over from a template are flagged first.
  const fakes = [];
  for (const p of all) {
    for (const n of [...p.f.phoneLinks.map(x => x.number), ...p.f.phonesInText]) if (FAKE_PHONE.test(n) && !fakes.includes(n)) fakes.push(n);
    for (const m of [...p.f.emailLinks.map(x => x.address), ...p.f.emailsInText]) if (FAKE_MAIL.test(m) && !fakes.includes(m)) fakes.push(m);
    p.f = { ...p.f, phoneLinks: p.f.phoneLinks.filter(x => !FAKE_PHONE.test(x.number)), phonesInText: p.f.phonesInText.filter(n => !FAKE_PHONE.test(n)),
      emailLinks: p.f.emailLinks.filter(x => !FAKE_MAIL.test(x.address)), emailsInText: p.f.emailsInText.filter(m => !FAKE_MAIL.test(m)) };
  }
  if (fakes.length) {
    confusing.push(obs(`The site shows ${fakes.map(q).join(' and ')}, which look${fakes.length === 1 ? 's' : ''} like placeholder${fakes.length === 1 ? '' : 's'} from a template, not real contact details.`, `${Read}: contact details`));
    fix(0, sug('Replace the placeholder contact details with your real phone number and email, so customers can actually reach you.', `${Read}: ${fakes.join(', ')}`));
  }
  const tel = any(f => f.phoneLinks.length), phoneText = any(f => f.phonesInText.length);
  if (tel) clear.push(obs(`A phone number can be tapped to call: ${tel.f.phoneLinks[0].number}.`, `${tel.role}: call link ${q(tel.f.phoneLinks[0].text || tel.f.phoneLinks[0].number)}`));
  else if (phoneText) {
    confusing.push(obs(`The phone number ${phoneText.f.phonesInText[0]} is written on the page, but it isn't a link, so on a phone it can't be tapped to call.`, `${phoneText.role}: number in the text, no call (tel:) link`));
    fix(3, sug('Make the phone number a tap-to-call link, so customers on a phone can call with one tap.', `${phoneText.role}: ${phoneText.f.phonesInText[0]}`));
  } else {
    confusing.push(obs(`We didn't find a phone number on the pages we checked (${read}).`, `${Read}: no phone number or call link`));
    fix(2, { ...sug('Show a phone number near the top of the homepage and in the footer, as a tap-to-call link.', 'Pages checked: phone'), _phone: true });
  }
  const form = any(f => f.forms.length), mail = any(f => f.emailLinks.length || f.emailsInText.length);
  if (form) clear.push(obs(`There's a form customers can fill in (fields: ${form.f.forms[0].fields.map(x => x.label || x.placeholder || x.name || x.type).filter(Boolean).slice(0, 5).join(', ')}).`, `${form.role}: form`));
  if (mail) clear.push(obs(`An email address is shown: ${(mail.f.emailLinks[0] || {}).address || mail.f.emailsInText[0]}.`, `${mail.role}: email`));
  if (!form && !mail && !tel && !phoneText) { fix(1, sug('Give customers at least one clear way to reach you on the homepage: a phone number, an email address or a short contact form.', 'Pages checked: contact options')); fixes.splice(0, fixes.length, ...fixes.filter(x => !x.point._phone)); }
  else if (!form && !mail) confusing.push(obs("We didn't find a contact form or an email address, so customers who'd rather not call have no other way in.", `${Read}: no form, no email`));

  // ---- 3. a clear next step
  const ctas = home.ctas.filter(c => BOOK.test(c.text) && c.text.length <= 32 && !/\bcopy\b/i.test(c.text));
  if (ctas.length) clear.push(obs(`The homepage asks visitors to act: ${ctas.slice(0, 3).map(c => q(c.text)).join(', ')}.`, 'Homepage: buttons and action links'));
  else {
    confusing.push(obs("We didn't find a button on the homepage that asks visitors to call, book, order or get a quote.", 'Homepage: buttons and links'));
    fix(2, sug('Add one main button near the top, such as “Book now”, “Call us” or “Get a quote”, and repeat it further down the page.', 'Homepage: buttons'));
  }

  // ---- 4. where are you, and when are you open?
  const addr = any(f => f.addressText.length || f.addressElements.length || f.structuredData.some(d => d.address));
  if (addr) { const a = addr.f.addressText[0] || addr.f.addressElements[0] || addr.f.structuredData.find(d => d.address).address; clear.push(obs(`An address is listed: ${a}.`, `${addr.role}: address`)); }
  else {
    confusing.push(obs(`We didn't find a street address or the area you serve on the pages we checked (${read}).`, `${Read}: no address found`));
    fix(4, sug("Show your address, or the cities you serve, on the homepage and the contact page. It helps customers and helps Google show you in local searches.", 'Pages checked: address'));
  }
  const maps = any(f => f.mapLinks.length || f.iframes.some(h => /google\.|maps/.test(h)));
  if (maps) clear.push(obs('There is a map or a directions link.', `${maps.role}: map`));
  else if (addr) confusing.push(obs("There's an address, but no map or directions link next to it.", `${addr.role}: address without a map link`));
  const hours = any(f => f.hoursText.length || f.structuredData.some(d => d.openingHours));
  if (hours) clear.push(obs('Opening hours are listed.', `${hours.role}: ${q((hours.f.hoursText[0] || hours.f.structuredData.find(d => d.openingHours).openingHours).slice(0, 100))}`));
  else confusing.push(obs(`We didn't find opening hours on the pages we checked (${read}).`, `${Read}: no hours found`));

  // ---- 5. reviews: proof from other customers
  const rev = any(f => f.reviewLinks.length), rating = any(f => f.ratingData), says = any((f, t) => f.mentionsReviews);
  if (rev) clear.push(obs(`The site links to reviews on ${rev.f.reviewLinks[0].site}.`, `${rev.role}: link ${q(rev.f.reviewLinks[0].text || rev.f.reviewLinks[0].site)}`));
  else if (rating) clear.push(obs('The site publishes a star rating for Google to read.', `${rating.role}: rating data`));
  else if (says) {
    confusing.push(obs("The site mentions reviews or testimonials, but doesn't link to where customers can read more or leave one (Google, Yelp and so on).", `${says.role}: reviews mentioned, no review link`));
    fix(5, sug('Link to your Google or Yelp reviews from the homepage, and ask happy customers to leave one.', `${says.role}: reviews`));
  } else {
    confusing.push(obs(`We didn't find any reviews, testimonials or links to them on the pages we checked (${read}). New customers often look for what others say before they call.`, `${Read}: no reviews found`));
    fix(3, sug('Add two or three short customer reviews to the homepage, with a link to your Google reviews so people can read more and leave their own.', 'Pages checked: reviews'));
  }
  const social = [...new Set(all.flatMap(p => p.f.socialLinks))];
  if (social.length) clear.push(obs(`It links to ${social.map(s => s[0].toUpperCase() + s.slice(1)).join(', ')}.`, `${Read}: social links`));
  else confusing.push(obs("We didn't find links to social media (Instagram, Facebook and so on).", `${Read}: no social links`));

  // ---- 6. phones, security and the small things
  if (home.viewport && /width\s*=\s*device-width/i.test(home.viewport)) clear.push(obs('The homepage tells phones to fit it to the screen.', 'Homepage: viewport setting'));
  else { confusing.push(obs("The homepage doesn't tell phones to fit it to the screen, so on a phone it may show tiny and need zooming.", 'Homepage: no viewport setting')); fix(2, sug('Ask your web designer to make the site mobile-friendly; most customers will see it on a phone first.', 'Homepage: viewport')); }
  if (!home.https) { confusing.push(obs('The site opens without the padlock (not https), so browsers may warn visitors it is “Not secure”.', `Homepage: ${home.url}`)); fix(1, sug('Turn on https (the padlock). Most hosts do this for free.', `Homepage: ${home.url}`)); }
  else clear.push(obs('The site uses https (the padlock in the address bar).', `Homepage: ${home.url}`));
  const imgs = all.reduce((n, p) => n + p.f.images.missingAlt, 0);
  if (imgs) { confusing.push(obs(`${imgs} image${imgs === 1 ? ' has' : 's have'} no description (alt text: a short description read aloud for people who can't see the image, which Google reads too).`, `${Read}: images without alt text`)); fix(7, sug('Add a few words of alt text to each image that matters, such as “Chocolate birthday cake with berries”.', 'Images')); }
  const year = now.getFullYear(), old = all.map(p => p.f.copyrightYear).filter(Boolean);
  if (old.length && Math.max(...old) < year - 1) { confusing.push(obs(`The footer says © ${Math.max(...old)}, which can make the site look abandoned.`, `${Read}: copyright year`)); fix(8, sug(`Update the year in the footer to ${year}.`, 'Footer')); }
  if (!all.some(p => p.f.structuredData.length)) confusing.push(obs("The site doesn't give Google its business details in a form Google reads directly (business type, phone, address, hours).", `${Read}: no schema.org business data`));
  const thin = all.filter(p => p.f.likelyNeedsJavaScript);
  const limits = thin.length ? [`The ${thin.map(p => p.role.toLowerCase()).join(' and ')} built most of ${thin.length > 1 ? 'their' : 'its'} text with JavaScript, so this check could read only a little of ${thin.length > 1 ? 'them' : 'it'}.`] : [];

  // where we'd help: only what the findings point to
  const help = [];
  const missing = fixes.length;
  if (missing >= 3) help.push({ service: 'Website restructuring', text: 'We can fix these basics on your current site, or rebuild it around a clear name, one main button and an easy way to reach you.', related_to: 'fix_first' });
  if (tel || phoneText) help.push({ service: 'Voice receptionist', text: 'If customers call you, an AI receptionist answers your calls 24/7 and takes bookings, so a call never goes to voicemail.', related_to: 'phone' });

  fixes.sort((a, b) => a.rank - b.rank);
  return { site_name: name, clear: clear.slice(0, 8), confusing: confusing.slice(0, 10), fix_first: fixes.slice(0, 4).map(({ point: { _phone, ...p } }) => p), lumera_help: help.slice(0, 3), not_checked: limits };
}
