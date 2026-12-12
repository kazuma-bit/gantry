// Gantry Storefront Catalog & Configuration Data
// Single source of truth for products, laptop upgrade options, categories, and store policies.

const OPT = {
  ram: { 16: 0, 32: 55 },
  ssd: { 512: 0, 1024: 60 },
  os: { Linux: 0, Windows: 0 }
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
    imgs: ['images/products/t480.jpg?v=2', 'images/products/t480-2.jpg', 'images/products/t480-3.jpg'],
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
    imgs: ['images/products/t490.jpg?v=2', 'images/products/t490-2.jpg', 'images/products/t490-3.jpg'],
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
    imgs: ['images/products/t495.jpg?v=2', 'images/products/t495-2.jpg', 'images/products/t495-3.jpg'],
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
    imgs: ['images/products/t14.jpg', 'images/products/t14-2.jpg', 'images/products/t14-3.jpg'],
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
    imgs: ['images/products/l7490.jpg', 'images/products/l7490-2.jpg', 'images/products/l7490-3.jpg'],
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
    imgs: ['images/products/l5420.jpg', 'images/products/l5420-2.jpg', 'images/products/l5420-3.jpg'],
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
    imgs: ['images/products/l7420.jpg', 'images/products/l7420-2.jpg', 'images/products/l7420-3.jpg'],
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
    imgs: ['images/products/e840g5.jpg', 'images/products/e840g5-2.jpg', 'images/products/e840g5-3.jpg'],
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
    imgs: ['images/products/e840.jpg', 'images/products/e840-2.jpg', 'images/products/e840-3.jpg'],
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
    imgs: ['images/products/e850.jpg', 'images/products/e850-2.jpg', 'images/products/e850-3.jpg'],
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
    imgs: ['images/products/zb15.jpg', 'images/products/zb15-2.jpg', 'images/products/zb15-3.jpg'],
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
    imgs: ['images/products/p53.jpg', 'images/products/p53-2.jpg', 'images/products/p53-3.jpg'],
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
    imgs: ['images/products/pr7540.jpg', 'images/products/pr7540-2.jpg', 'images/products/pr7540-3.jpg'],
    specs: ['Core i7-9850H', '15.6" FHD IPS', 'Battery health 84%', 'Grade B']
  },
  {
    id: 'v12',
    cat: 'cooling',
    name: 'Llano V12 laptop cooling pad',
    price: 95,
    stock: 15,
    img: 'images/products/v12.jpg?v=2',
    imgs: ['images/products/v12.jpg?v=2', 'images/products/v12-2.jpg', 'images/products/v12-3.jpg'],
    specs: ['Foam-sealed intake', 'Up to 17.3"']
  },
  {
    id: 'v10',
    cat: 'cooling',
    name: 'Llano V10 laptop cooling pad',
    price: 89,
    stock: 18,
    img: 'images/products/v10.jpg',
    imgs: ['images/products/v10.jpg', 'images/products/v10-2.jpg', 'images/products/v10-3.jpg'],
    specs: ['Foam-sealed intake', 'Up to 17"']
  },
  {
    id: 'gt600',
    cat: 'cooling',
    name: 'IETS GT600 laptop cooling pad',
    price: 95,
    stock: 6,
    img: 'images/products/gt600.jpg',
    imgs: ['images/products/gt600.jpg', 'images/products/gt600-2.jpg', 'images/products/gt600-3.jpg'],
    specs: ['High-pressure fans', 'Up to 17.3"']
  },
  {
    id: 'gt500',
    cat: 'cooling',
    name: 'IETS GT500 laptop cooling pad',
    price: 79,
    stock: 9,
    img: 'images/products/gt500.jpg',
    imgs: ['images/products/gt500.jpg', 'images/products/gt500-2.jpg', 'images/products/gt500-3.jpg'],
    specs: ['High-pressure fans', 'Up to 17.3"']
  },
  {
    id: 'nv5',
    cat: 'upgrades',
    name: 'NVMe SSD 512GB, M.2 2280',
    price: 49,
    stock: 40,
    img: 'images/products/nv5.jpg?v=2',
    imgs: ['images/products/nv5.jpg?v=2', 'images/products/nv5-2.jpg', 'images/products/nv5-3.jpg'],
    specs: ['PCIe 3.0 x4', '512GB', '3,400 MB/s read']
  },
  {
    id: 'nv1',
    cat: 'upgrades',
    name: 'NVMe SSD 1TB, M.2 2280',
    price: 85,
    stock: 26,
    img: 'images/products/nv1.jpg?v=2',
    imgs: ['images/products/nv1.jpg?v=2', 'images/products/nv1-2.jpg', 'images/products/nv1-3.jpg'],
    specs: ['PCIe 3.0 x4', '1TB', '3,500 MB/s read']
  },
  {
    id: 'r16',
    cat: 'upgrades',
    name: 'DDR4 SODIMM 16GB, 3200',
    price: 45,
    stock: 2,
    img: 'images/products/r16.jpg?v=2',
    imgs: ['images/products/r16.jpg?v=2', 'images/products/r16-2.jpg', 'images/products/r16-3.jpg'],
    specs: ['DDR4-3200', '16GB', '1.2 V']
  },
  {
    id: 'r32',
    cat: 'upgrades',
    name: 'DDR4 SODIMM 32GB kit (2 x 16GB)',
    price: 79,
    stock: 18,
    img: 'images/products/r32.jpg',
    imgs: ['images/products/r32.jpg', 'images/products/r32-2.jpg', 'images/products/r32-3.jpg'],
    specs: ['DDR4-3200', '32GB', '1.2 V']
  }
];

