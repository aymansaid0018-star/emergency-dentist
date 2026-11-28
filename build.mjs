// node build.mjs
// Generates every page from shared templates, and refreshes the shared head/header/footer inside index.html.
// URLs match the old site (/services/toothache/ etc.) so existing links and search rankings keep working.
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { groups, treatments, bySlug } from './content/treatments.mjs';
import { PHONE, TEL, BOOK, FINANCE, clinics, fees, team, languages, reviews, areas } from './content/site.mjs';
import { sections as redirectSections, target as redirectTarget } from './content/redirects.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist'); // everything Cloudflare serves goes here
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
const SITE = 'https://www.24hour-emergencydentist.co.uk';
const ext = 'target="_blank" rel="noopener"';

/* ---------- icons ---------- */
const I = {
  phone: (s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>`,
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  tick: '<svg class="mt-1 shrink-0 text-pink" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7"/></svg>',
  chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.6 5.6 21.2l1.6-7.1L1.8 9.3 9 8.6z"/></svg>',
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" class="text-lavender shrink-0"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
};
const stars = n => `<div class="flex text-[#F5B400]" role="img" aria-label="${n} stars">${I.star.repeat(n)}</div>`;

/* ---------- shared chrome ---------- */
export const head = ({ title, desc, canonical }) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${canonical ? `<link rel="canonical" href="${SITE}${canonical}">` : ''}
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23E61F57'/%3E%3Cpath d='M27 16h10v11h11v10H37v11H27V37H16V27h11z' fill='white'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Karla:wght@400;500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
<script src="https://cdn.tailwindcss.com"></script>
<script src="/assets/tw.js"></script>
<link rel="stylesheet" href="/assets/site.css">`;

const navItems = [
  ['/#help', 'Emergencies', 'help'],
  ['MEGA', 'Treatments', 'treatments'],
  ['/fees-finance/', 'Fees', 'fees'],
  ['/contact-us/', 'Clinics', 'contact'],
  ['/testimonials/', 'Reviews', 'reviews'],
  ['/about-us/', 'About', 'about'],
];

const mega = () => `<div class="mega-wrap">
  <button type="button" class="nav-link mega-btn" aria-expanded="false" aria-controls="mega">Treatments ${I.chev}</button>
  <div id="mega" class="mega">
    <div class="wrap py-10 grid grid-cols-[1.7fr_1fr_1fr_270px] gap-10">
      ${groups.map(g => `<div>
        <p class="font-head font-bold text-navy text-[17px] tracking-[-.01em]">${g.name}</p>
        <ul class="mt-3 ${g.id === 'emergency' ? 'columns-2 gap-6' : ''}">${treatments.filter(t => t.group === g.id).map(t => `<li><a class="mlink text-[15px]" href="/services/${t.slug}/">${t.name}</a></li>`).join('')}</ul>
      </div>`).join('')}
      <div class="rounded-[16px] bg-shell p-6 self-start">
        <p class="font-head font-bold text-navy text-[17px] tracking-[-.01em]">Not sure what you need?</p>
        <p class="mt-2 text-[15px] leading-relaxed">Call and describe the problem. We’ll tell you what to do and when we can see you.</p>
        <a href="${TEL}" class="btn btn-pink mt-4 !px-5 !py-3 text-[15px]">${I.phone(16)} ${PHONE}</a>
        <a href="/services/" class="mlink mt-3 text-[15px] font-bold !text-navy">See all treatments</a>
      </div>
    </div>
  </div>
</div>`;

export const header = active => `<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn btn-navy">Skip to content</a>
<div class="bg-navy text-white text-[14px]">
  <div class="wrap flex items-center justify-between gap-4 py-2">
    <p class="flex items-center gap-2"><span class="dot"></span><span>Both clinics open now. Walk in or call, day or night.</span></p>
    <p class="hidden md:block text-lavender">102 Baker St, W1U 6FY  /  9 Artillery Ln, E1 7LP</p>
  </div>
</div>
<header id="hdr" class="hdr sticky top-0 z-50 bg-white">
  <div class="wrap flex items-center justify-between gap-6 h-[76px]">
    <a href="/" class="focusable rounded-lg shrink-0 logo-crop" aria-label="Emergency Dentist, home">
      <img src="/brand_assets/EmergencyDentist-Logo.png" alt="EmergencyDentist: open 24 hours every day in London">
    </a>
    <nav class="hidden lg:flex items-center gap-7 self-stretch" aria-label="Main">
      ${navItems.map(([href, label, key]) => href === 'MEGA' ? mega() : `<a class="nav-link" href="${href}"${key === active ? ' aria-current="page"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <div class="flex items-center gap-3">
      <a href="${BOOK}" ${ext} class="btn btn-line hidden md:inline-flex">Book online</a>
      <a href="${TEL}" class="btn btn-pink pulse hidden sm:inline-flex">${I.phone()} ${PHONE}</a>
      <button id="menuBtn" class="lg:hidden btn btn-line !px-3 !py-3" aria-expanded="false" aria-controls="menu" aria-label="Open menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path id="mi" d="M4 7h16M4 12h16M4 17h16"/></svg>
      </button>
    </div>
  </div>
  <div id="menu" class="lg:hidden absolute inset-x-0 top-full bg-white border-t border-mist max-h-[calc(100vh-110px)] overflow-y-auto" style="box-shadow:0 30px 40px -20px rgba(37,47,130,.3)">
    <nav class="wrap py-4 grid gap-1" aria-label="Mobile">
      <a class="tlink" href="/#help">Emergencies</a>
      <a class="tlink" href="/services/">Treatments</a>
      <a class="tlink" href="/fees-finance/">Fees and finance</a>
      <a class="tlink" href="/contact-us/">Clinics and contact</a>
      <a class="tlink" href="/testimonials/">Reviews</a>
      <a class="tlink" href="/about-us/">About us</a>
      <a href="${BOOK}" ${ext} class="btn btn-line mt-4">Book online</a>
    </nav>
  </div>
</header>`;

export const footer = () => `<footer class="bg-navydeep text-white/75 pt-16 pb-28 sm:pb-12 text-[15px]">
  <div class="wrap grid sm:grid-cols-2 lg:grid-cols-5 gap-10">
    <div class="lg:col-span-2">
      <p class="font-head font-extrabold text-[24px] tracking-[-.03em]"><span class="text-pink">Emergency</span><span class="text-white">Dentist</span></p>
      <p class="mt-1">Open 24 hours every day in London</p>
      <p class="mt-6 font-head font-bold text-white text-[17px] tracking-[-.01em]">24/7 emergency line</p>
      <a href="${TEL}" class="focusable inline-block mt-1 font-head font-extrabold text-white text-[26px] tracking-[-.02em] hover:text-blush active:opacity-70 rounded" style="transition:color .2s">${PHONE}</a>
      <div class="mt-6 flex gap-3">
        ${[['https://www.facebook.com/bakerstreetemergencydentistlondon', 'Facebook', '<path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"/>'],
           ['https://twitter.com/24hdentist', 'X (Twitter)', '<path d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9L1 2h7l4.8 6.4zm-1.2 18h1.9L7.1 3.9H5.1z"/>'],
           ['https://www.linkedin.com/company/24-hour-emergency-dentist/', 'LinkedIn', '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.1 3.77-2.1 4 0 4.77 2.6 4.77 6V21h-4v-5.3c0-1.3 0-2.9-1.8-2.9s-2.07 1.4-2.07 2.8V21h-4z"/>']]
          .map(([h, l, p]) => `<a class="focusable w-10 h-10 rounded-full bg-white/10 grid place-items-center hover:bg-pink active:scale-95" style="transition:background-color .2s,transform .3s var(--spring)" href="${h}" ${ext} aria-label="${l}"><svg width="17" height="17" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">${p}</svg></a>`).join('')}
      </div>
    </div>
    <div>
      <p class="font-head font-bold text-white text-[17px] tracking-[-.01em]">Clinics</p>
      ${clinics.map(c => `<address class="not-italic mt-3"><strong class="text-white font-bold">${c.name}</strong><br>${c.street}<br>${c.city}</address>`).join('')}
    </div>
    <div>
      <p class="font-head font-bold text-white text-[17px] tracking-[-.01em]">Treatments</p>
      <ul class="mt-3 grid gap-1.5">
        ${['toothache', 'dental-abscess', 'broken-tooth', 'wisdom-teeth-and-dental-extractions', 'endodontics-root-canal-treatments', 'teeth-whitening-london'].map(s => `<li><a class="focusable hover:text-white active:opacity-70 rounded" href="/services/${s}/">${bySlug[s].name}</a></li>`).join('')}
        <li><a class="focusable font-bold text-white hover:text-blush active:opacity-70 rounded" href="/services/">All treatments</a></li>
      </ul>
    </div>
    <div>
      <p class="font-head font-bold text-white text-[17px] tracking-[-.01em]">Practice</p>
      <ul class="mt-3 grid gap-1.5">
        ${[['/about-us/', 'About us and team'], ['/fees-finance/', 'Fees and finance'], ['/testimonials/', 'Reviews'], ['/contact-us/', 'Contact us'], ['/referral-form/', 'Dentist referrals'], ['/languages/', 'Languages'], ['/green-dentistry/', 'Green dentistry'], [BOOK, 'Book online']]
          .map(([h, l]) => `<li><a class="focusable hover:text-white active:opacity-70 rounded" href="${h}"${h.startsWith('http') ? ' ' + ext : ''}>${l}</a></li>`).join('')}
      </ul>
    </div>
  </div>
  <div class="wrap mt-12">
    <details class="border-t border-white/10 pt-6 group">
      <summary class="focusable cursor-pointer list-none flex items-center gap-2 font-bold text-white hover:text-blush active:opacity-70 rounded w-max">Areas we serve
        <svg class="group-open:rotate-180" style="transition:transform .35s var(--spring)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <p class="mt-4 text-white/60 leading-[2] max-w-[110ch]">${areas.join(', ')}</p>
    </details>
    <div class="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-white/50 text-[14px]">
      <p>© <span data-year>2026</span> Baker Street Dental and The Whiter Smile. Private dental treatment only.</p>
      <a class="focusable hover:text-white active:opacity-70 rounded" href="/privacy-policy/">Privacy policy</a>
      <a class="focusable hover:text-white active:opacity-70 rounded" href="/cookie-policy/">Cookie policy</a>
      <button type="button" class="focusable hover:text-white active:opacity-70 rounded" style="transition:color .2s" data-cookie-settings>Cookie settings</button>
    </div>
  </div>
</footer>
<div id="callbar" class="callbar sm:hidden fixed inset-x-3 bottom-3 z-50 grid grid-cols-[1fr_auto] gap-2 p-2 rounded-[66px] bg-white" style="box-shadow:0 20px 40px -12px rgba(37,47,130,.45),0 0 0 1px var(--mist)">
  <a href="${TEL}" class="btn btn-pink pulse">Call ${PHONE}</a>
  <a href="${BOOK}" ${ext} class="btn btn-line !px-4">Book</a>
</div>`;

/* ---------- building blocks ---------- */
const btnCall = (cls = '') => `<a href="${TEL}" class="btn btn-pink ${cls}">${I.phone()} Call ${PHONE}</a>`;
const btnBook = (cls = 'btn-line') => `<a href="${BOOK}" ${ext} class="btn ${cls}">Book online</a>`;
const crumbs = items => `<nav aria-label="Breadcrumb"><ol class="crumbs">${items.map(([h, l], i) => i < items.length - 1 ? `<li><a href="${h}">${l}</a></li><li><span aria-hidden="true">/</span></li>` : `<li aria-current="page">${l}</li>`).join('')}</ol></nav>`;

const subhero = ({ trail, title, lead, side = '', chip = '' }) => `<section class="subhero">
  <div class="wrap pt-10 pb-14 lg:pt-14 lg:pb-20 ${side ? 'grid lg:grid-cols-[1.25fr_.75fr] gap-10 lg:gap-16 items-end' : ''}">
    <div>
      ${crumbs(trail)}
      ${chip ? `<p class="chip mt-8">${chip}</p>` : ''}
      <h1 class="${chip ? 'mt-4' : 'mt-8'} font-extrabold text-[38px] sm:text-[52px] lg:text-[60px] max-w-[18ch]">${title}</h1>
      <p class="mt-5 text-[19px] max-w-[52ch]">${lead}</p>
      <div class="mt-8 flex flex-wrap gap-3">${btnCall('btn-lg')}${btnBook('btn-line btn-lg')}</div>
    </div>
    ${side}
  </div>
</section>`;

const faqBlock = (faqs, title = 'Questions') => !faqs?.length ? '' : `<section class="section pt-0">
  <div class="wrap grid lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-20">
    <h2 class="font-extrabold text-[30px] sm:text-[38px]">${title}</h2>
    <div class="border-t border-mist">${faqs.map(([q, a]) => `<details class="faq border-b border-mist"><summary>${q}<span class="pm">${I.plus}</span></summary><p class="ans pb-6 pr-12 max-w-[66ch]">${a}</p></details>`).join('')}</div>
  </div>
</section>`;

const ctaBand = (h = 'In pain? Don’t wait until morning.', p = 'A dentist is on call at both clinics right now. Call and we’ll tell you how soon we can see you.') => `<section class="pb-24">
  <div class="wrap">
    <div class="clockpanel grain rounded-[28px] px-8 py-14 sm:px-14 sm:py-16 text-white grid lg:grid-cols-[1.3fr_1fr] gap-10 items-center" style="box-shadow:0 40px 80px -30px rgba(37,47,130,.6)">
      <div>
        <h2 class="text-white font-extrabold text-[32px] sm:text-[44px]">${h}</h2>
        <p class="mt-4 text-[18px] text-white/80 max-w-[44ch]">${p}</p>
      </div>
      <div class="flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">${btnCall('btn-lg')}${btnBook('btn-ghost-w btn-lg')}</div>
    </div>
  </div>
</section>`;

const liveCard = () => `<div class="clockpanel grain rounded-[20px] p-7 text-white" style="box-shadow:0 24px 50px -24px rgba(37,47,130,.6)">
  <p class="flex items-center gap-2 text-[15px] font-bold"><span class="dot"></span>Open now <span class="text-lavender font-medium">· <span data-london-time>--:--</span> in London</span></p>
  <p class="mt-3 font-head font-bold text-[22px] tracking-[-.02em] leading-snug">Speak to us any time, day or night</p>
  <a href="${TEL}" class="btn btn-pink w-full mt-5">${I.phone()} ${PHONE}</a>
  <a href="${BOOK}" ${ext} class="btn btn-ghost-w w-full mt-3">Book online</a>
</div>`;

const page = ({ title, desc, canonical, active, body, scripts = '' }) => `<!doctype html>
<html lang="en-GB">
<head>
${head({ title, desc, canonical })}
</head>
<body>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/site.js"></script>
${scripts}
</body>
</html>
`;

const out = (rel, html) => {
  const file = path.join(dist, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
  count++;
};
let count = 0;

/* ---------- treatment pages ---------- */
for (const t of treatments) {
  const g = groups.find(x => x.id === t.group);
  const side = `<div class="card-float p-7">
    <p class="font-head font-bold text-navy text-[17px] tracking-[-.01em]">At a glance</p>
    <dl class="glance mt-4 grid gap-4">${t.glance.map(([k, v]) => `<div class="flex items-baseline justify-between gap-4 border-b border-mist pb-3 last:border-0 last:pb-0"><dt>${k}</dt><dd class="text-right">${v}</dd></div>`).join('')}</dl>
  </div>`;
  const sections = [];
  sections.push(`<h2>Overview</h2>${t.about.map(p => `<p>${p}</p>`).join('')}`);
  if (t.alert) sections.push(`<p class="mt-6 rounded-[14px] bg-pink text-white font-bold px-5 py-4 max-w-[66ch]" role="note">${t.alert}</p>`);
  if (t.signs) sections.push(`<h2>${t.signs.title}</h2><ul class="ticks">${t.signs.items.map(i => `<li>${I.tick}<span>${i}</span></li>`).join('')}</ul>`);
  sections.push(`<h2>What happens at your appointment</h2><ol class="mt-4">${t.steps.map(([h, d], i) => `<li class="step"><span class="step-n">${i + 1}</span><div><h3 class="font-bold text-[19px]">${h}</h3><p class="!mt-1">${d}</p></div></li>`).join('')}</ol>`);
  if (t.after) sections.push(`<h2>Aftercare</h2><ul class="ticks">${t.after.map(i => `<li>${I.tick}<span>${i}</span></li>`).join('')}</ul>`);
  if (t.price) sections.push(`<h2>Cost</h2><p>${t.price}</p><p><a class="font-bold text-navy underline decoration-pink underline-offset-4 hover:text-pink focusable rounded" href="/fees-finance/">See all our fees</a></p>`);

  const related = t.related.map(s => bySlug[s]).filter(Boolean);
  const body = `${subhero({ trail: [['/', 'Home'], ['/services/', 'Treatments'], ['', t.name]], chip: `${g.name}${t.group === 'emergency' ? ', available 24/7' : ''}`, title: t.name, lead: t.lead, side })}
<section class="section">
  <div class="wrap grid lg:grid-cols-[1fr_340px] gap-12 lg:gap-20 items-start">
    <article class="prose card p-7 sm:p-12">${sections.join('\n')}</article>
    <aside class="aside-sticky grid gap-5">
      ${liveCard()}
      <div class="card p-6">
        <p class="font-head font-bold text-navy text-[17px] tracking-[-.01em]">Related treatments</p>
        <div class="mt-2">${related.map(r => `<a class="tlink last:border-0" href="/services/${r.slug}/">${r.name}${I.arrow}</a>`).join('')}</div>
      </div>
    </aside>
  </div>
</section>
${faqBlock(t.faqs)}
${ctaBand()}`;
  out(`services/${t.slug}/index.html`, page({
    title: `${t.name} | Emergency Dentist London, Open 24/7`,
    desc: t.lead.slice(0, 155), canonical: `/services/${t.slug}/`, active: 'treatments', body,
  }));
}

/* ---------- treatments hub ---------- */
out('services/index.html', page({
  title: 'Treatments | Emergency Dentist London, Open 24/7',
  desc: 'Emergency, cosmetic and general dental treatments at our Baker Street and Liverpool Street clinics, open 24 hours a day.',
  canonical: '/services/', active: 'treatments',
  body: `${subhero({ trail: [['/', 'Home'], ['', 'Treatments']], title: 'Treatments', lead: 'Emergency care around the clock, plus cosmetic and general dentistry from specialists in oral surgery, root canal treatment and orthodontics.' })}
<section class="section pt-12">
  <div class="wrap">
    <label class="search max-w-[520px]" for="tfilter">${I.search}<input id="tfilter" type="search" placeholder="Search treatments, for example ‘wisdom’ or ‘crown’" autocomplete="off"></label>
    <p id="tnone" class="mt-6 text-[17px]" hidden>No treatments match that. <a class="font-bold text-navy underline decoration-pink underline-offset-4" href="${TEL}">Call ${PHONE}</a> and we’ll help.</p>
    ${groups.map(g => `<div class="tgroup mt-14">
      <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-mist pb-4">
        <h2 class="font-extrabold text-[28px] sm:text-[34px]">${g.name}</h2>
        <p class="text-[16px]">${g.blurb}</p>
      </div>
      <div class="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        ${treatments.filter(t => t.group === g.id).map(t => `<a class="card tcard p-6 flex flex-col group" href="/services/${t.slug}/" data-q="${(t.name + ' ' + t.short + ' ' + t.slug).toLowerCase()}">
          <span class="flex items-center justify-between gap-3"><span class="font-head font-bold text-navy text-[20px] tracking-[-.02em]">${t.name}</span><span class="arr text-pink">${I.arrow}</span></span>
          <span class="mt-2 text-[16px] leading-relaxed">${t.short}</span>
        </a>`).join('')}
      </div>
    </div>`).join('')}
  </div>
</section>
${ctaBand('Not sure which treatment you need?', 'Describe the problem on the phone and the on-call dentist will advise you, any time of day.')}`,
  scripts: `<script>
const f=document.getElementById('tfilter'),none=document.getElementById('tnone');
f.addEventListener('input',()=>{const q=f.value.trim().toLowerCase();let any=0;
document.querySelectorAll('.tgroup').forEach(g=>{let n=0;g.querySelectorAll('.tcard').forEach(c=>{const on=!q||c.dataset.q.includes(q);c.hidden=!on;n+=on});g.hidden=!n;any+=n});none.hidden=!!any;});
</script>`,
}));

/* ---------- fees ---------- */
out('fees-finance/index.html', page({
  title: 'Fees and Finance | Emergency Dentist London',
  desc: 'Emergency consultations from £45. Clear dental fees, agreed before treatment. Private dental insurance accepted and finance available.',
  canonical: '/fees-finance/', active: 'fees',
  body: `${subhero({ trail: [['/', 'Home'], ['', 'Fees and finance']], title: 'Fees and finance', lead: 'Your dentist explains your options and confirms the cost before any treatment starts. Prices are the same day or night.' })}
<section class="section pt-12">
  <div class="wrap grid lg:grid-cols-[1fr_380px] gap-12 lg:gap-20 items-start">
    <div class="grid md:grid-cols-2 gap-5">
      ${fees.map(g => `<div class="card p-7 ${g.rows.length > 3 ? 'md:col-span-2' : ''}">
        <h2 class="font-bold text-[22px]">${g.group}</h2>
        <table class="ptable mt-2"><tbody>${g.rows.map(([n, p, s]) => `<tr><th scope="row">${n}${s ? `<small>${s}</small>` : ''}</th><td>${p}</td></tr>`).join('')}</tbody></table>
        ${g.note ? `<p class="mt-4 text-[15px]">${g.note}</p>` : ''}
      </div>`).join('')}
      <p class="md:col-span-2 text-[16px]">Treatment not listed? Call us and we’ll give you a guide price. Your treating dentist always confirms the cost before starting.</p>
    </div>
    <aside class="aside-sticky grid gap-5">
      <div class="card-float p-7">
        <h2 class="font-bold text-[22px]">Spread the cost</h2>
        <p class="mt-2 text-[16px]">Finance is available through our partner Chrysalis Finance, subject to status.</p>
        <a href="${FINANCE}" ${ext} class="btn btn-navy mt-5">Check finance options</a>
      </div>
      <div class="card p-7">
        <h2 class="font-bold text-[22px]">Dental insurance</h2>
        <p class="mt-2 text-[16px]">We accept patients from all major private dental insurers, including Bupa, AXA, Cigna and Dencover. We give you the paperwork to claim after treatment.</p>
      </div>
      <div class="card p-7 border-l-4" style="border-left-color:var(--pink)">
        <h2 class="font-bold text-[22px]">NHS treatment</h2>
        <p class="mt-2 text-[16px]">We don’t offer NHS treatment. All our care is private and charged per item. For an NHS emergency dentist, call NHS 111.</p>
      </div>
    </aside>
  </div>
</section>
${ctaBand()}`,
}));

/* ---------- about ---------- */
const initials = n => n.replace(/^(Dr|Prof\.|Mrs)\s+/, '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('');
out('about-us/index.html', page({
  title: 'About Us and Our Team | Emergency Dentist London',
  desc: 'London’s first emergency dentistry, open since 1972. Meet our specialist oral surgeons, endodontists, prosthodontists and dentists.',
  canonical: '/about-us/', active: 'about',
  body: `${subhero({ trail: [['/', 'Home'], ['', 'About us']], title: 'London’s first emergency dentistry', lead: 'We’ve treated dental emergencies in London since 1972, and we’re still open every hour of every day, including Christmas.' })}
<section class="border-y border-mist bg-paper">
  <div class="wrap grid grid-cols-2 lg:grid-cols-4">
    ${[['Since 1972', 'treating emergencies in London'], ['300+ years', 'combined clinical experience'], ['4 years', 'BDA Good Practice award winners'], ['1,350+', 'five-star reviews']].map(([a, b], i) => `<div class="py-8 ${i % 2 ? 'px-4' : 'pr-4'} ${i < 3 ? 'lg:border-r' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''} border-mist lg:px-4"><p class="font-head font-extrabold text-navy text-[32px] tracking-[-.03em]">${a}</p><p class="text-[15px]">${b}</p></div>`).join('')}
  </div>
</section>
<section class="section">
  <div class="wrap grid lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-20">
    <h2 class="font-extrabold text-[32px] sm:text-[40px]">A true 24 hour dental service</h2>
    <div class="prose">
      <p class="!mt-0 text-[18px]">Our team includes a specialist oral surgeon, specialist endodontists, a specialist prosthodontist, an orthodontist, implant dentists and general dentists. Most of our clinicians have more than 20 years’ experience.</p>
      <p>Each clinic has two wall-mounted endodontic microscopes, a cone beam CT scanner and digital panoramic X-ray, so we can diagnose and treat most problems in a single visit. Nervous patients are welcome, and sedation is available during normal surgery hours.</p>
    </div>
  </div>
</section>
<section class="section pt-0">
  <div class="wrap">
    <h2 class="font-extrabold text-[32px] sm:text-[40px]">Our specialists</h2>
    <div class="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      ${team.filter(m => m.bio).map((m, i) => `<article class="card p-7 flex flex-col">
        <div class="flex items-center gap-4"><span class="avatar ${['', 'pink', 'lav'][i % 3]} shrink-0" aria-hidden="true">${initials(m.name)}</span>
        <div><h3 class="font-bold text-[19px]">${m.name}</h3>${m.role ? `<p class="text-pink font-bold text-[15px] leading-snug mt-1">${m.role}</p>` : ''}</div></div>
        <p class="mt-4 text-[16px] flex-1">${m.bio}</p><p class="mt-4 pt-4 border-t border-mist text-[14px]">${m.quals}<br>GDC ${m.gdc}</p>
      </article>`).join('')}
    </div>
    <h2 class="mt-20 font-extrabold text-[28px] sm:text-[32px]">Dentists and team</h2>
    <ul class="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
      ${team.filter(m => !m.bio).map((m, i) => `<li class="flex items-center gap-4 py-4 border-b border-mist">
        <span class="avatar !w-12 !h-12 !text-[17px] ${['lav', '', 'pink'][i % 3]} shrink-0" aria-hidden="true">${initials(m.name)}</span>
        <div><p class="font-head font-bold text-navy text-[18px] tracking-[-.01em]">${m.name}</p>${m.role ? `<p class="text-[15px]">${m.role}</p>` : ''}</div>
      </li>`).join('')}
    </ul>
  </div>
</section>
<section class="section bg-shell">
  <div class="wrap grid md:grid-cols-2 gap-5">
    <a class="card p-8 flex flex-col" href="/green-dentistry/"><h2 class="font-bold text-[24px]">Green dentistry</h2><p class="mt-2 flex-1">Paperless clinics, digital X-rays and impressions, water purification and reduced deliveries, to cut our environmental impact.</p><span class="mt-5 inline-flex items-center gap-2 font-bold text-pink">How we do it ${I.arrow}</span></a>
    <a class="card p-8 flex flex-col" href="/languages/"><h2 class="font-bold text-[24px]">We speak your language</h2><p class="mt-2 flex-1">Our team speaks ${languages.length} languages between them. Ask for a team member who speaks yours.</p><span class="mt-5 inline-flex items-center gap-2 font-bold text-pink">See languages ${I.arrow}</span></a>
  </div>
</section>
${ctaBand('Come and see us, any time', 'Two clinics in central London, open 24 hours a day, 365 days a year.')}`,
}));

