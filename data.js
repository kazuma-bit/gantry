// Gantry Storefront Catalog & Configuration Data
// Single source of truth for products, laptop upgrade options, categories, and store policies.

const OPT = {
  ram: { 16: 0, 32: 55 },
  ssd: { 512: 0, 1024: 60 },
  os: { Linux: 0, Windows: 45 }
};

const CATS = {
  laptops: 'Laptops',
  cooling: 'Cooling pads',
  upgrades: 'RAM & NVMe upgrades'
};

const POLICY = {
  warrantyDays: 90,
  burnInHours: 72,
  freeShippingMin: 300,
  shippingFee: 15,
  taxRate: 0.08
};

// Main catalog shown on Shop page (all items include local studio photos in images/products/)
const PRODUCTS = [
  {
    id: 't480',
    cat: 'laptops',
    name: 'Lenovo ThinkPad T480',
    price: 249,
    stock: 12,
    laptop: true,
    img: 'images/products/t480.jpg?v=2',
    specs: ['Core i5-8350U', '14" FHD IPS', 'Battery health 84%', 'Grade B']
  },
  {
    id: 't490',
    cat: 'laptops',
    name: 'Lenovo ThinkPad T490',
    price: 299,
    stock: 10,
    laptop: true,
    img: 'images/products/t490.jpg?v=2',
    specs: ['Core i5-8365U', '14" FHD IPS', 'Battery health 88%', 'Grade A']
  },
  {
    id: 't495',
    cat: 'laptops',
    name: 'Lenovo ThinkPad T495',
    price: 239,
    stock: 8,
    laptop: true,
    img: 'images/products/t495.jpg?v=2',
    specs: ['Ryzen 5 PRO 3500U', '14" FHD IPS', 'Battery health 85%', 'Grade A']
  },
  {
    id: 't14',
    cat: 'laptops',
    name: 'Lenovo ThinkPad T14 Gen 1',
    price: 269,
    stock: 14,
    laptop: true,
    img: 'images/products/t14.jpg',
    specs: ['Ryzen 5 PRO 4650U', '14" FHD IPS', 'Battery health 86%', 'Grade A']
  },
  {
    id: 'l7490',
    cat: 'laptops',
    name: 'Dell Latitude 7490',
    price: 229,
    stock: 9,
    laptop: true,
    img: 'images/products/l7490.jpg',
    specs: ['Core i5-8350U', '14" FHD IPS', 'Battery health 83%', 'Grade B']
  },
  {
    id: 'l5420',
    cat: 'laptops',
    name: 'Dell Latitude 5420',
    price: 349,
    stock: 11,
    laptop: true,
    img: 'images/products/l5420.jpg',
    specs: ['Core i5-1145G7', '14" FHD IPS', 'Battery health 89%', 'Grade A']
  },
  {
    id: 'l7420',
    cat: 'laptops',
    name: 'Dell Latitude 7420',
    price: 419,
    stock: 9,
    laptop: true,
    img: 'images/products/l7420.jpg',
    specs: ['Core i5-1145G7', '14" FHD IPS', 'Battery health 91%', 'Grade A']
  },
  {
    id: 'e840g5',
    cat: 'laptops',
    name: 'HP EliteBook 840 G5',
    price: 219,
    stock: 7,
    laptop: true,
    img: 'images/products/e840g5.jpg',
    specs: ['Core i5-8350U', '14" FHD IPS', 'Battery health 82%', 'Grade B']
  },
  {
    id: 'e840',
    cat: 'laptops',
    name: 'HP EliteBook 840 G7',
    price: 239,
    stock: 3,
    laptop: true,
    img: 'images/products/e840.jpg',
    specs: ['Core i5-10310U', '14" FHD IPS', 'Battery health 83%', 'Grade B']
  },
  {
    id: 'e850',
    cat: 'laptops',
    name: 'HP EliteBook 850 G7',
    price: 289,
    stock: 6,
    laptop: true,
    img: 'images/products/e850.jpg',
    specs: ['Core i5-10310U', '15.6" FHD IPS', 'Battery health 87%', 'Grade A']
  },
  {
    id: 'zb15',
    cat: 'laptops',
    name: 'HP ZBook 15 G6',
    price: 379,
    stock: 4,
    laptop: true,
    img: 'images/products/zb15.jpg',
    specs: ['Core i7-9750H', '15.6" FHD IPS', 'Battery health 85%', 'Grade A']
  },
  {
    id: 'p53',
    cat: 'laptops',
    name: 'Lenovo ThinkPad P53',
    price: 449,
    stock: 3,
    laptop: true,
    img: 'images/products/p53.jpg',
    specs: ['Core i7-9850H', '15.6" FHD IPS', 'Battery health 86%', 'Grade A']
  },
  {
    id: 'pr7540',
    cat: 'laptops',
    name: 'Dell Precision 7540',
    price: 399,
    stock: 3,
    laptop: true,
    img: 'images/products/pr7540.jpg',
    specs: ['Core i7-9850H', '15.6" FHD IPS', 'Battery health 84%', 'Grade B']
  },
  {
    id: 'v12',
    cat: 'cooling',
    name: 'Llano V12 laptop cooling pad',
    price: 95,
    stock: 15,
    img: 'images/products/v12.jpg?v=2',
    specs: ['Foam-sealed intake', 'Up to 17.3"']
  },
  {
    id: 'v10',
    cat: 'cooling',
    name: 'Llano V10 laptop cooling pad',
    price: 89,
    stock: 18,
    img: 'images/products/v10.jpg',
    specs: ['Foam-sealed intake', 'Up to 17"']
  },
  {
    id: 'gt600',
    cat: 'cooling',
    name: 'IETS GT600 laptop cooling pad',
    price: 95,
    stock: 6,
    img: 'images/products/gt600.jpg',
    specs: ['High-pressure fans', 'Up to 17.3"']
  },
  {
    id: 'gt500',
    cat: 'cooling',
    name: 'IETS GT500 laptop cooling pad',
    price: 79,
    stock: 9,
    img: 'images/products/gt500.jpg',
    specs: ['High-pressure fans', 'Up to 17.3"']
  },
  {
    id: 'nv5',
    cat: 'upgrades',
    name: 'NVMe SSD 512GB, M.2 2280',
    price: 49,
    stock: 40,
    img: 'images/products/nv5.jpg?v=2',
    specs: ['PCIe 3.0 x4', '512GB', '3,400 MB/s read']
  },
  {
    id: 'nv1',
    cat: 'upgrades',
    name: 'NVMe SSD 1TB, M.2 2280',
    price: 85,
    stock: 26,
    img: 'images/products/nv1.jpg?v=2',
    specs: ['PCIe 3.0 x4', '1TB', '3,500 MB/s read']
  },
  {
    id: 'r16',
    cat: 'upgrades',
    name: 'DDR4 SODIMM 16GB, 3200',
    price: 45,
    stock: 2,
    img: 'images/products/r16.jpg?v=2',
    specs: ['DDR4-3200', '16GB', '1.2 V']
  },
  {
    id: 'r32',
    cat: 'upgrades',
    name: 'DDR4 SODIMM 32GB kit (2 x 16GB)',
    price: 79,
    stock: 18,
    img: 'images/products/r32.jpg',
    specs: ['DDR4-3200', '32GB', '1.2 V']
  }
];

