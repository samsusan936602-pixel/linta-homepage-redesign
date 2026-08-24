import fs from "fs";
import path from "path";

const cats = [
  { slug:"sweater-defuzzers", name:"Sweater Defuzzers", shortName:"Defuzzers", desc:"Remove pilling and fuzz from sweaters, blankets, and upholstery in seconds." },
  { slug:"folding-boards", name:"Folding Boards & Organizers", shortName:"Folding Boards", desc:"Uniform folds every time. Folding boards for shirts, pants, towels, and more." },
  { slug:"sorting-bags", name:"Laundry Sorting Bags", shortName:"Sorting Bags", desc:"Color-coded sorters and hampers to keep lights, darks, and delicates separate." },
  { slug:"wash-bags", name:"Delicate & Lingerie Wash Bags", shortName:"Wash Bags", desc:"Mesh wash bags that protect lingerie, hosiery, and delicates in the machine." },
  { slug:"shoe-care", name:"Shoe Care & Cleaning Tools", shortName:"Shoe Care", desc:"Brushes, cleaners, and kits to keep sneakers, leather, and suede looking new." },
  { slug:"lint-removers", name:"Pet Hair & Lint Removers", shortName:"Lint Removers", desc:"Rollers, brushes, and reusable hair removers for clothes, furniture, and car seats." },
  { slug:"drying-racks", name:"Drying & Hanging Organizers", shortName:"Drying Racks", desc:"Space-saving drying racks, hanging organizers, and collapsible clotheslines." },
  { slug:"travel-kits", name:"Travel Laundry Kits", shortName:"Travel Kits", desc:"Portable wash bags, travel detergents, and compact care kits for life on the go." },
];

const mats = {
  "sweater-defuzzers":["Stainless steel blade","ABS plastic body","Rechargeable battery"],
  "folding-boards":["Polypropylene","MDF board","Nylon hinge"],
  "sorting-bags":["Polyester","Mesh fabric","Steel frame","Oxford cloth"],
  "wash-bags":["Polyester mesh","Zipper closure","Reinforced seams"],
  "shoe-care":["Horsehair brush","Natural soap","Microfiber cloth","Suede eraser"],
  "lint-removers":["Reusable adhesive","ABS handle","Stainless steel edge"],
  "drying-racks":["Stainless steel","Powder-coated steel","Folding mechanism"],
  "travel-kits":["Silicone","BPA-free plastic","Compact design"],
};
const specs = {
  "sweater-defuzzers":{"Power Source":"Rechargeable battery","Blade Type":"Stainless steel 6-leaf","Safety":"Built-in guard"},
  "folding-boards":{"Material":"Polypropylene","Fold Size":"Standard adult","Dishwasher Safe":"Yes"},
  "sorting-bags":{"Capacity":"2-4 sections","Material":"Polyester","Collapsible":"Yes"},
  "wash-bags":{"Mesh Size":"Fine honeycomb","Closure":"Anti-rust zipper","Machine Washable":"Yes"},
  "shoe-care":{"Kit Includes":"Brush + Cleaner + Cloth","Shoe Types":"All materials","Scent":"Unscented"},
  "lint-removers":{"Type":"Roller / Brush","Reusable":"Yes","Refill Available":"Yes"},
  "drying-racks":{"Drying Space":"Multiple tiers","Foldable":"Yes","Weight Capacity":"Up to 30 lbs"},
  "travel-kits":{"Pieces":"3-5","TSA Friendly":"Yes","Material":"Silicone / Plastic"},
};