// Official manufacturer technical specifications (Lenovo PSREF, Dell, HP QuickSpecs, Llano, IETS)
const TECH_SPECS = {
  t480: [
    { title: 'Processor', lead: 'Intel Core i5-8350U (8th Gen)', lines: ['4 cores, 8 threads, up to 3.60 GHz Turbo', '6 MB Intel Smart Cache, Intel vPro capable'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 620', lines: ['Integrated graphics supporting external 4K displays via Thunderbolt 3 / USB-C'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, 16:9 aspect ratio'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '2 × DDR4-2400 SO-DIMM slots, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 PCIe NVMe SSD (configurable to 1TB NVMe)', 'Supports M.2 2280 PCIe NVMe SSD'] },
    { title: 'Ports & Expansion', lines: ['1 × USB-C 3.1 Gen 2 / Thunderbolt 3 (Power Delivery, DisplayPort)', '1 × USB-C 3.1 Gen 1 (Power Delivery, DisplayPort)', '2 × USB 3.1 Gen 1 Type-A (1 × Always On)', '1 × HDMI 1.4b, 1 × RJ-45 Gigabit Ethernet', 'SD card reader, 3.5 mm headphone/mic combo jack, side mechanical docking connector'] },
    { title: 'Battery & Power', lines: ['Dual-battery Power Bridge system (internal 24 Wh + swappable external 24/48/72 Wh)', 'USB-C charging, tested battery health: 84%'] },
    { title: 'Size & Weight', lines: ['336.6 × 232.5 × 19.95 mm (13.25 × 9.15 × 0.79 in)', 'Starting at 1.58 kg (3.49 lbs)'] }
  ],
  t490: [
    { title: 'Processor', lead: 'Intel Core i5-8365U (8th Gen)', lines: ['4 cores, 8 threads, up to 4.10 GHz Turbo', '6 MB Intel Smart Cache, Intel vPro capable'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 620', lines: ['Integrated graphics supporting up to 3 independent displays'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, 16:9 aspect ratio'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', 'DDR4-2400 dual-channel memory architecture'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['1 × USB-C 3.1 Gen 2 / Thunderbolt 3 (Power Delivery, DisplayPort)', '1 × USB-C 3.1 Gen 1 (Power Delivery, DisplayPort)', '2 × USB 3.1 Gen 1 Type-A (1 × Always On)', '1 × HDMI 1.4b, 1 × RJ-45 Gigabit Ethernet', 'microSD card reader, 3.5 mm headphone/mic combo jack, side docking connector'] },
    { title: 'Battery & Power', lines: ['Integrated 50 Wh Li-Polymer battery with Rapid Charge (up to 80% in 1 hour)', 'Tested battery health: 88%'] },
    { title: 'Size & Weight', lines: ['329 × 227 × 17.9 mm (12.95 × 8.94 × 0.70 in)', 'Starting at 1.46 kg (3.23 lbs)'] }
  ],
  t495: [
    { title: 'Processor', lead: 'AMD Ryzen 5 PRO 3500U', lines: ['4 cores, 8 threads, up to 3.70 GHz boost', '4 MB L3 cache, AMD PRO business security features'] },
    { title: 'Graphics', lead: 'AMD Radeon Vega 8 Graphics', lines: ['Integrated Radeon graphics supporting external 4K @ 60 Hz via HDMI 2.0 / USB-C'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, 16:9 aspect ratio'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', 'DDR4-2400 dual-channel memory architecture'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['2 × USB-C 3.1 Gen 2 (Data, Power Delivery, DisplayPort 1.4)', '1 × USB 3.1 Gen 2 Type-A, 1 × USB 3.1 Gen 1 Type-A (Always On)', '1 × HDMI 2.0, Ethernet extension connector', 'microSD card reader, 3.5 mm headphone/mic combo jack, side docking connector'] },
    { title: 'Battery & Power', lines: ['Integrated 50 Wh Li-Polymer battery with Rapid Charge', 'Tested battery health: 85%'] },
    { title: 'Size & Weight', lines: ['329 × 227 × 17.9 mm (12.95 × 8.94 × 0.70 in)', 'Starting at 1.54 kg (3.39 lbs)'] }
  ],
  t14: [
    { title: 'Processor', lead: 'AMD Ryzen 5 PRO 4650U', lines: ['6 cores, 12 threads, up to 4.00 GHz boost', '8 MB L3 cache, 7 nm Zen 2 architecture'] },
    { title: 'Graphics', lead: 'AMD Radeon Graphics', lines: ['Integrated 6-core Radeon GPU, supports up to 4 independent displays (up to 4K @ 60 Hz)'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, 16:9 aspect ratio'] },
    { title: 'Memory', lines: ['16GB DDR4-3200 standard (configurable to 32GB DDR4)', 'Soldered memory + 1 × DDR4-3200 SO-DIMM slot, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['2 × USB-C 3.2 Gen 2 (Data, Power Delivery 3.0, DisplayPort 1.4)', '2 × USB 3.2 Gen 1 Type-A (1 × Always On)', '1 × HDMI 2.0, 1 × RJ-45 Gigabit Ethernet', 'microSD card reader, 3.5 mm headphone/mic combo jack, side mechanical docking connector'] },
    { title: 'Wireless', lines: ['Wi-Fi 6 (802.11ax, 2×2) + Bluetooth 5.1'] },
    { title: 'Battery & Power', lines: ['Integrated 50 Wh Li-Polymer battery with Rapid Charge (up to 80% in 1 hour)', 'Tested battery health: 86%'] },
    { title: 'Size & Weight', lines: ['329 × 227 × 17.9 mm (12.95 × 8.94 × 0.70 in)', 'Starting at 1.46 kg (3.22 lbs)'] }
  ],
  l7490: [
    { title: 'Processor', lead: 'Intel Core i5-8350U (8th Gen)', lines: ['4 cores, 8 threads, up to 3.60 GHz Turbo', '6 MB Intel Smart Cache, Intel vPro capable'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 620', lines: ['Integrated graphics with DisplayPort over USB-C and HDMI 1.4 output'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, 16:9 aspect ratio'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '2 × DDR4-2400 SO-DIMM slots, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['1 × DisplayPort over USB Type-C (optional Thunderbolt 3)', '3 × USB 3.1 Gen 1 Type-A (1 × PowerShare)', '1 × HDMI 1.4, 1 × RJ-45 Gigabit Ethernet', 'microSD card reader, 3.5 mm Universal Audio Jack, Noble Wedge lock slot'] },
    { title: 'Battery & Power', lines: ['3-cell 42 Wh or 4-cell 60 Wh Li-Ion Polymer battery', 'Tested battery health: 83%'] },
    { title: 'Size & Weight', lines: ['331.0 × 220.9 × 17.47–17.9 mm (13.03 × 8.70 × 0.69–0.70 in)', 'Starting at 1.40 kg (3.11 lbs)'] }
  ],
  l5420: [
    { title: 'Processor', lead: 'Intel Core i5-1145G7 (11th Gen)', lines: ['4 cores, 8 threads, up to 4.40 GHz Turbo', '8 MB Intel Smart Cache, Intel vPro Enterprise'] },
    { title: 'Graphics', lead: 'Intel Iris Xe Graphics', lines: ['Integrated graphics with dual Thunderbolt 4 and HDMI 2.0 4K output'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, 16:9 aspect ratio'] },
    { title: 'Memory', lines: ['16GB DDR4-3200 standard (configurable to 32GB DDR4)', '2 × DDR4-3200 SO-DIMM slots, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['2 × USB Type-C Thunderbolt 4 (Power Delivery, DisplayPort Alt Mode)', '2 × USB 3.2 Gen 1 Type-A (1 × PowerShare)', '1 × HDMI 2.0, 1 × RJ-45 Gigabit Ethernet', 'microSD 4.0 card reader, 3.5 mm Universal Audio Jack, Wedge-shaped lock slot'] },
    { title: 'Battery & Power', lines: ['3-cell 42 Wh or 4-cell 63 Wh Li-Ion battery with ExpressCharge', 'Tested battery health: 89%'] },
    { title: 'Size & Weight', lines: ['321.4 × 212.0 × 19.3–20.9 mm (12.65 × 8.35 × 0.76 in)', 'Starting at 1.40 kg (3.09 lbs)'] }
  ],
  l7420: [
    { title: 'Processor', lead: 'Intel Core i5-1145G7 (11th Gen)', lines: ['4 cores, 8 threads, up to 4.40 GHz Turbo', '8 MB Intel Smart Cache, Intel vPro Enterprise'] },
    { title: 'Graphics', lead: 'Intel Iris Xe Graphics', lines: ['Integrated graphics with dual Thunderbolt 4 and HDMI 2.0 output'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare matte panel, slim-bezel premium chassis'] },
    { title: 'Memory', lines: ['16GB memory standard (configurable to 32GB)', 'High-speed dual-channel enterprise memory'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['2 × Thunderbolt 4 USB Type-C (Power Delivery, DisplayPort Alt Mode)', '1 × USB 3.2 Gen 1 Type-A (PowerShare)', '1 × HDMI 2.0, 1 × microSD 4.0 card slot', '3.5 mm Universal Audio Jack, Wedge-shaped security lock slot'] },
    { title: 'Battery & Power', lines: ['3-cell 42 Wh or 4-cell 63 Wh Li-Ion battery with ExpressCharge', 'Tested battery health: 91%'] },
    { title: 'Size & Weight', lines: ['321.35 × 208.69 × 18.88 mm (12.65 × 8.22 × 0.74 in)', 'Starting at 1.22 kg (2.69 lbs)'] }
  ],
  e840g5: [
    { title: 'Processor', lead: 'Intel Core i5-8350U (8th Gen)', lines: ['4 cores, 8 threads, up to 3.60 GHz Turbo', '6 MB Intel Smart Cache, Intel vPro capable'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 620', lines: ['Integrated graphics with Thunderbolt USB-C and HDMI 1.4 output'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare LED-backlit matte panel, aluminum unibody lid'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '2 × DDR4-2400 SO-DIMM slots, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['1 × Thunderbolt (USB Type-C)', '2 × USB 3.1 Gen 1 Type-A (1 × charging)', '1 × HDMI 1.4, 1 × RJ-45 Gigabit Ethernet', '1 × HP UltraSlim docking connector, 3.5 mm headphone/mic combo jack, AC power port'] },
    { title: 'Battery & Power', lines: ['HP Long Life 3-cell 50 Wh Li-Ion Polymer battery with HP Fast Charge (50% in 30 min)', 'Tested battery health: 82%'] },
    { title: 'Size & Weight', lines: ['326 × 234 × 17.9 mm (12.84 × 9.22 × 0.70 in)', 'Starting at 1.48 kg (3.27 lbs)'] }
  ],
  e840: [
    { title: 'Processor', lead: 'Intel Core i5-10310U (10th Gen)', lines: ['4 cores, 8 threads, up to 4.40 GHz Turbo', '6 MB Intel Smart Cache, Intel vPro capable'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics', lines: ['Integrated graphics supporting dual Thunderbolt 3 / USB4 external displays'] },
    { title: 'Display', lead: '14.0" FHD (1920 × 1080) IPS', lines: ['Anti-glare narrow-bezel display, CNC aluminum chassis'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '2 × DDR4-2666 SO-DIMM slots, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['2 × Thunderbolt 3 (USB4 Type-C, 40 Gbps, Power Delivery, DisplayPort)', '2 × SuperSpeed USB Type-A 5 Gbps (1 × charging)', '1 × HDMI 1.4, 3.5 mm headphone/mic combo jack, AC power port'] },
    { title: 'Battery & Power', lines: ['HP Long Life 3-cell 53 Wh Li-Ion battery with HP Fast Charge (50% in 30 min)', 'Tested battery health: 83%'] },
    { title: 'Size & Weight', lines: ['323.6 × 214.7 × 17.9 mm (12.74 × 8.45 × 0.70 in)', 'Starting at 1.33 kg (2.95 lbs)'] }
  ],
  e850: [
    { title: 'Processor', lead: 'Intel Core i5-10310U (10th Gen)', lines: ['4 cores, 8 threads, up to 4.40 GHz Turbo', '6 MB Intel Smart Cache, Intel vPro capable'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics', lines: ['Integrated graphics with dual Thunderbolt Type-C and HDMI 1.4 output'] },
    { title: 'Display', lead: '15.6" FHD (1920 × 1080) IPS', lines: ['Anti-glare wide-format display with full-size keyboard and numeric keypad'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '2 × DDR4-2666 SO-DIMM slots, dual-channel capable'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)'] },
    { title: 'Ports & Expansion', lines: ['2 × Thunderbolt (USB Type-C, Power Delivery, DisplayPort)', '2 × USB 3.1 Gen 1 Type-A (1 × charging)', '1 × HDMI 1.4, 3.5 mm headphone/mic combo jack, AC power port'] },
    { title: 'Battery & Power', lines: ['HP Long Life 3-cell 56 Wh Li-Ion battery with HP Fast Charge (50% in 30 min)', 'Tested battery health: 87%'] },
    { title: 'Size & Weight', lines: ['359.7 × 233.8 × 19.2 mm (14.16 × 9.20 × 0.76 in)', 'Starting at 1.70 kg (3.74 lbs)'] }
  ],
  zb15: [
    { title: 'Processor', lead: 'Intel Core i7-9750H (9th Gen)', lines: ['6 cores, 12 threads, up to 4.50 GHz Turbo', '12 MB Intel Smart Cache, 45W workstation-class CPU'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 630 + Workstation GPU Platform', lines: ['Mobile workstation thermal platform supporting NVIDIA Quadro / AMD Radeon Pro graphics'] },
    { title: 'Display', lead: '15.6" FHD (1920 × 1080) IPS', lines: ['Anti-glare workstation display with full-size backlit keyboard and numpad'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '4 × DDR4-2666 SO-DIMM slots, expandable workstation capacity'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)', 'Multi-drive workstation storage expansion bays'] },
    { title: 'Ports & Expansion', lines: ['2 × USB Type-C Thunderbolt 3 (DisplayPort 1.4, USB 3.1 Gen 2)', '3 × USB 3.0 Type-A (1 × charging)', '1 × HDMI 2.0, 1 × RJ-45 Gigabit Ethernet', '1 × full-size SD card reader, 3.5 mm headphone/mic combo jack, Smart AC power connector'] },
    { title: 'Battery & Power', lines: ['HP Long Life 4-cell 90 Wh Li-Ion Polymer battery', '150W / 200W HP Smart external AC adapter, tested battery health: 85%'] },
    { title: 'Size & Weight', lines: ['376 × 264 × 26 mm (14.8 × 10.4 × 1.0 in)', 'Starting at 2.60 kg (5.80 lbs)'] }
  ],
  p53: [
    { title: 'Processor', lead: 'Intel Core i7-9850H (9th Gen)', lines: ['6 cores, 12 threads, up to 4.60 GHz Turbo', '12 MB Intel Smart Cache, 45W Intel vPro workstation CPU'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 630 + Workstation GPU Platform', lines: ['ISV-certified mobile workstation platform supporting NVIDIA Quadro T1000–RTX 5000'] },
    { title: 'Display', lead: '15.6" FHD (1920 × 1080) IPS', lines: ['Anti-glare workstation panel with full-size ThinkPad keyboard and numeric keypad'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '4 × DDR4-2666 SO-DIMM sockets, supports up to 128GB dual-channel'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)', 'Supports up to 3 × M.2 PCIe NVMe drives (RAID 0/1/5 capable)'] },
    { title: 'Ports & Expansion', lines: ['2 × USB-C 3.1 Gen 2 / Thunderbolt 3 (Power Delivery, DisplayPort)', '1 × USB-C 3.1 Gen 1 (Power Delivery, DisplayPort)', '2 × USB 3.1 Gen 1 Type-A (1 × Always On)', '1 × HDMI 2.0, 1 × RJ-45 Gigabit Ethernet', '4-in-1 SD media card reader, 3.5 mm headphone/mic combo jack, Kensington lock slot'] },
    { title: 'Wireless', lines: ['Intel Wi-Fi 6 AX200 (802.11ax 2×2) + Bluetooth 5.1'] },
    { title: 'Battery & Power', lines: ['Integrated 90 Wh Li-Polymer battery with Rapid Charge (up to 80% in 1 hour)', '170W / 230W Slim Tip AC adapter, tested battery health: 86%'] },
    { title: 'Size & Weight', lines: ['377.4 × 252.3 × 24.5–29.4 mm (14.86 × 9.93 × 0.96–1.16 in)', 'Starting at 2.50 kg (5.51 lbs)'] }
  ],
  pr7540: [
    { title: 'Processor', lead: 'Intel Core i7-9850H (9th Gen)', lines: ['6 cores, 12 threads, up to 4.60 GHz Turbo', '12 MB Intel Smart Cache, 45W Intel vPro workstation CPU'] },
    { title: 'Graphics', lead: 'Intel UHD Graphics 630 + Workstation GPU Platform', lines: ['ISV-certified mobile workstation platform supporting NVIDIA Quadro / AMD Radeon Pro'] },
    { title: 'Display', lead: '15.6" FHD (1920 × 1080) IPS', lines: ['Anti-glare workstation display with full-size keyboard and numeric keypad'] },
    { title: 'Memory', lines: ['16GB DDR4 standard (configurable to 32GB DDR4)', '4 × DDR4 SO-DIMM slots, workstation-grade expandability'] },
    { title: 'Storage', lines: ['512GB M.2 2280 PCIe NVMe SSD (configurable to 1TB NVMe)', 'Multi-slot PCIe NVMe storage architecture'] },
    { title: 'Ports & Expansion', lines: ['2 × Thunderbolt 3 USB Type-C (Power Delivery, DisplayPort)', '2 × USB 3.1 Gen 1 Type-A (1 × PowerShare)', '1 × HDMI 2.0, 1 × Mini DisplayPort 1.4, 1 × RJ-45 Gigabit Ethernet', 'SD 4.0 memory card reader, 3.5 mm Universal Audio Jack, Noble Wedge lock slot'] },
    { title: 'Battery & Power', lines: ['4-cell 64 Wh or 6-cell 97 Wh Li-Ion Polymer battery with ExpressCharge', 'Tested battery health: 84%'] },
    { title: 'Size & Weight', lines: ['377.6 × 251.3 × 25.0–29.97 mm (14.87 × 9.89 × 0.98–1.18 in)', 'Starting at 2.52 kg (5.57 lbs)'] }
  ],
  v12: [
    { title: 'Fan & Cooling', lead: '5.5-inch (140 mm) industrial turbofan', lines: ['300 – 2,800 RPM infinitely adjustable speed control', 'Memory-foam sealed intake chamber prevents hot air recirculation', 'Removable, washable dust filter'] },
    { title: 'Compatibility', lines: ['Fits 15.6" to 19" laptops (including 15.6" and 17.3" mobile workstations)', 'Adjustable multi-angle ergonomic stand with non-slip baffles'] },
    { title: 'Connectivity & Power', lines: ['Built-in 3-port USB 2.0 hub (1-in, 3-out)', 'External 36W (12V / 3A) DC power adapter included'] },
    { title: 'Acoustics', lines: ['Up to ~70 dB at maximum 2,800 RPM turbo speed; whisper-quiet at low RPM'] },
    { title: 'Size & Weight', lines: ['429 × 330 × 70 mm (16.9 × 12.9 × 2.7 in)', 'Approx. 1.80 kg (4.0 lbs)'] }
  ],
  v10: [
    { title: 'Fan & Cooling', lead: '4.72-inch (120 mm) high-speed turbofan', lines: ['300 – 3,500 RPM precision speed control', 'Foam-sealed pressurized air chamber for direct intake cooling', 'Replaceable dust filter mesh'] },
    { title: 'Compatibility', lines: ['Fits 13" to 17.3" laptops (ideal for 14" and 15.6" business laptops)', '3-level height adjustment with foldable anti-slip stoppers'] },
    { title: 'Connectivity & Power', lines: ['Built-in 4-port USB expansion hub (USB-A & USB-C)', 'External 12V DC power adapter included'] },
    { title: 'Acoustics', lines: ['Up to ~60 dB at full turbo speed'] },
    { title: 'Size & Weight', lines: ['400 × 325 × 110 mm (15.8 × 12.8 × 4.3 in)', 'Approx. 1.65 kg (3.6 lbs)'] }
  ],
  gt600: [
    { title: 'Fan & Cooling', lead: '5.5-inch (140 mm) industrial-grade turbofan', lines: ['Up to 2,800 RPM adjustable speed', 'Up to 71.9 mmH₂O maximum static wind pressure', 'Magnetic foam seal locks airflow to bottom laptop vents'] },
    { title: 'Compatibility', lines: ['Fits 14.1" to 19.3" laptops', '7-level adjustable tilt bracket with detachable dust filter'] },
    { title: 'Connectivity & Power', lines: ['Built-in 3-port USB 2.0 hub (V1/V2 models)', 'Requires included external 12V DC power adapter'] },
    { title: 'Acoustics', lines: ['~58 – 65 dB at maximum RPM'] },
    { title: 'Size & Weight', lines: ['400 × 312 × 70 mm (15.75 × 12.28 × 2.76 in)', 'Approx. 1.30 kg (2.86 lbs)'] }
  ],
  gt500: [
    { title: 'Fan & Cooling', lead: 'High-pressure industrial turbofan', lines: ['Infinitely variable speed up to 5,000 RPM', 'Up to 38.6 mmH₂O static air pressure with bottom intake seal', 'Removable washable dust filter'] },
    { title: 'Compatibility', lines: ['Fits 13" to 17.3" laptops', '7-angle ergonomic height adjustment with front retaining latches'] },
    { title: 'Connectivity & Power', lines: ['Built-in 3-port USB hub (V1/V2 models)', 'External 12V DC power adapter included'] },
    { title: 'Acoustics', lines: ['~55 – 65 dB at top speed'] },
    { title: 'Size & Weight', lines: ['400 × 312 × 70 mm (15.75 × 12.28 × 2.76 in)', 'Approx. 1.13 kg (2.5 lbs)'] }
  ],
  nv5: [
    { title: 'Capacity & Form Factor', lead: '512GB M.2 2280', lines: ['Single-sided 22 × 80 mm M.2 module for thin business laptops'] },
    { title: 'Interface & Performance', lines: ['PCIe Gen 3.0 ×4, NVMe 1.3 protocol', 'Sequential read speed up to 3,400 MB/s', 'Backward compatible with PCIe Gen 4.0 M.2 slots'] },
    { title: 'Compatibility', lines: ['Fits ThinkPad, Latitude, EliteBook, ZBook, and Precision M.2 2280 NVMe slots'] }
  ],
  nv1: [
    { title: 'Capacity & Form Factor', lead: '1TB M.2 2280', lines: ['Single-sided 22 × 80 mm M.2 module for ultrabooks and workstations'] },
    { title: 'Interface & Performance', lines: ['PCIe Gen 3.0 ×4, NVMe 1.3 protocol', 'Sequential read speed up to 3,500 MB/s', 'Low-power idle states for laptop battery efficiency'] },
    { title: 'Compatibility', lines: ['Fits ThinkPad, Latitude, EliteBook, ZBook, and Precision M.2 2280 NVMe slots'] }
  ],
  r16: [
    { title: 'Capacity & Form Factor', lead: '16GB Single Module (1 × 16GB)', lines: ['260-pin DDR4 SO-DIMM laptop memory module'] },
    { title: 'Speed & Electrical', lines: ['DDR4-3200 (PC4-25600), backward compatible with 2666 / 2400 MHz systems', '1.2V low-voltage JEDEC standard, non-ECC unbuffered'] },
    { title: 'Compatibility', lines: ['Compatible with DDR4 ThinkPad, Latitude, EliteBook, ZBook, and Precision laptops'] }
  ],
  r32: [
    { title: 'Capacity & Form Factor', lead: '32GB Dual-Channel Kit (2 × 16GB)', lines: ['Matched pair of 260-pin DDR4 SO-DIMM modules'] },
    { title: 'Speed & Electrical', lines: ['DDR4-3200 (PC4-25600), backward compatible with 2666 / 2400 MHz systems', '1.2V low-voltage JEDEC standard, non-ECC unbuffered'] },
    { title: 'Compatibility', lines: ['Ideal for 2-slot and 4-slot DDR4 business laptops and mobile workstations'] }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { OPT, CATS, POLICY, PRODUCTS, TECH_SPECS };
}