// Thermal interface materials featured on thermal-guide.html (also addable to cart)
const THERMAL_ITEMS = [
  {
    id: 'tg-kryonaut',
    cat: 'cooling',
    name: 'Thermal Grizzly Kryonaut (1g)',
    type: 'Paste',
    conductivity: 12.5,
    price: 11,
    stock: 24,
    specs: ['Thermal paste', '12.5 W/mK', 'Non-conductive']
  },
  {
    id: 'gelid-gp',
    cat: 'cooling',
    name: 'Gelid GP-Extreme Pad (1.0mm)',
    type: 'Pad',
    conductivity: 12.0,
    price: 14,
    stock: 16,
    specs: ['Thermal pad', '12.0 W/mK', '80 x 40 x 1.0mm']
  },
  {
    id: 'ptm7950',
    cat: 'cooling',
    name: 'Honeywell PTM7950 Phase-Change Pad',
    type: 'Phase-Change Pad',
    conductivity: 8.5,
    price: 16,
    stock: 9,
    specs: ['Phase-change pad', '8.5 W/mK', '40 x 40 x 0.2mm']
  },
  {
    id: 'arctic-mx6',
    cat: 'cooling',
    name: 'Arctic MX-6 Thermal Paste (4g)',
    type: 'Paste',
    conductivity: 7.5,
    price: 9,
    stock: 30,
    specs: ['Thermal paste', '7.5 W/mK', 'Carbon-based']
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { OPT, CATS, POLICY, PRODUCTS, THERMAL_ITEMS };
}