// Category-specific variant generators — each product gets unique variant names
const variantGen = {
  "sweater-defuzzers": (basePrice, idx) => {
    const colors = ["Black","White","Grey","Blue","Green","Pink"];
    const c1 = colors[idx % colors.length];
    const c2 = colors[(idx + 1) % colors.length];
    return [
      { title: `${c1}`, price: basePrice, available: idx % 7 !== 0 },
      { title: `${c2}`, price: basePrice, available: true },
      { title: `${c1} — 2-Pack`, price: Math.round(basePrice * 1.7 * 100) / 100, available: idx % 3 !== 0 },
    ];
  },
  "folding-boards": (basePrice, idx) => {
    const colors = ["Black","Blue","Green","Grey","White","Red","Purple"];
    const c1 = colors[idx % colors.length];
    return [
      { title: `${c1} — Adult`, price: basePrice, available: true },
      { title: `${c1} — Kids`, price: Math.round(basePrice * 0.75 * 100) / 100, available: idx % 4 !== 0 },
      { title: `2-Pack (${c1})`, price: Math.round(basePrice * 1.6 * 100) / 100, available: true },
    ];
  },
  "sorting-bags": (basePrice, idx) => {
    const types = ["2-Bag","3-Bag","4-Bag"];
    const t1 = types[idx % 3];
    const t2 = types[(idx + 1) % 3];
    return [
      { title: `${t1} Sorter`, price: basePrice, available: true },
      { title: `${t2} Sorter`, price: Math.round(basePrice * 1.3 * 100) / 100, available: idx % 5 !== 0 },
      { title: `${t1} with Wheels`, price: Math.round(basePrice * 1.5 * 100) / 100, available: idx % 3 === 0 },
    ];
  },
  "wash-bags": (basePrice, idx) => {
    const sizes = ["Small (12x16in)","Medium (16x20in)","Large (20x24in)","XL (24x32in)"];
    const s1 = sizes[idx % 4];
    const s2 = sizes[(idx + 1) % 4];
    return [
      { title: `${s1}`, price: basePrice, available: true },
      { title: `${s2}`, price: Math.round(basePrice * 1.25 * 100) / 100, available: idx % 4 !== 0 },
      { title: `Multi-Size Pack`, price: Math.round(basePrice * 1.8 * 100) / 100, available: true },
    ];
  },
  "shoe-care": (basePrice, idx) => {
    const types = ["Standard Kit","Premium Kit","Travel Kit"];
    const t1 = types[idx % 3];
    const t2 = types[(idx + 1) % 3];
    return [
      { title: `${t1}`, price: basePrice, available: true },
      { title: `${t2}`, price: Math.round(basePrice * 1.4 * 100) / 100, available: idx % 4 !== 0 },
      { title: `Refill Bottle Only`, price: Math.round(basePrice * 0.5 * 100) / 100, available: idx % 3 === 0 },
    ];
  },
  "lint-removers": (basePrice, idx) => {
    const types = ["Single Roller","Double Pack","Family Pack"];
    const t1 = types[idx % 3];
    const t2 = types[(idx + 1) % 3];
    return [
      { title: `${t1}`, price: basePrice, available: true },
      { title: `${t2}`, price: Math.round(basePrice * 1.6 * 100) / 100, available: idx % 5 !== 0 },
      { title: `With Refills (3-Pack)`, price: Math.round(basePrice * 2.1 * 100) / 100, available: idx % 3 === 0 },
    ];
  },
  "drying-racks": (basePrice, idx) => {
    const types = ["Standard","Wall-Mounted","Foldable","Tiered"];
    const t1 = types[idx % 4];
    const t2 = types[(idx + 1) % 4];
    return [
      { title: `${t1}`, price: basePrice, available: true },
      { title: `${t2}`, price: Math.round(basePrice * 1.35 * 100) / 100, available: idx % 4 !== 0 },
      { title: `${t1} — Heavy Duty`, price: Math.round(basePrice * 1.6 * 100) / 100, available: idx % 3 === 0 },
    ];
  },
  "travel-kits": (basePrice, idx) => {
    const types = ["Basic Kit","Complete Kit","Deluxe Kit"];
    const t1 = types[idx % 3];
    const t2 = types[(idx + 1) % 3];
    return [
      { title: `${t1}`, price: basePrice, available: true },
      { title: `${t2}`, price: Math.round(basePrice * 1.5 * 100) / 100, available: idx % 4 !== 0 },
      { title: `Refill Pack`, price: Math.round(basePrice * 0.6 * 100) / 100, available: idx % 3 === 0 },
    ];
  },
};

