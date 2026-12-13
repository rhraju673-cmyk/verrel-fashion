/* Maison Verrel — shared data. Exposes window.MV. */
(function () {
  'use strict';
  const MV = (window.MV = window.MV || {});

  /* ---------- garment sheets (preloaded the moment this script runs) ---------- */
  const SRC = {
    side: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115504_3ab92758-5854-4a1c-85db-ff8efd929e86.png',
    front: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115743_54dc8c72-0be0-4858-bd0c-10ecb399c16c.png',
    back: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115613_7d45aea6-1bea-41ff-b878-72d7c8bcb9da.png'
  };
  const proxy = (u) => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(u) + '&w=1360&q=85';
  MV.SHEET = {};
  MV.sheetReady = {};
  Object.keys(SRC).forEach((v) => {
    const url = proxy(SRC[v]);
    const img = new Image();
    img.decoding = 'async';
    MV.SHEET[v] = url;
    MV.sheetReady[v] = new Promise((res) => {
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(res);
      img.onerror = res; // never block the page on a failed sheet
    });
    img.src = url;
    MV.sheetReady[v].img = img;
  });

  /* crop table: [y, h, hookX] in sheet px, per view and garment */
  MV.CROP = {
    side:  [[44,619,185],[45,860,514],[45,876,834],[45,606,1169],[1024,937,177],[1024,936,511],[1024,907,825],[1024,962,1166]],
    front: [[79,552,175],[76,900,511],[76,913,848],[80,550,1179],[1024,936,177],[1024,940,513],[1024,894,851],[1024,938,1185]],
    back:  [[76,515,176],[60,890,508],[60,901,845],[76,520,1180],[1026,931,175],[1026,929,508],[1024,901,845],[1024,934,1184]]
  };
  MV.GARMENT_NAMES = ['Noir Tailored Blazer','Ivory Belted Trench','Oxblood Silk Slip','Taupe Wool Blazer',
    'Champagne Bias Slip','Pearl Silk Slip','Taupe Belted Trench','Oxblood Satin Gown'];
  MV.GARMENT_INFO = [
    { desc: 'A single-breasted blazer with a softly roped shoulder and a nipped waist, cut close to hang straight from the hanger.', mat: '100% virgin wool, Biella. Half-lined in cupro. Dry clean only.' },
    { desc: 'A long trench in ivory gabardine with storm flap, raglan sleeves and a self belt that ties low.', mat: 'Cotton gabardine, water-repellent finish. Horn buttons. Dry clean only.' },
    { desc: 'An ankle-length slip in deep oxblood, cut on the bias with fine adjustable straps and a cowl back.', mat: '100% silk charmeuse, Como. Hand wash cold or dry clean.' },
    { desc: 'A relaxed single-breasted blazer in taupe flannel with patch pockets and a soft, unstructured front.', mat: 'Wool-cashmere flannel. Lined in silk twill. Dry clean only.' },
    { desc: 'A champagne bias-cut slip that pools at the ankle, finished with French seams throughout.', mat: '100% silk satin, Como. Hand wash cold or dry clean.' },
    { desc: 'A pearl-ivory slip with a scooped neckline and hand-rolled hem; the quiet one in the collection.', mat: '100% silk charmeuse. Hand wash cold or dry clean.' },
    { desc: 'A double-breasted trench in taupe twill with a deep back vent and a belt you will actually use.', mat: 'Cotton twill, water-repellent finish. Dry clean only.' },
    { desc: 'A floor-length satin gown with a fuller skirt and crossed straps at the back. Made for one long evening.', mat: 'Silk-blend duchess satin. Dry clean only.' }
  ];
  /* the twenty pieces on the rail, by garment index k */
  MV.RAIL_ORDER = [0, 1, 2, 3, 4, 0, 5, 6, 7, 0, 4, 1, 2, 3, 5, 6, 7, 1, 4, 3];
  MV.RAIL_PRICE = 690;

  /* ---------- photography (Unsplash, verified to load) ---------- */
  MV.img = (id, w) => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + w + '&q=78';
  MV.srcset = (id, max) => [480, 800, 1200, 1800].filter((w) => w <= (max || 1800)).map((w) => MV.img(id, w) + ' ' + w + 'w').join(', ');

  /* images: {id, alt, pos?, zoom?}. zoom = a detail crop of the same photograph. */
  MV.PRODUCTS = [
    { id: 'p01', name: 'Atelier Biker Jacket', cat: 'Outerwear', tags: ['new', 'men', 'streetwear'], price: 1290,
      sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: [{ n: 'Noir', h: '#151413' }],
      images: [{ id: '1551028719-00167b16eac5', alt: 'Black leather biker jacket laid flat on white linen' },
               { id: '1520975954732-35dd22299614', alt: 'Man wearing a black leather biker jacket and sunglasses against a brick wall' },
               { id: '1551028719-00167b16eac5', alt: 'Detail of the biker jacket zip and lapel', pos: '40% 30%', zoom: 2.2 }],
      desc: 'Our biker in lambskin, with an asymmetric zip, belted hem and lapels that sit flat when open.',
      mat: 'Lambskin leather, cupro lining. Brass hardware. Specialist leather clean.' },
    { id: 'p02', name: 'Rust Satin Bomber', cat: 'Outerwear', tags: ['men', 'streetwear'], price: 840,
      sizes: ['S', 'M', 'L', 'XL'], colors: [{ n: 'Rust', h: '#A6593A' }],
      images: [{ id: '1591047139829-d91aecb6caea', alt: 'Rust bomber jacket held up on a hanger against a grey wall' },
               { id: '1617114919297-3c8ddb01f599', alt: 'Man in a rust jacket and blue jeans standing in a sunlit courtyard' },
               { id: '1591047139829-d91aecb6caea', alt: 'Detail of the bomber collar and zip', pos: '50% 20%', zoom: 2 }],
      desc: 'A clean bomber with a ribbed collar, cuffs and hem, cut slightly long through the body.',
      mat: 'Recycled polyamide satin shell, quilted lining. Machine wash cold.' },
    { id: 'p03', name: 'Windowpane Three-Piece', cat: 'Tailoring', tags: ['men', 'seasonal'], price: 2150,
      sizes: ['46', '48', '50', '52', '54'], colors: [{ n: 'Ink blue', h: '#2B3A5C' }],
      images: [{ id: '1594938298603-c8148c4dae35', alt: 'Man in a blue windowpane check three-piece suit with a dark tie' },
               { id: '1617137968427-85924c800a22', alt: 'Man in a navy suit and brown shoes walking past a glass building' },
               { id: '1594938298603-c8148c4dae35', alt: 'Detail of the windowpane check and waistcoat', pos: '50% 40%', zoom: 2.2 }],
      desc: 'Jacket, waistcoat and trousers in a bold windowpane check. Half-canvassed, with working cuffs.',
      mat: 'Super 120s wool, Biella. Bemberg lining. Dry clean only.' },
    { id: 'p04', name: 'Noir Evening Suit', cat: 'Tailoring', tags: ['new', 'men'], price: 2480,
      sizes: ['46', '48', '50', '52', '54'], colors: [{ n: 'Noir', h: '#121212' }],
      images: [{ id: '1617127365659-c47fa864d8bc', alt: 'Man in a black suit and black shirt on a city street' },
               { id: '1600091166971-7f9faad6c1e2', alt: 'Tailored check jacket and bow tie displayed on a mannequin in a boutique' },
               { id: '1617127365659-c47fa864d8bc', alt: 'Detail of the evening suit lapel', pos: '45% 45%', zoom: 2.2 }],
      desc: 'A single-button dinner suit with peak lapels, worn with a black shirt and no tie.',
      mat: 'Wool-mohair, Biella. Satin-faced lapels. Dry clean only.' },
    { id: 'p05', name: 'Scarlet Silk Gown', cat: 'Evening', tags: ['women', 'seasonal'], price: 1950,
      sizes: ['XS', 'S', 'M', 'L'], colors: [{ n: 'Scarlet', h: '#C3202B' }],
      images: [{ id: '1595777457583-95e059d581b8', alt: 'Woman twirling in a long scarlet gown on a garden terrace' },
               { id: '1595777457583-95e059d581b8', alt: 'Detail of the gown skirt in motion', pos: '50% 70%', zoom: 1.9 }],
      desc: 'A halter gown with a full circle skirt that moves a beat behind you.',
      mat: '100% silk faille. Dry clean only.' },
    { id: 'p06', name: 'Off-Shoulder Velvet Dress', cat: 'Evening', tags: ['women', 'new'], price: 1380,
      sizes: ['XS', 'S', 'M', 'L'], colors: [{ n: 'Plum', h: '#5A1E4A' }],
      images: [{ id: '1566174053879-31528523f8ae', alt: 'Woman in an off-shoulder plum dress against a violet backdrop' },
               { id: '1566174053879-31528523f8ae', alt: 'Detail of the off-shoulder neckline', pos: '55% 45%', zoom: 2 }],
      desc: 'A fitted off-shoulder column with a structured bodice and a long, narrow skirt.',
      mat: 'Silk-viscose velvet. Dry clean only.' },
    { id: 'p07', name: 'Bow-Neck Silk Blouse', cat: 'Shirts', tags: ['women'], price: 480,
      sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: [{ n: 'Ivory', h: '#F1ECE2' }],
      images: [{ id: '1608234807905-4466023792f5', alt: 'Woman in an ivory blouse with a thin black neck tie and sailor trousers' },
               { id: '1608234807905-4466023792f5', alt: 'Detail of the bow neck and cuff', pos: '50% 25%', zoom: 2.1 }],
      desc: 'A loose ivory blouse with a fine black neck tie, worn tucked into high-waisted sailor trousers.',
      mat: '100% silk crêpe de chine. Hand wash cold.' },
    { id: 'p08', name: 'Utility Field Jacket', cat: 'Outerwear', tags: ['women', 'streetwear'], price: 720,
      sizes: ['XS', 'S', 'M', 'L'], colors: [{ n: 'Olive', h: '#5B5A3C' }],
      images: [{ id: '1544022613-e87ca75a784a', alt: 'Woman in an olive utility jacket and beanie against a concrete wall' },
               { id: '1544022613-e87ca75a784a', alt: 'Detail of the field jacket pockets', pos: '50% 55%', zoom: 2 }],
      desc: 'An oversized field jacket with four bellows pockets and a drawcord waist.',
      mat: 'Garment-dyed cotton canvas. Machine wash cold.' },
    { id: 'p09', name: 'Signature Logo Tee', cat: 'Jersey', tags: ['streetwear', 'new', 'men', 'women'], price: 120,
      sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: [{ n: 'Noir', h: '#111', img: 0 }, { n: 'Bianco', h: '#F4F3F0', img: 1 }],
      images: [{ id: '1618354691373-d851c5c3a990', alt: 'Black crew-neck T-shirt with a small round chest print on a hanger' },
               { id: '1521572163474-6864f9cf17ab', alt: 'Man wearing a plain white crew-neck T-shirt' }],
      desc: 'A heavyweight crew-neck tee with a small embroidered roundel at the chest.',
      mat: '240 gsm organic cotton jersey. Machine wash 30°.' },
    { id: 'p10', name: 'Camel Wrap Coat', cat: 'Outerwear', tags: ['women', 'seasonal'], price: 1680,
      sizes: ['XS', 'S', 'M', 'L'], colors: [{ n: 'Camel', h: '#B6834C' }],
      images: [{ id: '1539533018447-63fcce2678e3', alt: 'Woman in a belted camel wrap coat walking down stone steps' },
               { id: '1539533018447-63fcce2678e3', alt: 'Detail of the wrap coat belt and collar', pos: '50% 35%', zoom: 2 }],
      desc: 'An unlined wrap coat with dropped shoulders, deep pockets and a long tie belt.',
      mat: 'Double-face camel hair and wool. Dry clean only.' },
    { id: 'p11', name: 'Chambray Work Shirt', cat: 'Shirts', tags: ['men'], price: 260,
      sizes: ['S', 'M', 'L', 'XL'], colors: [{ n: 'Chambray', h: '#7E9BB8' }],
      images: [{ id: '1596755094514-f87e34085b2c', alt: 'Blue chambray shirt with a fine print hanging on a white wall' },
               { id: '1558171813-4c088753af8f', alt: 'Light blue chambray shirt draped over a wooden chair' }],
      desc: 'A soft chambray shirt with a button-down collar and a single chest pocket.',
      mat: 'Cotton chambray, Japan. Machine wash 30°.' },
    { id: 'p12', name: 'Fringed Knit Poncho', cat: 'Knitwear', tags: ['women', 'new', 'seasonal'], price: 540,
      sizes: ['One size'], colors: [{ n: 'Ecru', h: '#EDE3CF' }],
      images: [{ id: '1434389677669-e08b4cac3105', alt: 'Ecru open-knit poncho with fringed hem on a wooden hanger' },
               { id: '1434389677669-e08b4cac3105', alt: 'Detail of the open knit and fringe', pos: '50% 75%', zoom: 2.2 }],
      desc: 'A V-neck poncho in an open hand-knit, finished with a long knotted fringe.',
      mat: 'Merino wool and cotton. Hand wash cold, dry flat.' }
  ];
  MV.productById = (id) => MV.PRODUCTS.find((p) => p.id === id);

  MV.COLLECTIONS = [
    { key: 'new', title: 'New Arrivals', note: '12 pieces', a: '1558769132-cb1aea458c5e', b: '1445205170230-053b83016050',
      altA: 'Neutral knitwear and coats hanging on a rail beside dried grasses', altB: 'A boutique rail of coats and shirts in camel and ivory' },
    { key: 'women', title: "Women's", note: 'Evening & day', a: '1581044777550-4cfa60707c03', b: '1469334031218-e382a71b716b',
      altA: 'Model in a pink ruffled off-shoulder blouse in a field', altB: 'Model in a turquoise lace top and sunglasses against a yellow wall' },
    { key: 'men', title: "Men's", note: 'Tailoring first', a: '1507679799987-c73779587ccf', b: '1506634572416-48cdfe530110',
      altA: 'Man buttoning a navy suit jacket over a striped tie', altB: 'Man in a burgundy sweater against a dark wall' },
    { key: 'streetwear', title: 'Streetwear', note: 'The street-cut capsule', a: '1529139574466-a303027c1d8b', b: '1516826957135-700dedea698c',
      altA: 'Model in a red logo top and oversized black jacket', altB: 'Man in a pale pink sweatshirt and ripped jeans in the street' },
    { key: 'seasonal', title: 'Autumn Season', note: 'Coats & wools', a: '1539109136881-3be0616acf4b', b: '1485968579580-b6d095142e6e',
      altA: 'Woman in a pale blue coat in front of Milan Cathedral', altB: 'Woman in a tartan coat walking down a city street' }
  ];

  MV.LOOKBOOK = [
    { id: '1488161628813-04466f872be2', cap: 'Look 01 — The Round Window', alt: 'Man in a dark jacket seated in a circular window opening' },
    { id: '1495385794356-15371f348c31', cap: 'Look 02 — Teal Halter Jumpsuit', alt: 'Woman in a teal halter jumpsuit against a city backdrop' },
    { id: '1487222477894-8943e31ef7b2', cap: 'Look 03 — Tan Leather, Blue Tie', alt: 'Man in a tan leather jacket, blue shirt and tie' },
    { id: '1502716119720-b23a93e5fe1b', cap: 'Look 04 — Polka Dot, Sea Wind', alt: 'Woman in a red polka-dot dress on a windy beach' },
    { id: '1550614000-4895a10e1bfd', cap: 'Look 05 — Sequins at Dusk', alt: 'Two women in red sequinned outfits' },
    { id: '1622519407650-3df9883f76a5', cap: 'Look 06 — Piped Black Tee', alt: 'Man in a black piped T-shirt and jeans' },
    { id: '1548624313-0396c75e4b1a', cap: 'Look 07 — Saffron Puffer', alt: 'Woman in a yellow puffer jacket and violet sunglasses' },
    { id: '1483985988355-763728e1935b', cap: 'Look 08 — Oxblood Coat', alt: 'Woman in an oxblood coat carrying shopping bags' }
  ];

  MV.money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  MV.reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  MV.isPhone = () => window.innerWidth <= 820;
})();