/* ---------- contact ---------- */
const formScript = `<script src="/assets/forms.js"></script>`;
out('contact-us/index.html', page({
  title: 'Contact Us and Clinic Locations | Emergency Dentist London',
  desc: 'Emergency dentists at Baker Street (W1U 6FY) and Liverpool Street (E1 7LP), open 24 hours a day. Call 020 7486 1047.',
  canonical: '/contact-us/', active: 'contact',
  body: `${subhero({ trail: [['/', 'Home'], ['', 'Contact']], title: 'Two clinics, open 24/7', lead: 'Walk in to either clinic at any time, or call first and we’ll tell you which is quicker to reach and how soon we can see you.' })}
<section class="section pt-12">
  <div class="wrap grid md:grid-cols-2 gap-6">
    ${clinics.map(c => `<article class="card overflow-hidden">
      <div class="relative h-[280px] bg-mist"><iframe class="map absolute inset-0 w-full h-full" title="Map of ${c.name} clinic" loading="lazy" data-src="${c.map.replace(/&/g, '&amp;')}"></iframe></div>
      <div class="p-7">
        <div class="flex items-start justify-between gap-4"><h2 class="font-bold text-[26px]">${c.name}</h2><span class="chip shrink-0"><span class="dot"></span>Open 24/7</span></div>
        <p class="text-[15px] mt-1">${c.trading}</p>
        <address class="not-italic mt-3">${c.street}<br>${c.city}</address>
        <p class="mt-2 text-[15px]">Nearest station: ${c.tube.replace(/&/g, '&amp;')}</p>
        <div class="mt-6 flex flex-wrap gap-3"><a class="btn btn-navy" href="${c.dir.replace(/&/g, '&amp;')}" ${ext}>Get directions</a><a class="btn btn-line" href="${TEL}">Call ${PHONE}</a></div>
      </div>
    </article>`).join('')}
  </div>
</section>
<section class="section pt-0">
  <div class="wrap grid lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-20 items-start">
    <div>
      <h2 class="font-extrabold text-[32px] sm:text-[40px]">Send us a message</h2>
      <p class="mt-4 text-[18px] max-w-[40ch]">For questions that aren’t urgent. We’ll reply by email or phone.</p>
      <p class="mt-6 rounded-[14px] bg-shell px-5 py-4 text-[16px] max-w-[44ch]"><strong class="text-navy">In pain or need to be seen today?</strong> Don’t use this form. Call <a class="font-bold text-pink" href="${TEL}">${PHONE}</a>.</p>
      <p class="mt-6 text-[16px]">Help in another language: ${languages.join(', ')}.</p>
    </div>
    <form class="card-float p-7 sm:p-10 grid gap-5" name="contact" method="POST" data-form>
      <input type="hidden" name="form-name" value="contact">
      <p hidden><label>Leave this empty <input name="bot-field"></label></p>
      <div class="grid sm:grid-cols-2 gap-5">
        <div class="field"><label for="c-name">Your name</label><input class="input" id="c-name" name="name" autocomplete="name" required></div>
        <div class="field"><label for="c-phone">Phone <span class="hint">(optional)</span></label><input class="input" id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
      </div>
      <div class="field"><label for="c-email">Email</label><input class="input" id="c-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="c-msg">How can we help?</label><textarea class="input" id="c-msg" name="message" required></textarea></div>
      <div class="flex flex-wrap items-center gap-4"><button class="btn btn-pink" type="submit">Send message</button><p class="text-[14px]">See our <a class="underline" href="/privacy-policy/">privacy policy</a>.</p></div>
      <div class="form-msg" role="status" hidden></div>
    </form>
  </div>
</section>`,
  scripts: formScript,
}));