const slugFn = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
const skuFn = (cat, n) => `LINTA-${cat.substring(0,3).toUpperCase()}-${String(n).padStart(3,"0")}`;

let products = [];
let counter = 0;

function P(title, price, compareAt, cat, desc) {
  counter++;
  const s = slugFn(title);
  const variantData = variantGen[cat](price, counter);
  const variants = variantData.map((v, i) => ({
    id: `v-${counter}-${i+1}`,
    title: v.title,
    price: v.price,
    available: v.available,
    sku: `${skuFn(cat, counter)}-${i+1}`,
  }));
  return {
    id: `p-${counter}`, title, slug: s, handle: s,
    price, compareAtPrice: compareAt || undefined,
    images: [
      `https://m.media-amazon.com/images/I/LINTA${String(counter).padStart(5,"0")}AL._AC_UL1500_.jpg`,
      `https://m.media-amazon.com/images/I/LINTA${String(counter).padStart(5,"0")}BL._AC_UL1500_.jpg`,
    ],
    categorySlug: cat, description: desc,
    sku: skuFn(cat, counter), variants,
    materials: mats[cat] || [], specs: specs[cat] || {},
    rating: 0, reviewCount: 0, reviews: [], tags: [cat], source: "amazon",
  };
}

// SWEATER DEFUZZERS (12)
[
  ["Rechargeable Fabric Shaver with LED Display",19.99,24.99,"Rechargeable lint remover with 6-leaf stainless steel blades, 3-speed settings, and digital LED display. Removes pilling from sweaters, blankets, and upholstery. Features a large storage bin and Type-C fast charging for extended use."],
  ["Ziitty Type-C Rechargeable Lint Remover",18.99,24.99,"Type-C rechargeable lint shaver with LCD display and 6-blade design. Effectively removes pilling and fuzz from clothing and furniture. Includes safety guard to prevent fabric damage."],
  ["Electrolux 3-Speed Fabric Shaver",34.99,47.99,"Electrolux rechargeable fabric shaver with 3-speed motor, LED display, and Type-C fast charging. Eliminates fuzz and pilling from all fabric types. Premium build quality with ergonomic grip."],
  ["VASSON Dual-Head Sweater Depiller",28.99,null,"Dual-head design for 2x faster pilling removal on sweaters and couches. Rechargeable with upgraded battery life and Type-C fast charge. Large capacity dustbin for uninterrupted use."],
  ["GAIATOP 3-Speed Sweater Defuzzer",9.99,null,"Compact fabric shaver with 6-leaf blades and digital screen. Large storage bin for extended use on clothes, furniture, and bedclothes. Battery-operated for portable convenience."],
  ["Magictec Battery-Operated Lint Remover",11.99,null,"Battery-operated sweater defuzzer that removes lint, fuzz, and pills from clothing and furniture. Portable and easy to use. Requires 2 AA batteries (not included)."],
  ["Philips Fabric Shaver GC026",18.29,null,"Philips fabric shaver with large blade surface and cleaning brush. Suitable for all garments including delicate woolens. Includes batteries for immediate use right out of the box."],
  ["Boao 4-Piece Sweater Comb Set",6.49,null,"Set of 4 sweater combs for removing pilling and fuzz from multiple fabric types. Multi-fabric shaver comb for wool, knitwear, cashmere, and delicate materials. Compact and travel-friendly."],
  ["Bymore Heavy Duty Fabric Shaver",25.99,null,"Heavy-duty sweater shaver with large 65mm shaving head and 6-leaf blades. Includes extra replacement blades for couch, sofa, and upholstery. Adjustable depth settings for different fabric thicknesses."],
  ["BUFF USB-C Rechargeable Fabric Shaver",14.99,23.99,"3-speed fabric shaver with stainless steel blade and USB-C charging. Removes pills from blankets, couch, clothing, and furniture. Compact design ideal for home and travel use."],
  ["Conair Rechargeable Fabric Shaver",23.99,null,"Conair rechargeable fabric shaver with 2-inch head and 3 depth settings. Ergonomic handle with lint catcher for every fabric type. Long-lasting battery provides up to 60 minutes of continuous use."],
  ["Nori Trim Wireless Fabric Shaver",45.99,57.99,"Nori Trim fabric shaver with 6 precision blades. Wireless and rechargeable. Removes couch pilling and sweater pills effectively. Premium construction with matte finish and travel pouch included."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"sweater-defuzzers",d)));

