// Shared site content. Taken from the current 24hour-emergencydentist.co.uk pages.
export const PHONE = '020 7486 1047';
export const TEL = 'tel:02074861047';
export const BOOK = 'https://baker-street-dental.dentr.net/';
export const FINANCE = 'https://partner.chrysalisfinance.com/baker_street_dental';

export const clinics = [
  { name: 'Baker Street', trading: 'Baker Street Dental', street: '102 Baker St, Marylebone', city: 'London W1U 6FY',
    tube: 'Baker Street (Bakerloo, Circle, Hammersmith & City, Jubilee, Metropolitan)',
    map: 'https://www.openstreetmap.org/export/embed.html?bbox=-0.1625%2C51.5175%2C-0.1505%2C51.5235&layer=mapnik&marker=51.52045%2C-0.15655',
    dir: 'https://www.google.com/maps/dir/?api=1&destination=102+Baker+St,+London+W1U+6FY' },
  { name: 'Liverpool Street', trading: 'The Whiter Smile', street: '9 Artillery Ln, Spitalfields', city: 'London E1 7LP',
    tube: 'Liverpool Street (Central, Circle, Elizabeth, Hammersmith & City, Metropolitan)',
    map: 'https://www.openstreetmap.org/export/embed.html?bbox=-0.0840%2C51.5150%2C-0.0720%2C51.5210&layer=mapnik&marker=51.51795%2C-0.07795',
    dir: 'https://www.google.com/maps/dir/?api=1&destination=9+Artillery+Ln,+London+E1+7LP' },
];

export const fees = [
  { group: 'Consultations', rows: [
    ['Emergency consultation', '£45', 'Doesn’t include a full mouth check-up'],
    ['Full mouth check-up', '£150'],
    ['Implant consultation', '£65'],
    ['Orthodontic consultation', '£45'],
  ]},
  { group: 'X-rays', rows: [
    ['Small X-rays', '£35'],
    ['Panoramic X-ray', '£85'],
  ]},
  { group: 'Fillings', rows: [
    ['Fillings, transitional or permanent', '£295 to £695'],
  ]},
  { group: 'Extractions', rows: [
    ['Incisor, canine, premolar or molar (not wisdom)', '£250 to £595'],
    ['Simple wisdom tooth, upper', '£250'],
    ['Simple wisdom tooth, lower', '£350'],
    ['Complicated wisdom tooth, upper or lower', '£450 to £695'],
  ], note: 'Higher-risk surgical extractions, for example near nerves or needing bone removal, are priced after examination.' },
  { group: 'Hygiene', rows: [
    ['Scale and polish (30 minutes)', '£115'],
  ]},
  { group: 'Whitening (Enlighten)', rows: [
    ['Enlighten teeth whitening', '£650'],
  ]},
  { group: 'Cosmetic', rows: [
    ['Composite veneers', 'from £595', 'Per tooth'],
  ]},
];

export const team = [
  { name: 'Dr Samir P Boulis', role: 'Principal Dentist', quals: 'BDS Lond 1999', gdc: '77188',
    bio: 'Qualified from The Royal London Hospital. Extensive experience in emergency dentistry and treating nervous patients.' },
  { name: 'Prof. Francesco Mannocci', role: 'Specialist Endodontist', quals: 'MD, DDS (Pisa), PhD (King’s College London)', gdc: '82751',
    bio: 'Specialist in endodontics and restorative dentistry, and Professor of Endodontology at King’s College London since 2010.' },
  { name: 'Dr Antoaneta Mandajieva Day', role: 'Specialist Oral Surgeon and Specialist Prosthodontist', quals: 'MClinDent Lond 2002, FFD RCS Irel 1994', gdc: '67956',
    bio: 'On the GDC specialist list for oral surgery. Special interests in wisdom teeth, apicectomies and full mouth reconstruction. Trained in IV sedation.' },
  { name: 'Dr Rena Millet', role: 'Specialist in Prosthodontics', quals: 'MSc Lond 1991, BDS Lond 1984', gdc: '59713',
    bio: 'Over 30 years’ experience, including orthodontics and Invisalign.' },
  { name: 'Dr Kishanie Little', role: 'Invisalign Full Provider', quals: 'BDS London 1995', gdc: '71158',
    bio: 'Invisalign provider since 2008, with postgraduate training in advanced restorative dentistry at the Eastman Dental Institute.' },
  { name: 'Dr Godwin Afeeva', role: 'General Dentist' },
  { name: 'Dr Ana Rosa Bosco Izidoro', role: 'General Dentist' },
  { name: 'Dr Juliana Brito', role: 'General Dentist' },
  { name: 'Dr Marcelo Prebianchi', role: '' },
  { name: 'Deborah Wolfinden', role: 'Dental Hygienist' },
  { name: 'Carolina Georgia Pereira Smith', role: 'Practice Manager' },
];