/* ---------- referral ---------- */
out('referral-form/index.html', page({
  title: 'Dentist Referral Form | Emergency Dentist London',
  desc: 'Dentists can refer patients to our specialist oral surgeons, endodontists and prosthodontists in Baker Street and Liverpool Street.',
  canonical: '/referral-form/', active: '',
  body: `${subhero({ trail: [['/', 'Home'], ['', 'Referrals']], title: 'Refer a patient', lead: 'Dentists can refer patients to our specialist oral surgeons, endodontists and prosthodontists. We’ll contact the patient to arrange an appointment and keep you updated.' })}
<section class="section pt-12">
  <div class="wrap max-w-[880px]">
    <form class="card-float p-7 sm:p-10 grid gap-8" name="referral" method="POST" data-form>
      <input type="hidden" name="form-name" value="referral">
      <p hidden><label>Leave this empty <input name="bot-field"></label></p>
      <fieldset class="grid gap-5"><legend class="font-head font-bold text-navy text-[22px] tracking-[-.02em] mb-4">Patient details</legend>
        <div class="grid sm:grid-cols-2 gap-5">
          <div class="field"><label for="p-name">Patient name</label><input class="input" id="p-name" name="patient_name" required></div>
          <div class="field"><label for="p-phone">Patient phone</label><input class="input" id="p-phone" name="patient_phone" type="tel" required></div>
        </div>
        <div class="field"><label for="p-email">Patient email</label><input class="input" id="p-email" name="patient_email" type="email"></div>
        <div class="field"><label for="p-addr">Patient address</label><textarea class="input !min-h-[90px]" id="p-addr" name="patient_address"></textarea></div>
      </fieldset>
      <fieldset class="grid gap-5 border-t border-mist pt-8"><legend class="font-head font-bold text-navy text-[22px] tracking-[-.02em] mb-4 float-left w-full">Referring dentist</legend>
        <div class="grid sm:grid-cols-2 gap-5">
          <div class="field"><label for="d-name">Dentist name</label><input class="input" id="d-name" name="dentist_name" required></div>
          <div class="field"><label for="d-phone">Dentist phone</label><input class="input" id="d-phone" name="dentist_phone" type="tel" required></div>
        </div>
        <div class="field"><label for="d-email">Dentist email</label><input class="input" id="d-email" name="dentist_email" type="email" required></div>
        <div class="field"><label for="d-addr">Practice address</label><textarea class="input !min-h-[90px]" id="d-addr" name="dentist_address"></textarea></div>
      </fieldset>
      <fieldset class="grid gap-5 border-t border-mist pt-8"><legend class="font-head font-bold text-navy text-[22px] tracking-[-.02em] mb-4 float-left w-full">Case details</legend>
        <div class="field"><label for="r-case">Case details and comments</label><textarea class="input" id="r-case" name="case_details" required></textarea></div>
      </fieldset>
      <div class="flex flex-wrap items-center gap-4"><button class="btn btn-pink" type="submit">Send referral</button><p class="text-[14px]">Urgent case? Call <a class="font-bold text-pink" href="${TEL}">${PHONE}</a>.</p></div>
      <div class="form-msg" role="status" hidden></div>
    </form>
  </div>
</section>`,
  scripts: formScript,
}));