// FOLDING BOARDS (10)
[
  ["BoxLegend V3 Shirt Folder Board",16.99,null,"Durable plastic t-shirt clothes folding board for uniform folds every time. Laundry sorter helper liner for adults and children. Polypropylene construction with smooth edges and fold-flat design."],
  ["Shirt Folder Board Mini Folding Tool",13.99,null,"Mini clothes folding board in durable plastic. Easy to fold shirts in under 3 seconds. Folding tool designed for kids and adults. Compact size perfect for travel and dorm rooms."],
  ["BoxLegend V4 Enlarged Folding Board",19.99,null,"Enlarged and widened shirt folding board for adults. Laundry tool for t-shirts, sweaters, pants, and dresses. Upgraded thickened PP plastic for maximum durability and longevity."],
  ["BoxLegend V7 Metal Shirt Folder",32.99,null,"Metal-edged shirt folder board for wear resistance. Upgraded metal edging and joints for maximum durability. Premium construction handles heavy daily use in busy households and laundromats."],
  ["BoxLegend V2 Folding Board Grey",13.99,null,"Durable plastic clothes folding board in grey. T-shirt organizer and folder. Easy and fast folding for all ages. Lightweight design with ergonomic handle for comfortable use."],
  ["T-Shirt Folder Board Blue",12.99,null,"Clothes folding tool for laundry organizer. Shirt folding board for adults in blue finish. Flip and fold system creates perfect uniform folds in seconds. Hangs flat for easy storage."],
  ["QWORK 2-Pack Folding Board Set",16.49,null,"PP composite folding board 2-pack in black and blue. One-hand operation with non-slip silicone buckles. T-shirt folder and laundry organizer for all garments. Dishwasher safe for easy cleaning."],
  ["Geniusidea Adjustable Folding Board",12.99,null,"Adjustable PP plastic folding board for adults. Easy to fold clothes into uniform size. Laundry room essential with adjustable width for different garment types including shirts pants and towels."],
  ["Brabantia Shirt Folder with Hook",14.99,null,"Brabantia shirt folder board with hanging hook and instruction images. Folds t-shirts and sweaters without creases. Calm green color adds style to any laundry room. Hook for convenient closet storage."],
  ["Wooden Clothes Folding Board",29.99,null,"Eco-friendly wooden clothes folding board for t-shirts, pants, and sweaters. Natural wood construction with smooth sanded finish. Sustainable alternative to plastic folders with premium aesthetic."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"folding-boards",d)));

// SORTING BAGS (10)
[
  ["3-Bag Laundry Sorter with Wheels",49.99,69.99,"Heavy-duty 3-bag laundry sorter with rolling wheels and removable bags. Color-coded sorting for lights, darks, and delicates. Commercial-grade steel frame supports up to 50 lbs per bag."],
  ["Pop-Up Mesh Laundry Hamper",12.99,null,"Pop-up mesh laundry hamper with carry handles. Collapsible design for easy storage. Breathable mesh keeps clothes fresh and prevents mildew. Springs open instantly for immediate use."],
  ["Double Compartment Laundry Sorter",39.99,null,"Double compartment laundry sorter bag with divider. Keeps lights and darks separate. Sturdy frame with detachable bags for easy transport. Oxford cloth construction with reinforced stitching."],
  ["Oxford Cloth Laundry Bag 2-Pack",15.99,null,"Set of 2 heavy-duty Oxford cloth laundry bags with shoulder strap and drawstring closure. Large capacity holds up to 3 loads each. Water-resistant interior keeps floors dry during transport."],
  ["4-Sorter Laundry Hamper Cart",79.99,99.99,"4-bag rolling laundry sorter cart with locking wheels. Removable canvas bags with hook-and-loop attachment. Commercial-grade steel frame supports heavy loads. Ideal for large families and laundromats."],
  ["Collapsible Canvas Laundry Basket",19.99,null,"Collapsible canvas laundry basket with leather handles. Freestanding design maintains shape when full. Folds flat when not in use for compact storage. Natural cotton canvas with waterproof lining."],
  ["Divided Laundry Sorter Bag",22.99,null,"2-section divided laundry sorter with carry handles. Polyester construction with mesh panels for ventilation. Lightweight and portable. Removable divider allows single-compartment use when needed."],
  ["Over-Door Hanging Laundry Sorter",24.99,null,"Over-the-door hanging laundry sorter with 3 compartments. Space-saving design for dorms and small apartments. No hardware required — hangs on any standard door. Each compartment holds one full load."],
  ["Waterproof Foldable Laundry Basket",14.99,null,"Waterproof foldable laundry basket with reinforced handles. PE coating interior prevents leaks from wet clothes. Collapses flat for storage. Available in multiple colors to match any decor."],
  ["3-Section Laundry Sorter with Handles",34.99,null,"3-section laundry sorter with integrated carry handles. Color-coded sections for easy sorting of lights, darks, and delicates. Durable polyester material with mesh bottom for ventilation and mildew prevention."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"sorting-bags",d)));

