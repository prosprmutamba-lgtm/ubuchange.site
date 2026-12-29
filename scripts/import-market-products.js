#!/usr/bin/env node
/* Import the supplied UBUCHANGE product photos once, as editable Market drafts. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(process.argv[2] || process.cwd());
const dbPath = path.join(root, 'data', 'db.json');
const uploadDir = path.join(root, 'data', 'uploads');
if (!fs.existsSync(dbPath) || !fs.existsSync(uploadDir)) {
  console.error('Usage: node scripts/import-market-products.js <project-folder>');
  process.exit(1);
}

const photoProducts = [
  ['cream-black-crossbody', 'Cream and Black Woven Crossbody', 'Sac bandoulière tissé crème et noir', 'A compact woven shoulder bag with a cream body and black lower panel.', 'Petit sac tissé à bandoulière, avec un corps crème et une partie inférieure noire.', 'Sacs artisanaux', '040677a7-6c04-4efb-8e11-07699b7822ce.jpg', 'Cream and black woven crossbody bag', 'Sac bandoulière tissé crème et noir'],
  ['purple-cone-pouch', 'Purple Crocheted Pouch', 'Pochette crochetée violette', 'A textured purple pouch with a tall, tapered shape.', 'Pochette violette texturée, à la forme haute et resserrée.', 'Sacs artisanaux', '0db56892-407a-4fcc-9d6c-8cfab430fba0.jpg', 'Purple crocheted pouch', 'Pochette crochetée violette'],
  ['red-black-round-bag', 'Red and Black Round Bag', 'Sac rond rouge et noir', 'A round handwoven bag with a vivid red centre and dark edging.', 'Sac rond tissé à la main, avec un centre rouge vif et des finitions foncées.', 'Sacs artisanaux', '10a2299f-82ba-41d7-8c91-ffce6796dabf.jpg', 'Red and black round bag', 'Sac rond rouge et noir'],
  ['natural-shoulder-bag', 'Natural Woven Shoulder Bag', 'Sac bandoulière tissé naturel', 'A natural-tone woven shoulder bag with a long braided strap.', 'Sac bandoulière tissé dans des tons naturels, avec une longue sangle tressée.', 'Sacs artisanaux', '12871ccd-ad19-4a0c-971e-63dded618083.jpg', 'Natural woven shoulder bag', 'Sac bandoulière tissé naturel'],
  ['round-raffia-bag', 'Round Raffia Bag', 'Sac rond en raphia', 'A round natural-fibre bag with a braided shoulder strap.', 'Sac rond en fibres naturelles, muni d’une sangle d’épaule tressée.', 'Sacs artisanaux', '15659705-4508-4a10-b045-fa4a9862cbbb.jpg', 'Round raffia bag', 'Sac rond en raphia'],
  ['purple-tote', 'Purple Woven Tote', 'Sac cabas tissé violet', 'A roomy purple woven tote finished with dark handles.', 'Sac cabas tissé violet, assez spacieux et muni de poignées foncées.', 'Sacs artisanaux', '19b2e517-08ce-42c7-b16e-fb027a89ebc6.jpg', 'Purple woven tote', 'Sac cabas tissé violet'],
  ['red-mini-bag', 'Red Mini Handbag', 'Mini-sac rouge', 'A small bright-red woven handbag with a rounded handle.', 'Petit sac à main tissé rouge vif, avec une poignée arrondie.', 'Sacs artisanaux', '1d3e6a55-7dd4-4580-be2b-a1d627257aa7.jpg', 'Red mini handbag', 'Mini-sac rouge'],
  ['blue-tote', 'Blue Woven Tote', 'Sac cabas tissé bleu', 'A structured blue woven tote with two sturdy handles.', 'Sac cabas tissé bleu à la forme structurée et aux deux poignées solides.', 'Sacs artisanaux', '2222304c-a637-493e-9e86-61a6a6cc74a6.jpg', 'Blue woven tote', 'Sac cabas tissé bleu'],
  ['tall-woven-basket', 'Tall Woven Basket', 'Panier tissé haut', 'A tall natural-tone basket with a sturdy woven body.', 'Panier haut aux tons naturels, avec un corps tissé solide.', 'Paniers artisanaux', '2e88449b-0f7c-4216-941f-c59ea62f8082.jpg', 'Tall woven basket', 'Panier tissé haut'],
  ['tan-square-clutch', 'Tan Woven Clutch', 'Pochette tissée beige', 'A compact square clutch in warm tan tones.', 'Pochette carrée compacte, dans des tons beige chaleureux.', 'Sacs artisanaux', '322fe0a8-cb14-4a39-817e-0712b612c572.jpg', 'Tan woven clutch', 'Pochette tissée beige'],
  ['grey-woven-handbag', 'Grey Woven Handbag', 'Sac à main tissé gris', 'A structured grey woven handbag with a matching small pouch.', 'Sac à main tissé gris à la forme structurée, accompagné d’une petite pochette assortie.', 'Sacs artisanaux', '354bc25a-7bdb-46f2-8ca7-357ef7ace270.jpg', 'Grey woven handbag', 'Sac à main tissé gris'],
  ['purple-basket-bag', 'Purple Basket Bag', 'Sac panier violet', 'A purple basket-style bag with dark handles.', 'Sac violet de forme panier, muni de poignées foncées.', 'Sacs artisanaux', '39778a7c-ceaf-46c1-a9fc-0f6080e7ec59.jpg', 'Purple basket bag', 'Sac panier violet'],
  ['woven-pendant', 'Woven Floral Pendant', 'Pendentif tissé floral', 'A natural-tone decorative pendant with a layered floral design.', 'Pendentif décoratif aux tons naturels, avec un motif floral en relief.', 'Accessoires artisanaux', '47dd38e8-a551-4c49-b59a-350929416d82.jpg', 'Woven floral pendant', 'Pendentif tissé floral'],
  ['blue-shoulder-bag', 'Blue Woven Shoulder Bag', 'Sac bandoulière tissé bleu', 'A bright-blue woven shoulder bag with a long strap.', 'Sac bandoulière tissé bleu vif, avec une longue sangle.', 'Sacs artisanaux', '4d5102da-5b22-41b8-be39-1b6f28a2e740.jpg', 'Blue woven shoulder bag', 'Sac bandoulière tissé bleu'],
  ['green-woven-tote', 'Green Woven Tote', 'Sac cabas tissé vert', 'A green woven tote with matching handles and a compact shape.', 'Sac cabas tissé vert, avec des poignées assorties et une forme compacte.', 'Sacs artisanaux', '62a71867-cee9-4440-abea-09b96e2db220.jpg', 'Green woven tote', 'Sac cabas tissé vert'],
  ['pink-woven-clutch', 'Pink Woven Clutch', 'Pochette tissée rose', 'A pink woven clutch with a textured flap and shoulder strap.', 'Pochette tissée rose, avec un rabat texturé et une sangle d’épaule.', 'Sacs artisanaux', 'e035b349-4be3-43de-aaec-a918118c4813.jpg', 'Pink woven clutch', 'Pochette tissée rose'],
  ['natural-handled-basket', 'Natural Handled Basket', 'Panier naturel à anses', 'A natural woven basket with two tall handles.', 'Panier tissé naturel avec deux hautes anses.', 'Paniers artisanaux', '76f0b1e2-9010-4acf-84fb-b7db8247da69.jpg', 'Natural handled basket', 'Panier naturel à anses'],
  ['blue-pagne-dress', 'Blue African Print Dress', 'Robe bleue en pagne', 'A blue patterned dress shown on a model; the exact fabric and size options can be completed in the dashboard.', 'Robe à motifs bleus présentée sur un modèle ; les précisions sur le tissu et les tailles sont à compléter dans le tableau de bord.', 'Vêtements en pagne', 'library-18692b71ab2e.jpeg', 'Blue African print dress', 'Robe bleue en pagne'],
  ['purple-pagne-dress', 'Purple African Print Dress', 'Robe violette en pagne', 'A purple patterned dress shown on a model; the exact fabric and size options can be completed in the dashboard.', 'Robe à motifs violets présentée sur un modèle ; les précisions sur le tissu et les tailles sont à compléter dans le tableau de bord.', 'Vêtements en pagne', 'library-319b1c5cd984.jpeg', 'Purple African print dress', 'Robe violette en pagne'],
  ['earth-tone-pagne-dress', 'Earth-Tone African Print Dress', 'Robe en pagne aux tons naturels', 'An African print dress in warm earth tones, shown on a model; the exact fabric and size options can be completed in the dashboard.', 'Robe en pagne aux tons chauds et naturels, présentée sur un modèle ; les précisions sur le tissu et les tailles sont à compléter dans le tableau de bord.', 'Vêtements en pagne', 'library-1573d9bcb29c.jpeg', 'Earth-tone African print dress', 'Robe en pagne aux tons naturels'],
];

const removed = [
  '0c06486c-632d-420f-83ee-82976f1d2b30.png',
  '7c92998e-8ca9-4d05-a926-679d0ea0ee3d.png',
  'cd349e9b-a1a0-42db-b282-2cb9d1e7b962.png',
  'db2ba325-b866-4825-85a3-bab98ff6d46b.png',
  'deeb2cd8-11d0-4fcc-9033-37fa04c4373e.png',
  'f8a4c9e6-99d3-4f02-8650-868b1bd516be.png',
];
const replacementById = {
  'content-home-hero': 'library-03d588d87b33.jpeg',
  'content-home-what-salespreneurship': 'library-1385792c14c8.jpeg',
  'content-about-hero': 'library-03d588d87b33.jpeg',
  'content-programs-hero': 'library-1385792c14c8.jpeg',
  'content-market-hero': '040677a7-6c04-4efb-8e11-07699b7822ce.jpg',
  'content-programs-creative-women': 'library-18692b71ab2e.jpeg',
  s10: '12871ccd-ad19-4a0c-971e-63dded618083.jpg',
  s11: 'library-319b1c5cd984.jpeg',
  s14: '2e88449b-0f7c-4216-941f-c59ea62f8082.jpg',
  s15: '1d3e6a55-7dd4-4580-be2b-a1d627257aa7.jpg',
  'content-category-0': '2e88449b-0f7c-4216-941f-c59ea62f8082.jpg',
  'content-category-1': '1d3e6a55-7dd4-4580-be2b-a1d627257aa7.jpg',
};
// Editable launch prices in Ugandan shillings; the admin dashboard can change them.
const launchPrices = {
  'cream-black-crossbody': 35000, 'purple-cone-pouch': 20000, 'red-black-round-bag': 35000,
  'natural-shoulder-bag': 28000, 'round-raffia-bag': 25000, 'purple-tote': 40000,
  'red-mini-bag': 25000, 'blue-tote': 40000, 'tall-woven-basket': 25000,
  'tan-square-clutch': 30000, 'grey-woven-handbag': 45000, 'purple-basket-bag': 35000,
  'woven-pendant': 15000, 'blue-shoulder-bag': 35000, 'green-woven-tote': 38000,
  'pink-woven-clutch': 30000, 'natural-handled-basket': 30000,
  'blue-pagne-dress': 50000, 'purple-pagne-dress': 50000, 'earth-tone-pagne-dress': 55000,
};
const norm = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const sha = value => crypto.createHash('sha1').update(value).digest('hex').slice(0, 12);

const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
if (!Array.isArray(db.items)) throw new Error('Format de base invalide : items manquant.');
const allPhotos = fs.readdirSync(uploadDir).filter(name => /\.jpe?g$/i.test(name));
const required = new Set([...photoProducts.map(item => item[6]), ...Object.values(replacementById)]);
for (const name of required) if (!fs.existsSync(path.join(uploadDir, name))) throw new Error(`Photo requise absente : ${name}`);

const productRows = db.items.filter(item => item.c === 'products');
const existingTitles = new Set(productRows.flatMap(item => [norm(item.title_en), norm(item.title_fr)]).filter(Boolean));
const existingImages = new Set(productRows.map(item => String(item.image || '')).filter(Boolean));
let added = 0, updated = 0, skipped = 0, mediaAdded = 0, replacements = 0;
for (const row of photoProducts) {
  const [key, titleEn, titleFr, bodyEn, bodyFr, category, filename, altEn, altFr] = row;
  const image = `/uploads/${filename}`;
  const stableId = `market-import-${key}`;
  const existingById = db.items.find(item => item.id === stableId);
  if (existingById) {
    existingById.status = 'published'; existingById.review = 'no';
    existingById.price = launchPrices[key]; existingById.currency = 'UGX';
    updated++;
    continue;
  }
  if (existingImages.has(image) || existingTitles.has(norm(titleEn)) || existingTitles.has(norm(titleFr))) {
    skipped++;
    continue;
  }
  const maxOrder = productRows.reduce((max, item) => Math.max(max, Number(item.order) || 0), 0);
  const product = {
    id: stableId, c: 'products', status: 'published', review: 'no',
    title_en: titleEn, title_fr: titleFr,
    subtitle_en: category, subtitle_fr: category,
    body_en: bodyEn, body_fr: bodyFr,
    price: launchPrices[key], currency: 'UGX', stock: '', category, image,
    alt_en: altEn, alt_fr: altFr, order: maxOrder + added + 1,
  };
  db.items.push(product); productRows.push(product); existingTitles.add(norm(titleEn)); existingTitles.add(norm(titleFr)); existingImages.add(image); added++;
}

for (const filename of allPhotos) {
  const image = `/uploads/${filename}`;
  if (db.items.some(item => item.c === 'media' && item.image === image)) continue;
  const title = path.basename(filename, path.extname(filename));
  db.items.push({
    id: `media-import-${sha(filename)}`, c: 'media',
    title_en: title, title_fr: title, image,
    alt_en: 'UBUCHANGE product or artisan photo', alt_fr: 'Photo de produit ou d’artisanat UBUCHANGE',
    status: 'published', review: 'no', order: db.items.filter(item => item.c === 'media').length + 1,
  });
  mediaAdded++;
}

const removedPaths = new Set(removed.map(filename => `/uploads/${filename}`));
for (const item of db.items) {
  if (!removedPaths.has(item.image)) continue;
  const replacement = replacementById[item.id];
  if (!replacement) throw new Error(`Référence à une ancienne photo sans remplacement validé : ${item.id}`);
  item.image = `/uploads/${replacement}`;
  replacements++;
}
for (const item of db.items) if (item.c === 'media' && removedPaths.has(item.image)) db.items = db.items.filter(media => media !== item);
for (const item of db.items) if (removedPaths.has(item.image)) throw new Error(`Référence encore active à une ancienne photo : ${item.id}`);

const temp = `${dbPath}.tmp`;
fs.writeFileSync(temp, JSON.stringify(db, null, 2) + '\n');
fs.renameSync(temp, dbPath);
for (const filename of removed) if (fs.existsSync(path.join(uploadDir, filename))) fs.unlinkSync(path.join(uploadDir, filename));
console.log(JSON.stringify({ addedOrPublishedProducts: added + updated, updatedExistingImports: updated, skippedDuplicates: skipped, addedMedia: mediaAdded, replacedImageReferences: replacements, removedOldImages: removed.filter(filename => !fs.existsSync(path.join(uploadDir, filename))).length }, null, 2));