/* ---------- reviews ---------- */
out('testimonials/index.html', page({
  title: 'Patient Reviews | Emergency Dentist London',
  desc: 'Over 1,350 five-star reviews from patients at our 24 hour emergency dental clinics in London.',
  canonical: '/testimonials/', active: 'reviews',
  body: `${subhero({ trail: [['/', 'Home'], ['', 'Reviews']], title: 'What our patients say', lead: 'Over 1,350 five-star reviews on Google. Here are some of them.', side: `<div class="card-float p-8 text-center"><p class="font-head font-extrabold text-navy text-[64px] tracking-[-.04em] leading-none">5.0</p><div class="flex justify-center mt-3">${stars(5)}</div><p class="mt-3 text-[16px]"><strong class="text-navy">1,350+ reviews</strong> on Google</p></div>` })}
<section class="section pt-12">
  <div class="wrap columns-1 md:columns-2 lg:columns-3 gap-5">
    ${reviews.map(([n, q, d, tag]) => `<figure class="card p-7 mb-5 break-inside-avoid">
      <div class="flex items-center justify-between gap-3">${stars(5)}<span class="text-[13px] font-bold text-pink bg-shell rounded-[66px] px-3 py-1">${tag}</span></div>
      <blockquote class="mt-4 font-head font-semibold text-navy text-[19px] leading-[1.45] tracking-[-.01em]">“${q}”</blockquote>
      <figcaption class="mt-4 text-[15px]"><strong class="text-navy">${n}</strong>${d ? `, treated by ${d}` : ''}</figcaption>
    </figure>`).join('')}
  </div>
</section>
${ctaBand('Join 1,350+ happy patients', 'Emergency appointments at both clinics, 24 hours a day.')}`,
}));