// WASH BAGS (10)
[
  ["GOGODA 7-Piece Mesh Laundry Bag Set",8.99,9.99,"7-piece set includes XXL, XL, L, M, S bags plus 2 bra bags. Durable protective wash bags for intimates, lingerie, hosiery, and delicates. Honeycomb mesh with sturdy anti-rust zipper closure."],
  ["10-Pack Honeycomb Mesh Wash Bags",11.99,null,"10-pack mesh laundry bags with non-rust zipper. Sizes include XL, L, M, and S for bras, socks, lingerie, and sneakers. 120gsm honeycomb mesh protects delicates from snagging and tearing in the wash."],
  ["Laundry Bags Mesh Wash Bags 4-Pack",9.99,null,"4-pack of 16x20 inch mesh laundry bags. Durable honeycomb mesh with sturdy zipper closure. Perfect for college dorm and home use. Protects garments from tangling, stretching, and damage."],
  ["MDSXO White Mesh Laundry Bags 10-Pack",11.99,null,"10-pack mesh laundry bags with non-rust zipper. White honeycomb mesh designed for bras, socks, lingerie, and baby laundry. Includes 4 sizes for versatile washing. Washer and dryer safe."],
  ["Honeycomb Mesh Laundry Bags 6-Pack",8.99,null,"6-pack of 12x16 inch honeycomb mesh bags with 120gsm mesh. Sturdy zipper with elastic loop closure. Washer and dryer safe. Prevents snags, tangles, and stretching of delicate items."],
  ["Color-Coded Mesh Laundry Bags 3-Pack",6.99,null,"3-pack of 12x16 inch mesh laundry bags with color-coded zippers for easy sorting. Breathable honeycomb mesh protects delicates from damage. Anti-rust zipper with elastic band secure closure."],
  ["Lingerie Bags 3-Piece Set",6.99,10.99,"3-piece set of small fine mesh laundry bags in large, medium, and small sizes. Designed for washing delicates, lingerie, and hosiery. Fine mesh prevents hooks and underwires from catching."],
  ["Ultimate 7-Pack Mesh Wash Bag Set",8.49,12.99,"7-pack mesh laundry bag set with auto-lock zipper and elastic band. 6 sizes including 2 dedicated bra bags with structured cups. For jeans, blouses, stockings, and delicates. Travel storage compatible."],
  ["Organic Cotton Mesh Laundry Bags 2-Pack",23.99,null,"2-pack of organic cotton mesh laundry bags for delicates and travel. Large and small sizes included. Carbon neutral and GOTS certified. Natural white cotton with wooden toggle closure."],
  ["Simple Houseware Bra Lingerie Wash Bags",13.99,null,"3-pack premium bra and lingerie wash bags. Durable mesh with sturdy zipper. Structured design maintains bra shape during washing. Protects delicate undergarments from deformation and damage."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"wash-bags",d)));