export const languages = ['English', 'Albanian', 'Arabic', 'Bulgarian', 'Filipino', 'French', 'German', 'Greek', 'Hebrew', 'Italian', 'Lithuanian', 'Mandarin', 'Nepalese', 'Polish', 'Portuguese', 'Russian', 'Spanish'];

export const reviews = [
  ['Raewyn H.', 'Called in agony in the afternoon and had the abscessed tooth out that same evening.', 'Dr Habib', 'Emergency'],
  ['Patrick M.', 'Two dentists couldn’t find the cause. On Christmas Eve they did, and the root canal worked.', 'Dr Habib', 'Root canal'],
  ['Alicja M.', 'Broke my tooth in the morning, was seen by noon and it was fixed quickly.', 'Dr Abel', 'Broken tooth'],
  ['Sebastian B.', 'Fixed a broken cosmetic filling on a bank holiday. Seen quickly and really pleased with the result.', 'Dr Abel', 'Bank holiday'],
  ['Maciej W.', 'Emergency extraction and I honestly didn’t feel a thing.', '', 'Extraction'],
  ['Daniel C.', 'Four hours from calling to being seen by an oral surgeon.', '', 'Wisdom tooth'],
  ['Edelmira M.', 'Emergency wisdom tooth extraction on a Saturday evening. So reassuring.', 'Dr Antoaneta Day', 'Wisdom tooth'],
  ['Charlene Q.', 'I was a very nervous patient and the extraction was so much easier than I feared.', 'Dr Godwin', 'Nervous patient'],
  ['Jane', 'Calm, gentle treatment after an accident. My new front crowns look completely natural.', 'Dr Samar', 'Crowns'],
  ['Richard P.', 'After several misdiagnoses, they found the real cause of my nerve pain and ended it.', 'Dr Habib', 'Tooth pain'],
  ['Dan M.', 'My daughter’s repair, an abscess, a root canal and a crown, all with very little discomfort.', 'Prof. Francesco, Dr Boulis', 'Family'],
  ['Mohammed B.', 'A bit pricey but worth every penny.', 'Dr Godwin', 'Emergency'],
  ['Adrian H.', 'Clear costs from the first email, honest advice on materials and a great result.', 'Dr Boulis', 'Cosmetic'],
  ['Aisha N.', 'Composite veneers closed my gaps. Better than I expected.', 'Dr Samar', 'Veneers'],
  ['Karen S.', 'My veneers look natural, and I’m glad the shade isn’t too white.', 'Dr Boulis', 'Veneers'],
  ['Nga P.', 'After a year of Invisalign, my gaps are closed.', 'Dr Giuliana Pecorella', 'Invisalign'],
  ['Phil', 'Invisalign sorted my overcrowding. Even teeth after a year.', 'Dr Giuliana Pecorella', 'Invisalign'],
  ['Kathleen F.', 'Orthodontic treatment changed my smile, and appointments fitted around my life.', 'Dr Giuliana', 'Orthodontics'],
  ['Rory B.', 'Efficient and welcoming. My new teeth have changed my confidence.', 'Dr Boulis', 'Restorative'],
  ['Eman R.', 'They helped me get over my fear of dentists, and have looked after my family for ten years.', '', 'Nervous patient'],
];

export const areas = ['Acton','Barnes','Bayswater','Belgravia','Bloomsbury','Brompton','Camden','Chiswick','City of London','Cricklewood','Earls Court','East London','Edgware Road','Euston','Finsbury','Hammersmith','Hampstead','Hanwell','Harley Street','Heathrow Airport','Holborn','Holland Park','Kensington',"King's Cross",'Knightsbridge','Ladbroke Grove','Liverpool Street','Marble Arch','Marylebone','Mayfair','Monument','Moorgate','North London','Notting Hill','Oxford Street','Paddington','Park Lane','Parsons Green','Reading',"Regent's Park",'Richmond',"Shepherd's Bush",'South Kensington','South London','Southall','Southwark',"St John's Wood",'Swiss Cottage','Victoria','Warwick Avenue','West Ealing','West London','Westminster','Wimpole Street','Windsor'];