/* ---------- simple content pages ---------- */
const simple = ({ slug, title, h1, lead, desc, html }) => out(`${slug}/index.html`, page({
  title, desc, canonical: `/${slug}/`, active: '',
  body: `${subhero({ trail: [['/', 'Home'], ['', h1]], title: h1, lead })}
<section class="section pt-12"><div class="wrap"><article class="prose card p-7 sm:p-12 max-w-[860px]">${html}</article></div></section>`,
}));

simple({ slug: 'green-dentistry', title: 'Green Dentistry | Emergency Dentist London', h1: 'Green dentistry', desc: 'How our London clinics reduce waste, energy, water use and transport.',
  lead: 'We use modern technology to reduce waste, electricity, water and transport, and to cut our carbon emissions.',
  html: `<h2>What we do</h2><ul class="ticks">${[
    'Members of the Camden Climate Change Alliance.',
    'Paperless clinics, with digital records, online booking and digital communications.',
    'Digital X-rays, which avoid hundreds of litres of chemical fixer and thousands of lead foils per clinic.',
    'Digital impressions, so fewer physical moulds travel to and from laboratories.',
    'Bulk ordering with combined deliveries, to reduce traffic and air pollution in London.',
    'Reverse osmosis water purification instead of electric distillers.',
    'Low-energy lighting and dental equipment.',
    'Mercury separators in every clinic, and no new amalgam fillings.',
    'Recyclable non-clinical supplies. Clinical waste is handled to regulation.',
    'Medical-grade air purification in our surgeries.',
  ].map(i => `<li>${I.tick}<span>${i}</span></li>`).join('')}</ul>
  <p class="!mt-8"><a class="font-bold text-navy underline decoration-pink underline-offset-4 hover:text-pink" href="/services/mercury-free-dentistry/">Read about mercury-free dentistry</a></p>` });