// SHOE CARE (10)
[
  ["Pink Miracle Shoe Cleaner Kit",17.99,null,"Pink Miracle shoe cleaner kit with 8oz bottle and premium brush. Fabric cleaner for leather, whites, suede, and nubuck sneakers. Concentrated formula provides up to 100 washes per bottle."],
  ["Jason Markk Essential Cleaning Kit",17.99,null,"Jason Markk 2-piece essential kit with 4oz deep cleaning solution and durable brush. Safe for midsoles, full-grain leather, rubber, plastic, and mesh. Trusted by sneaker enthusiasts worldwide."],
  ["Alloda Double-Sided Sneaker Brush",5.99,null,"Double-sided shoe cleaning brush with 100% boar bristle and nylon bristle. Soft side for delicate materials, hard side for stubborn stains. Ergonomic handle with hanging hole for storage."],
  ["Starter Shoe Cleaner Kit with Brush",12.99,null,"Starter shoe cleaner and conditioner for all shoes. Includes premium shoe brush and 4oz cleaning solution. Provides up to 100 washes. Safe on leather, canvas, mesh, knit, and rubber materials."],
  ["4-Piece Horsehair Shoe Brush Kit",7.99,null,"4-piece horsehair shine shoe brush kit with polish daubers. Includes large brush, small brush, dauber, and microfiber cloth. For leather shoes, boots, and sneakers. Natural horsehair for gentle cleaning."],
  ["RESHOEVN8R Complete Cleaning Kit",38.99,null,"RESHOEVN8R shoe cleaner kit for sneakers, mesh, canvas, suede, knit, and leather. Complete cleaning set includes solution, three brushes, and microfiber towel. Professional-grade results at home."],
  ["Jason Markk Suede Cleaning Kit",20.29,null,"Jason Markk 2-piece suede cleaning kit with brush and stain eraser. Safe for suede, nubuck, cotton, and knits. Effectively removes dirt, salt, and water stains without damaging delicate nap."],
  ["Philips Sneaker Cleaner GCA1000",49.99,null,"Philips sneaker cleaner with 3 interchangeable brush heads for different materials. Battery-powered and portable. Safe for all sneaker types including leather, mesh, knit, and canvas."],
  ["Angelus Suede Nubuck Cleaner Kit",9.99,null,"Angelus suede and nubuck cleaner kit with eraser block and nylon bristle brush. Eliminates stains and restores nap on leather, suede, shoes, boots, handbags, jackets, and furniture."],
  ["COZGO Water-Free Foam Sneaker Cleaner",9.99,null,"COZGO shoe cleaner kit with 5.3oz foam, brush, and shoe cloth. Water-free formula works on most shoes without rinsing. Quick-drying foam lifts dirt and stains from leather, canvas, and mesh."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"shoe-care",d)));

