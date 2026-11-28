// Redirects for old-site addresses that the new site doesn't have, so visitors and Google never hit a dead page.
// content/old-urls.txt lists them (taken from the old site's sitemap). build.mjs turns this into dist/_redirects.

// Specific pages first
export const exact = {
  '/services/dental-check-up-hygiene/': '/services/dental-hygiene-london/',
  '/services/dry-socket/': '/services/wisdom-teeth-and-dental-extractions/',
  '/services/tooth-extraction/': '/services/wisdom-teeth-and-dental-extractions/',
  '/services/endo-microscope/': '/services/endodontics-root-canal-treatments/',
  '/services/remote-dental-appointments/': '/services/invisalign-london/',
  '/team/': '/about-us/',
  '/blog/': '/services/',
  '/treatments/': '/services/',
  '/finance/': '/fees-finance/',
  '/offers/': '/fees-finance/',
  '/practice-tour/': '/contact-us/',
  '/booking-an-appointment-2-methods/': '/contact-us/',
  '/thank-you-contact-us/': '/contact-us/',
  '/thank-you-referral-form/': '/referral-form/',
  '/arabic-dentist/': '/languages/',
  '/dentista-italiano/': '/languages/',
  '/dentista-londres/': '/languages/',
  '/dentista-de-emergencia-londres/': '/languages/',
  '/what-if-cannot-get-nhs-dentist/': '/fees-finance/',
  '/affordable-dental-care/': '/fees-finance/',
  '/affordable-hollywood-smile/': '/services/composite-veneers/',
  '/dental-trauma-in-children/': '/services/lost-tooth/',
  '/why-do-my-temples-swell-when-i-chew/': '/services/tooth-pain/',
  '/four-new-years-resolutions-for-your-teeth/': '/services/dental-hygiene-london/',
  '/dont-forget-your-mouth-five-ways-to-happier-teeth-in-2017/': '/services/dental-hygiene-london/',
};

// Whole sections (wildcards)
export const sections = [
  ['/team/*', '/about-us/'],
  ['/testimonials/*', '/testimonials/'],
  ['/category/*', '/'],
];

// Blog posts: match words in the old address to the closest treatment page. First match wins.
export const keywords = [
  [/mercury/, '/services/mercury-free-dentistry/'],
  [/root-canal|endodontic/, '/services/endodontics-root-canal-treatments/'],
  [/denture/, '/services/broken-dentures-london/'],
  [/dry-socket|pericoronitis|wisdom|remove-teeth|extraction/, '/services/wisdom-teeth-and-dental-extractions/'],
  [/abscess|infection|swelling|swellings/, '/services/dental-abscess/'],
  [/lost-tooth|lost-a-tooth|lost-teeth|tooth-loss|missing-teeth|implant|beyond-repair/, '/services/lost-tooth/'],
  [/sedation/, '/services/dental-sedation-london/'],
  [/nervous|scared|afraid|fears|pain-free/, '/services/nervous-dental-patient/'],
  [/break|broken|crack|chipped|weakened/, '/services/broken-tooth/'],
  [/whitening|stains/, '/services/teeth-whitening-london/'],
  [/veneer/, '/services/composite-veneers/'],
  [/fillings|amalgam/, '/services/white-fillings-dentist-london/'],
  [/cerec|restorations/, '/services/dental-crowns-replaced-in-london/'],
  [/bad-breath/, '/services/fresh-breath-clinic-in-london/'],
  [/gum-disease|hygiene|cleaning|clean-mouth|tongue/, '/services/dental-hygiene-london/'],
  [/toothache|tooth-pain|dental-pain|painkillers|999|a-and-e|sensitivity|decay/, '/services/toothache/'],
  [/emergenc|24-hour|24hr|late-night|christmas|holiday|easter|night-out|summer|new-year|foods|food-swaps|tips|appointment/, '/services/24-hour-dentist/'],
];

// Anything else (mainly the "emergency dentist near <area>" pages) goes to the homepage.
export const fallback = '/';

export const target = url =>
  exact[url]
  ?? sections.find(([pat]) => url.startsWith(pat.slice(0, -1)))?.[1]
  ?? (url.startsWith('/emergency-dentist-near-') ? fallback : null) // area pages
  ?? keywords.find(([re]) => re.test(url))?.[1]
  ?? fallback;