simple({ slug: 'languages', title: 'Languages We Speak | Emergency Dentist London', h1: 'We speak your language', desc: 'Our dentists and staff speak 17 languages. Ask for a team member who speaks yours.',
  lead: 'Being in pain is hard enough without a language barrier. Ask for a team member who speaks your language when you call.',
  html: `<h2>Languages spoken by our team</h2><ul class="mt-6 flex flex-wrap gap-3">${languages.map(l => `<li class="px-5 py-2.5 rounded-[66px] border border-mist bg-paper font-head font-bold text-navy tracking-[-.01em]">${l}</li>`).join('')}</ul>
  <p class="!mt-8">Availability of each language varies by shift. Call <a class="font-bold text-pink" href="${TEL}">${PHONE}</a> and we’ll do our best to match you with a speaker.</p>` });

simple({ slug: 'privacy-policy', title: 'Privacy Policy | Emergency Dentist London', h1: 'Privacy policy', desc: 'How we collect, use and protect your personal and health information.',
  lead: 'How we collect, use and protect your personal and health information.',
  html: `<h2>Who we are</h2><p>We are Baker Street Dental at 102 Baker Street, London W1U 6FY, and The Whiter Smile at 9 Artillery Lane, London E1 7LP. Dr Samir Boulis is responsible for keeping your information secure.</p>
  <h2>Information we hold</h2><p>To give you safe dental care we hold:</p><ul class="ticks">${[
    'Contact details: your name, date of birth, address, phone and email, used for appointments, reminders and recalls.',
    'Dental records: clinical notes, X-rays, photographs, scans, medical history, consent forms and correspondence.',
    'Financial information: fees charged, payments made and some payment details, held to meet our contract with you and legal requirements.',
  ].map(i => `<li>${I.tick}<span>${i}</span></li>`).join('')}</ul>
  <h2>How we use it</h2><p>We use your information to provide and manage your care, contact you about appointments, and meet our legal obligations. We may ask you to complete patient surveys. Tell us how you prefer to be contacted: phone, email or letter.</p>
  <h2>CCTV</h2><p>We use CCTV for the safety of patients and staff. A copy of our CCTV policy is available on request.</p>
  <h2>Who we share it with</h2><p>Where needed for your care we may share information with your doctor, hospitals and community services, specialists, dental laboratories and private dental schemes. We may also share it with debt collection agencies, or with HMRC or the police where the law requires.</p>
  <h2>Keeping it safe</h2><p>Your information is stored on a secure practice system with an audit trail, and with a cloud provider under a data processing agreement.</p>
  <h2>Your rights</h2><p>You can ask to see your information, correct it, restrict or object to how it’s used, move it to another provider, and withdraw consent. You can ask for it to be deleted, although we must keep clinical records for a set period. Copies are usually free.</p>
  <h2>Contact and complaints</h2><p>To make a request, ask at reception, write to either clinic, or call ${PHONE}. If you’re not happy with how we handle your information, you can complain to the Information Commissioner’s Office, Wycliffe House, Water Lane, Wilmslow, Cheshire SK9 5AF, phone 0303 123 1113.</p>` });