// LINT REMOVERS (10)
[
  ["Scotch-Brite Lint Roller 3-Pack",8.99,null,"Scotch-Brite lint roller 3-pack with 95 tear-away sheets per roller. Removes lint, dust, and pet hair from clothes and furniture. Diagonal cut for easy sheet peeling. Strong adhesive without residue."],
  ["ChomChom Roller Pet Hair Remover",24.99,null,"ChomChom roller pet hair remover. No batteries or power needed. Reusable and effective on furniture, beds, and car seats. Self-cleaning chamber collects hair for easy disposal. Works on all fabric types."],
  ["Reusable Lint Roller Sticky Brush",11.99,null,"Reusable lint roller with sticky silicone surface. Washes clean with water for repeated use. Picks up pet hair, lint, dust, and crumbs. No refills needed. Compact size for travel and purse."],
  ["FurZapper Pet Hair Remover 2-Pack",14.99,null,"FurZapper pet hair remover 2-pack. Toss in washing machine with laundry to separate pet hair from clothes. Reusable and chemical-free. Safe for all fabrics and washing machine types. Lasts hundreds of washes."],
  ["Conair Fabric Defuzzer Battery-Operated",9.99,null,"Conair battery-operated fabric defuzzer. Removes lint, fuzz, and pills from clothing, furniture, and upholstery. 2-inch shaving head with adjustable depth. Requires 2 C batteries (not included)."],
  ["EverKeeper Pet Hair Remover Brush",12.99,null,"EverKeeper pet hair remover brush with self-cleaning base. Removes hair from clothes, couches, and car interiors. Dual-action bristles lift embedded hair. One-button disposal for mess-free cleaning."],
  ["Megood Lint Roller 4-Pack Refillable",16.99,null,"Megood lint roller 4-pack with refillable design. Extra sticky sheets remove pet hair, lint, and dust effectively. 60 sheets per roller. Ergonomic handle for comfortable grip. Includes 4 replacement refills."],
  ["Deluxe Pet Hair Remover Roller",19.99,24.99,"Deluxe pet hair remover roller with ergonomic handle. Reusable design with no adhesive refills needed. Works on all fabric types including upholstery, bedding, clothing, and car seats."],
  ["Sticky Pearls Reusable Lint Roller",9.99,null,"Sticky pearls reusable lint roller. Washable and lint-free silicone design. Picks up hair, dust, and crumbs from any surface. Compact and portable. Includes travel case for on-the-go use."],
  ["Pet Hair Remover Mitt 2-Pack",10.99,null,"Pet hair remover mitt 2-pack. Slip-on design for quick hair removal from clothes, furniture, and pet grooming. Machine washable and reusable. One-size-fits-all with adjustable wrist strap."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"lint-removers",d)));

// DRYING RACKS (10)
[
  ["Foldable Drying Rack Stainless Steel",34.99,null,"Foldable stainless steel drying rack with multiple tiers. Rust-resistant chrome finish. Supports up to 30 lbs of wet laundry. Folds flat for compact storage. Quick assembly with no tools required."],
  ["Wall-Mounted Drying Rack",24.99,null,"Wall-mounted drying rack with foldable arms. Space-saving design ideal for small laundry rooms and balconies. 6 drying rods provide 12 feet of linear drying space. Heavy-duty steel with powder coat finish."],
  ["Tripod Clothes Airer",29.99,null,"Tripod-style clothes airer with adjustable height. Folds flat for storage. Powder-coated steel construction prevents rust. 18 drying rods provide ample space for full laundry load. Non-slip feet."],
  ["Accordion Wall Drying Rack",39.99,49.99,"Accordion-style wall drying rack with multiple bars. Extends to 24 inches for full drying capacity, folds flat to 2 inches when not in use. Birch wood construction with stainless steel hardware."],
  ["Over-Bathtub Drying Rack",22.99,null,"Over-bathtub drying rack with adjustable width from 24 to 37 inches. Space-saving design keeps wet clothes off the floor. Powder-coated steel frame. Folds flat for storage. Non-slip rubber grips."],
  ["Collapsible Indoor Drying Stand",27.99,null,"Collapsible indoor drying stand with winged arms. Multiple drying levels for maximum capacity. Lightweight aluminum frame with plastic joints. Folds to 3 inches thick. Includes 4 casters for mobility."],
  ["Retractable Clothesline 2-Pack",16.99,null,"Retractable clothesline 2-pack with wall mount. Stainless steel cable extends up to 40 feet. Automatic retraction keeps line tidy when not in use. Includes mounting hardware and 12 clothes pins."],
  ["Ceiling Mounted Drying Rack",44.99,null,"Ceiling mounted drying rack with pulley system. Saves floor space by utilizing vertical area. Adjustable height from 3 to 8 feet. Aluminum construction with 12 drying rods. Includes all installation hardware."],
  ["Portable Folding Drying Rack",19.99,null,"Portable folding drying rack with lightweight aluminum frame. Quick setup in under 60 seconds. Ideal for travel, camping, and small spaces. Supports up to 15 lbs. Compact carry bag included."],
  ["3-Tier Wing Drying Rack",49.99,59.99,"3-tier wing drying rack with extended drying space. Powder-coated steel construction. Winged arms fold flat for storage. 24 drying rods provide 48 feet of linear space. Non-slip, non-scratch feet."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"drying-racks",d)));