simple({ slug: 'cookie-policy', title: 'Cookie Policy | Emergency Dentist London', h1: 'Cookie policy', desc: 'How this website uses cookies and usage data.',
  lead: 'How this website uses cookies and similar technologies.',
  html: `<h2>Cookies</h2><p>Cookies are small files a website stores on your device. This website doesn’t use advertising or tracking cookies, and it works fully without any cookies.</p>
  <h2>Clinic maps (optional)</h2><p>Our clinic maps come from OpenStreetMap, which may set its own cookies when a map loads. We only load the maps if you choose <strong>Accept</strong> in our cookie notice, or press <strong>Show map</strong> on a map. If you choose <strong>Reject</strong>, you can still get directions using the link under each clinic.</p>
  <h2>Remembering your choice</h2><p>We remember whether you accepted or rejected the maps in your browser’s local storage, so we don’t ask again on every page. This is needed for the cookie notice to work, and it never leaves your device.</p>
  <h2>Changing your choice</h2><p>Select <button type="button" class="font-bold text-navy underline decoration-pink underline-offset-4 hover:text-pink focusable rounded" data-cookie-settings>Cookie settings</button> at any time (it’s also at the bottom of every page). You can also delete cookies and site data in your browser settings.</p>
  <h2>Usage data</h2><p>Like any website, our hosting provider may log basic technical information such as your IP address and browser type to keep the site secure and working.</p>
  <h2>Questions</h2><p>See our <a class="font-bold text-navy underline decoration-pink underline-offset-4" href="/privacy-policy/">privacy policy</a>, or call ${PHONE}.</p>` });

/* ---------- 404 ---------- */
out('404.html', page({
  title: 'Page not found | Emergency Dentist London', desc: 'This page could not be found.', active: '',
  body: `<section class="subhero"><div class="wrap py-24 max-w-[760px]">
    <p class="chip">Page not found</p>
    <h1 class="mt-5 font-extrabold text-[42px] sm:text-[56px]">We couldn’t find that page</h1>
    <p class="mt-5 text-[19px]">It may have moved. If you have a dental emergency, call us now. Otherwise, try one of these.</p>
    <div class="mt-8 flex flex-wrap gap-3">${btnCall('btn-lg')}<a class="btn btn-line btn-lg" href="/">Go to the homepage</a><a class="btn btn-line btn-lg" href="/services/">See treatments</a></div>
  </div></section>`,
}));

/* ---------- refresh shared chrome inside index.html ---------- */
let home = readFileSync(path.join(root, 'index.html'), 'utf8');
const swap = (name, html) => {
  const re = new RegExp(`(<!-- @${name} -->)[\\s\\S]*?(<!-- /@${name} -->)`);
  if (!re.test(home)) throw new Error(`index.html is missing <!-- @${name} --> markers`);
  home = home.replace(re, `$1\n${html}\n$2`);
};
swap('head', head({ title: 'Emergency Dentist London, Open 24/7 | 24 Hour Emergency Dentist', desc: 'London’s first emergency dentistry, open since 1972. Two clinics at Baker Street and Liverpool Street, open 24 hours a day, every day. Emergency consultations from £45.', canonical: '/' }));
swap('header', header('home'));
swap('footer', footer());
writeFileSync(path.join(root, 'index.html'), home);
writeFileSync(path.join(dist, 'index.html'), home);

/* ---------- static files, sitemap, robots ---------- */
cpSync(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });
mkdirSync(path.join(dist, 'brand_assets'), { recursive: true });
cpSync(path.join(root, 'brand_assets/EmergencyDentist-Logo.png'), path.join(dist, 'brand_assets/EmergencyDentist-Logo.png'));
const urls = ['/', '/services/', ...treatments.map(t => `/services/${t.slug}/`), '/fees-finance/', '/about-us/', '/contact-us/', '/testimonials/', '/referral-form/', '/languages/', '/green-dentistry/', '/privacy-policy/', '/cookie-policy/'];
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`);
// _redirects: Cloudflare reads this and sends old-site addresses to the right new page (301 = permanent, keeps search ranking)
const oldUrls = readFileSync(path.join(root, 'content/old-urls.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const redirectLines = [];
for (const u of oldUrls) {
  const to = redirectTarget(u);
  if (existsInDist(u)) continue; // never redirect a page the new site has
  redirectLines.push(`${u} ${to} 301`, `${u.replace(/\/$/, '')} ${to} 301`);
}
for (const [from, to] of redirectSections) redirectLines.push(`${from} ${to} 301`);
writeFileSync(path.join(dist, '_redirects'), `# Old-site addresses -> new pages. Generated by build.mjs from content/old-urls.txt and content/redirects.mjs\n${redirectLines.join('\n')}\n`);
function existsInDist(u) { try { readFileSync(path.join(dist, u, 'index.html')); return true; } catch { return false; } }

writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

console.log(`Built ${count} pages into dist/ (plus index.html, assets, sitemap.xml, robots.txt, ${redirectLines.length} redirects)`);