// TRAVEL KITS (10)
[
  ["Portable Travel Laundry Kit",24.99,null,"Portable travel laundry kit with silicone wash bag, drain stopper, and travel detergent. TSA-friendly sizes for carry-on. Complete solution for hand washing clothes while traveling. Includes carry pouch."],
  ["Travel Size Detergent 3-Pack",12.99,null,"Travel size detergent 3-pack. TSA-approved 3oz bottles. Concentrated formula provides up to 15 hand washes per bottle. Unscented and biodegradable. Leak-proof flip-cap bottles prevent spills in luggage."],
  ["Collapsible Travel Wash Basin",19.99,null,"Collapsible travel wash basin with food-grade silicone construction. Folds flat to 1 inch for packing. 8-liter capacity when expanded. Perfect for hand washing clothes, dishes, or ice bucket use."],
  ["Travel Clothesline with Suction Cups",9.99,null,"Travel clothesline with suction cups and 12 clothes pins. No drilling or tools needed. Hangs in bathroom, balcony, or hotel room. Retractable design extends to 10 feet. Lightweight at 4 ounces."],
  ["Mini Laundry Pods Travel Pack",14.99,null,"Mini laundry pods travel pack with 10 pre-measured detergent pods. TSA-friendly 3-1-1 compliant. Dissolves completely in cold water. Works for hand washing or machine use. Resealable pouch."],
  ["Travel Stain Remover Pen Set",8.99,null,"Travel stain remover pen set of 3. Removes food, ink, grease, and oil stains on the go. Compact and leak-proof design. Safe on most fabrics including cotton, polyester, and blends. Quick-drying formula."],
  ["Portable Washing Device",34.99,null,"Portable washing device with USB rechargeable motor. Washes small loads in any sink or basin. Ultrasonic cleaning technology removes dirt without damaging fabric. Silent operation under 50 decibels."],
  ["Travel Laundry Bag 3-Pack",11.99,null,"Travel laundry bag 3-pack with drawstring closure. Lightweight ripstop nylon. Separates clean and dirty clothes in luggage. Each bag holds one full load. Includes packing cube for organized travel."],
  ["Compact Folding Travel Hanger Set",10.99,null,"Compact folding travel hanger set of 5. Folds flat to 3 inches for packing. Non-slip rubber surface prevents clothes from sliding. Keeps clothes wrinkle-free in luggage. Supports up to 5 lbs per hanger."],
  ["Travel Sink Washing Kit",16.99,null,"Travel sink washing kit with universal stopper, washboard, and drying hook. Complete solution for hand washing while traveling. Universal stopper fits any sink drain. Washboard agitates for thorough cleaning."],
].forEach(([t,p,c,d]) => products.push(P(t,p,c,"travel-kits",d)));

const catData = cats.map(c => ({ slug:c.slug, name:c.name, shortName:c.shortName, description:c.desc, icon:"Package" }));
const output = `import type { Product } from "@/lib/types";\n\nexport const allProducts: Product[] = ${JSON.stringify(products, null, 2)};\n\nexport const productsByCategory = (slug: string) => allProducts.filter(p => p.categorySlug === slug);\nexport const productsBySlug = (slug: string) => allProducts.find(p => p.slug === slug);\nexport const featuredProducts = allProducts.slice(0, 4);\nexport const productCategories = ${JSON.stringify(catData, null, 2)};\n`;

const outPath = path.join(process.cwd(), "lib", "data", "products.ts");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, output);
console.log(`Saved ${products.length} products to lib/data/products.ts`);
const counts = {};
products.forEach(p => counts[p.categorySlug] = (counts[p.categorySlug]||0)+1);
Object.entries(counts).forEach(([k,v]) => console.log(`  ${k}: ${v}`));
// Verify variants uniqueness
let dupVariants = 0;
products.forEach(p => {
  const titles = p.variants.map(v => v.title);
  const unique = new Set(titles);
  if (titles.length !== unique.size) {
    dupVariants++;
    console.log(`  DUP VARIANT: ${p.title} -> ${titles.join(", ")}`);
  }
});
console.log(`Products with duplicate variant titles: ${dupVariants}`);
