/**
 * Starter content for Crunchy Snackzzz.
 *
 * Used in two places:
 *   1. `npm run seed` copies it into Supabase (scripts/seed.ts).
 *   2. Demo mode — when Supabase env vars are missing, the site renders this
 *      content so it can be previewed locally.
 *
 * Prices come from the owner (per kg; a 500g pack costs half the 1kg price
 * plus ₹5). Ingredients and shelf life are left empty for the admin portal. Keep this file free of "@/"
 * imports so the seed script can load it directly.
 *
 * Copy rules agreed with the owner: everything is homemade, made fresh to order
 * (no ready stock — order at least 2 days ahead) and never uses palm oil. The
 * city name appears only with the address; search titles/descriptions keep it.
 */

export type SnackMotif =
  | "nacho"
  | "salty-disc"
  | "flakes"
  | "spiral"
  | "puri-mix"
  | "flatbread"
  | "katori"
  | "layered-disc"
  | "disc"
  | "sweet-disc"
  | "pearl-disc"
  | "ghujiya"
  | "nut-laddu"
  | "laddu"
  | "cake";

export interface CatalogCategory {
  name: string;
  slug: string;
  intro: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
}

export interface CatalogVariant {
  label: string;
  /** Price in rupees; null shows "Ask for price". */
  price: number | null;
}

export interface CatalogProduct {
  name: string;
  slug: string;
  category: string;
  tagline: string;
  description: string;
  imageAlt: string;
  motif: SnackMotif;
  tags: string[];
  variants: CatalogVariant[];
  featured?: boolean;
}

export interface CatalogFaq {
  question: string;
  answer: string;
}

export const BRAND = {
  name: "Crunchy Snackzzz",
  whatsappNumber: "919303845207",
  phone: "+91 93038 45207",
  address: "Sant Nagar, Sidh Baba Colony",
  city: "Katni",
  region: "Madhya Pradesh",
  country: "India",
  countryCode: "IN",
  latitude: 23.845907,
  longitude: 80.397993,
  orderLeadDays: 2,
  defaultMetaTitle: "Homemade Snacks in Katni | Namkeen & Sweets | Crunchy Snackzzz",
  defaultMetaDescription:
    "Homemade snacks in Katni by Crunchy Snackzzz: nachos, chakli, chiwda, mathri, laddu and dry fruit cake with no palm oil, made fresh to order. Order on WhatsApp.",
} as const;

export const CATEGORIES: CatalogCategory[] = [
  {
    name: "Namkeen",
    slug: "namkeen",
    intro:
      "Crunchy, spicy, tangy and always moreish — our homemade namkeen range has something for every mood, from party-ready Nachos and festive Chiwda to spiral Chakli, crisp Pakwan and build-your-own Chaat Katori. Every batch is made fresh when you order, without palm oil. Pick your favourites and order on WhatsApp at least 2 days before you need them.",
    metaTitle: "Namkeen in Katni | Homemade Snacks | Crunchy Snackzzz",
    metaDescription:
      "Homemade namkeen in Katni — Nachos, Chiwda, Chakli, Saloni, Pakwan and more, made fresh to order with no palm oil. Order on WhatsApp from Crunchy Snackzzz.",
    imageAlt: "Plate of assorted namkeen with chakli and chiwda",
  },
  {
    name: "Mathri",
    slug: "mathri",
    intro:
      "Flaky, crisp and made for chai, mathri is the classic North Indian tea-time snack. Choose from the original savoury Mathri, extra-flaky Layers Mathri, festive Sweet Mathri and pearl-studded Sabudana Mathri — all homemade and made fresh for your order. They pack well for tiffins and journeys and make thoughtful gifts, so stock up for the week or send a box to family.",
    metaTitle: "Mathri in Katni | Homemade Mathri | Crunchy Snackzzz",
    metaDescription:
      "Homemade mathri in Katni — classic, Layers, Sweet and Sabudana Mathri, made fresh to order with no palm oil. Perfect with chai. Order on WhatsApp.",
    imageAlt: "Flaky masala mathri on a steel plate",
  },
  {
    name: "Sweets",
    slug: "sweets",
    intro:
      "Celebrate every occasion with homemade Indian sweets from Crunchy Snackzzz. Choose crisp, filled Ghujiya, rich Dry Fruit Laddu, melt-in-the-mouth Besan Laddu and nut-topped Dry Fruit Cake — all made fresh for your order, with no palm oil. They are perfect for Diwali, Holi, Raksha Bandhan, weddings and festive gifting; for larger orders, message us on WhatsApp a few days early.",
    metaTitle: "Indian Sweets in Katni | Homemade Mithai | Crunchy Snackzzz",
    metaDescription:
      "Homemade Indian sweets in Katni — Ghujiya, laddus and Dry Fruit Cake, made fresh to order. Ideal for festivals and gifting. Order on WhatsApp.",
    imageAlt: "Pile of golden besan laddoos",
  },
];

/** 500g and 1kg packs from the 1kg price: 500g = half the 1kg price + ₹5. */
function perKg(price: number | null): CatalogVariant[] {
  return [
    { label: "500g", price: price === null ? null : Math.round(price / 2) + 5 },
    { label: "1kg", price },
  ];
}

export const PRODUCTS: CatalogProduct[] = [
  // ---------------------------------------------------------------- Namkeen
  {
    name: "Nachos",
    slug: "nachos",
    category: "namkeen",
    tagline: "Masaledar crunch, the star of every party",
    description:
      "Our homemade Nachos bring a bold, masaledar twist to the classic triangle chip. Every crisp, golden piece is dusted with a tangy, spicy seasoning that keeps hands reaching back into the bowl. Serve them straight from the pack at birthday parties, cricket nights and movie marathons, or pair them with salsa, cheese dip or a squeeze of lime for a quick party platter. Made fresh when you order and never with palm oil, they are a crunchy snack that kids and grown-ups both enjoy. Choose the pack size that suits your gathering and order on WhatsApp at least two days ahead.",
    imageAlt: "Masala nachos in a black bowl",
    motif: "nacho",
    tags: ["party snacks", "spicy", "tea-time"],
    variants: perKg(350),
    featured: true,
  },
  {
    name: "Saloni",
    slug: "saloni",
    category: "namkeen",
    tagline: "Your tea-time's best friend",
    description:
      "Saloni is a crisp, flaky savoury bite made for dunking into a hot cup of chai. Lightly salted and satisfyingly crunchy, each piece breaks with a gentle snap and pairs perfectly with masala tea, filter coffee or a quiet evening with the newspaper. Keep a jar on the kitchen shelf for surprise guests, or tuck a few into a lunch box for a mid-day pick-me-up. Like all our homemade namkeen, Saloni is made fresh for your order, so it reaches you at its crunchiest. Pick your pack size and message Crunchy Snackzzz on WhatsApp to place your order.",
    imageAlt: "Crispy saloni (namak para) in a serving dish",
    motif: "salty-disc",
    tags: ["tea-time", "savoury", "classic"],
    variants: perKg(350),
  },
  {
    name: "Chiwda",
    slug: "chiwda",
    category: "namkeen",
    tagline: "A festival in every handful",
    description:
      "Chiwda is the crunchy, colourful mix that turns any moment into a mini celebration. Crisp, airy flakes come tossed with a savoury blend of spices for a snack that is flavourful and impossible to stop eating. It is a favourite on Diwali platters, at family get-togethers and as an everyday tea-time munchie. Spoon it into bowls for guests, sprinkle it over chaat or simply enjoy it by the handful. Chiwda from Crunchy Snackzzz is made fresh when you order and makes a cheerful addition to festive hampers, so plan ahead for gifting. Choose your pack and order on WhatsApp in just a few taps.",
    imageAlt: "Spiced chiwda mixture in a white bowl",
    motif: "flakes",
    tags: ["festive", "Diwali", "mixture"],
    variants: perKg(350),
    featured: true,
  },
  {
    name: "Chakli",
    slug: "chakli",
    category: "namkeen",
    tagline: "Every spiral, a crunchy celebration",
    description:
      "Chakli is the spiral-shaped snack that has graced Indian festive tables for generations. Each ridged swirl is golden and crisp, giving you a deep, satisfying crunch with a gently spiced, savoury flavour. Its eye-catching shape makes it a hit on Diwali snack trays, while its sturdy bite makes it perfect for tiffin boxes and evening chai. Break a spiral, pass it around and watch the plate empty. Whether it is for your home, office or festive gifting, our homemade chakli is made fresh for every order, with no palm oil. Select a pack size and send us your order on WhatsApp.",
    imageAlt: "Chakli spirals with sesame seeds on a black plate",
    motif: "spiral",
    tags: ["festive", "Diwali", "crunchy"],
    variants: perKg(400),
    featured: true,
  },
  {
    name: "Pani Puri Flavour Chivda",
    slug: "pani-puri-flavour-chivda",
    category: "namkeen",
    tagline: "Pani puri's tang in every crunch",
    description:
      "Love the tangy, spicy rush of pani puri? Our Pani Puri Flavour Chivda captures that famous street-food zing in a crunchy, ready-to-eat mix. Each handful bursts with a bright, tangy and spicy seasoning that brings back memories of your favourite golgappa stall, without any of the mess. It is a fun twist for snack platters, road trips, college breaks and late-night cravings, and a great conversation starter when friends drop by. For something different from regular namkeen, try this homemade Crunchy Snackzzz favourite. Pick your pack size and order on WhatsApp for pickup or delivery.",
    imageAlt: "Bowl of crunchy pani puri flavour chivda",
    motif: "puri-mix",
    tags: ["tangy", "street-food flavour", "mixture"],
    variants: perKg(370),
    featured: true,
  },
  {
    name: "Pakwan",
    slug: "pakwan",
    category: "namkeen",
    tagline: "Big, crisp and full of tradition",
    description:
      "Pakwan is a large, crisp, golden flatbread and a much-loved Sindhi classic. Its layered, flaky crunch makes it the perfect partner for spicy dal, green chutney or a simple cup of tea, and many families enjoy dal pakwan as a weekend breakfast treat. Break it into pieces and top it with chopped onions and tangy chutney, or serve it whole for that satisfying crackle at the table. Crunchy Snackzzz makes this traditional favourite fresh for every order, in convenient pack sizes. Message us on WhatsApp to order for home, guests or a family gathering.",
    imageAlt: "Stack of crisp golden pakwan",
    motif: "flatbread",
    tags: ["Sindhi classic", "breakfast", "crisp"],
    variants: perKg(null),
  },
  {
    name: "Chaat Katori",
    slug: "chaat-katori",
    category: "namkeen",
    tagline: "Fill it, top it, love it",
    description:
      "Chaat Katori are crisp, bowl-shaped cups made for building your own chaat at home. Fill each katori with boiled potatoes, chickpeas, sprouts or sweet corn, then top it with curd, chutneys, sev and a pinch of chaat masala for a party starter that looks as good as it tastes. They stay crisp while you assemble and serve, making them ideal for kitty parties, birthdays and festive menus. Hosting a get-together? Order homemade chaat katori from Crunchy Snackzzz and let everyone fill their own. Choose how many pieces you need and order on WhatsApp — two days ahead is ideal for parties.",
    imageAlt: "Empty crisp chaat katori cups ready to fill",
    motif: "katori",
    tags: ["party starter", "chaat", "DIY"],
    variants: [{ label: "1 piece", price: 12 }],
  },
  // ----------------------------------------------------------------- Mathri
  {
    name: "Layers Mathri",
    slug: "layers-mathri",
    category: "mathri",
    tagline: "Layer after layer of pure crunch",
    description:
      "Layers Mathri is made for people who love a flaky, multi-layered bite. Each piece breaks into delicate, crisp layers with a savoury, mildly spiced flavour that pairs perfectly with hot chai or coffee. It is sturdy enough to travel well, so it is a smart choice for tiffin boxes, long journeys and sending to family in other cities. Set out a plate when guests arrive, or keep a pack handy for those mid-evening hunger pangs. If you love mathri with extra flakiness, this is the one to try — homemade, made fresh to order and with no palm oil. Place your order with Crunchy Snackzzz on WhatsApp.",
    imageAlt: "Flaky spiral layers mathri on a black plate",
    motif: "layered-disc",
    tags: ["flaky", "tea-time", "travel snack"],
    variants: perKg(450),
    featured: true,
  },
  {
    name: "Mathri",
    slug: "mathri",
    category: "mathri",
    tagline: "The classic crunch for your chai",
    description:
      "Our classic Mathri is the timeless North Indian tea-time snack — crisp, round and gently savoury. Its firm, satisfying bite and subtle seasoning make it the perfect companion for a steaming cup of masala chai, and it goes wonderfully with mango pickle for a nostalgic, old-school treat. Mathri is a staple at weddings, festivals and family visits, and it is just as good on an ordinary afternoon. Stock up for the week or share a pack with neighbours. For classic homemade mathri, order from Crunchy Snackzzz in your preferred pack size on WhatsApp for pickup or delivery.",
    imageAlt: "Round flaky mathri with ajwain on a white plate",
    motif: "disc",
    tags: ["classic", "tea-time", "savoury"],
    variants: perKg(450),
  },
  {
    name: "Sweet Mathri",
    slug: "sweet-mathri",
    category: "mathri",
    tagline: "A sweet bite for festive smiles",
    description:
      "Sweet Mathri gives the familiar crunchy mathri a gentle sweet twist. Each crisp piece has a delicate sugary flavour that makes it a hit with children and grown-ups alike, and it is a lovely change from savoury snacks on your festive platter. Serve it with tea during Diwali, Holi and Raksha Bandhan, add it to gift boxes for relatives, or enjoy a piece whenever a small sweet craving strikes. Its sturdy texture makes it easy to pack and share. Planning festive gifting? Choose your pack and order from Crunchy Snackzzz on WhatsApp a couple of days in advance.",
    imageAlt: "Layered sweet mathri garnished with pistachio and rose petals",
    motif: "sweet-disc",
    tags: ["festive", "sweet", "gifting"],
    variants: perKg(450),
  },
  {
    name: "Sabudana Mathri",
    slug: "sabudana-mathri",
    category: "mathri",
    tagline: "Crispy pearls in every bite",
    description:
      "Sabudana Mathri brings together the much-loved texture of sabudana pearls and the satisfying crunch of a classic mathri. Every piece is studded with crisp little pearls that add a delightful bite and an eye-catching look to your snack plate. Enjoy it with tea in the evening, pack it for school or the office, or serve it to guests who enjoy trying something a little different. If you need it for a fasting day, please check the ingredients on this page or ask us on WhatsApp first. For something unique, try Crunchy Snackzzz Sabudana Mathri, made fresh when you order, and place your order on WhatsApp.",
    imageAlt: "Crispy sabudana mathri studded with sago pearls",
    motif: "pearl-disc",
    tags: ["unique", "tea-time", "crunchy"],
    variants: perKg(400),
  },
  // ----------------------------------------------------------------- Sweets
  {
    name: "Ghujiya",
    slug: "ghujiya",
    category: "sweets",
    tagline: "Crisp outside, a sweet surprise inside",
    description:
      "Ghujiya is the festive sweet that makes Holi and Diwali feel complete. Each half-moon pastry has a crisp, golden shell with a beautifully crimped edge that opens up to a rich, sweet filling inside. It is a treat that brings families together — perfect for welcoming guests, filling festive thalis and sending as gifts to loved ones. Serve ghujiya with tea or as a dessert after a festive meal. Every batch is homemade and made fresh for your order. Planning Diwali or Holi gifting? Message Crunchy Snackzzz on WhatsApp with your quantity and date, and order early for the festive rush.",
    imageAlt: "Crimped ghujiya on a plate with rose petals",
    motif: "ghujiya",
    tags: ["Holi", "Diwali", "festive"],
    variants: perKg(700),
    featured: true,
  },
  {
    name: "Dry Fruit Laddu",
    slug: "dry-fruit-laddu",
    category: "sweets",
    tagline: "Loaded with nuts, rich in every bite",
    description:
      "Dry Fruit Laddu is a rich, indulgent sweet packed with a generous mix of nuts and dry fruits in every bite. Each laddu is rolled into a neat round with a chewy, nutty texture and a deep, satisfying sweetness that feels truly festive. They make a thoughtful gift for Diwali, Raksha Bandhan and weddings, and a special treat to share with family after dinner. Arrange them in a gift box for relatives, or set out a plate when guests visit during the festive season. Looking for a homemade sweet for gifting? Order Dry Fruit Laddu from Crunchy Snackzzz on WhatsApp in your preferred pack size.",
    imageAlt: "Dry fruit laddu packed with nuts on a steel plate",
    motif: "nut-laddu",
    tags: ["gifting", "Diwali", "nuts"],
    variants: perKg(1200),
    featured: true,
  },
  {
    name: "Besan Laddu",
    slug: "besan-laddu",
    category: "sweets",
    tagline: "The melt-in-your-mouth festive classic",
    description:
      "Besan Laddu is the golden, melt-in-your-mouth sweet that every Indian household knows and loves. Roasted gram flour gives each laddu its warm, nutty aroma and soft, crumbly texture that melts the moment you bite in. It is a must for Diwali, Ganesh Chaturthi and every happy occasion, from exam results to housewarmings. Offer it in festive thalis, share it with neighbours or enjoy one with your evening tea. Our besan laddu is homemade and made fresh to order, so it reaches you soft and fragrant. Choose your pack size and place your order on WhatsApp for pickup or delivery.",
    imageAlt: "Besan laddu stacked on a silver plate",
    motif: "laddu",
    tags: ["Diwali", "classic", "festive"],
    variants: perKg(700),
  },
  {
    name: "Dry Fruit Cake",
    slug: "dry-fruit-cake",
    category: "sweets",
    tagline: "Topped with almonds and cashews, rich in every slice",
    description:
      "Dry Fruit Cake is our rich, homemade tea cake baked with dry fruits and finished with a generous crown of chopped almonds and cashews. The soft, moist crumb and crunchy, nutty top make it a favourite for Christmas, New Year, birthdays and festive gifting, and a special treat with an evening cup of tea. It slices cleanly and keeps well, so it is easy to share with family, carry on a visit or pack in a gift box. Every cake is baked fresh after you order, with no palm oil. Order Dry Fruit Cake from Crunchy Snackzzz on WhatsApp in a 500g or 1kg size.",
    imageAlt: "Round dry fruit cake topped with almonds and cashews, one slice cut",
    motif: "cake",
    tags: ["gifting", "Christmas", "cake"],
    variants: perKg(450),
  },
];

export const FAQS: CatalogFaq[] = [
  {
    question: "Where can I buy homemade snacks in Katni?",
    answer:
      "From Crunchy Snackzzz, a homemade snack kitchen at Sant Nagar, Sidh Baba Colony, Katni, Madhya Pradesh. We make nachos, chakli, chiwda, saloni, mathri, ghujiya, dry fruit laddu, dry fruit cake and more, with no palm oil and fresh for every order. See the full menu with 500g and 1kg prices on crunchysnackzzz.in and send your order on WhatsApp at +91 93038 45207, at least 2 days before you need it.",
  },
  {
    question: "How do I place an order?",
    answer:
      "Browse our homemade snacks on this website and tap “Add to cart” on everything you like, choosing 500g or 1kg. Open the cart, pick the date you need it and tap “Send order on WhatsApp” — your whole list is filled in for you. We reply on WhatsApp to confirm the price, payment and pickup or delivery.",
  },
  {
    question: "How early should I order?",
    answer:
      "Please order at least 2 days before you need it. We don't keep ready stock — every order is made fresh in our kitchen after you place it, so it reaches you at its crunchiest. For festivals and bulk orders, message us a few days earlier.",
  },
  {
    question: "Are your snacks homemade?",
    answer:
      "Yes. Everything we sell is homemade and made fresh for each order — there is no ready stock sitting on shelves.",
  },
  {
    question: "Do you use palm oil?",
    answer: "No. We never use palm oil in any of our snacks or sweets.",
  },
  {
    question: "Where are you located, and do you deliver?",
    answer:
      "We are at Sant Nagar, Sidh Baba Colony, Katni, Madhya Pradesh. You can pick up your order from us, or message us on WhatsApp with your area to check the delivery options available for your location.",
  },
  {
    question: "How long do your snacks and sweets stay fresh?",
    answer:
      "Shelf life is different for every product, so ask us on WhatsApp for the best-before date of your pack. For the best taste, store snacks in an airtight container in a cool, dry place, away from direct sunlight.",
  },
  {
    question: "Do you take bulk or festive orders?",
    answer:
      "Yes — for bulk orders, return gifts, office gifting or Diwali hampers, message us on WhatsApp with the products, quantities and the date you need them. Everything is made to order and festive weeks fill up fast, so please get in touch early.",
  },
  {
    question: "Are your products vegetarian?",
    answer:
      "Every product page shows whether it is vegetarian. Our Dry Fruit Laddu and Dry Fruit Cake contain nuts. If you have an allergy or a specific dietary need, please ask us on WhatsApp before ordering.",
  },
  {
    question: "How do I pay for my order?",
    answer:
      "Payment options are shared on WhatsApp when we confirm your order, along with the final price and pickup or delivery details.",
  },
];

export const ABOUT = {
  heading: "Homemade crunch, made the desi way",
  paragraphs: [
    "Crunchy Snackzzz is a homemade snack brand from Sant Nagar, Sidh Baba Colony, Katni, Madhya Pradesh. We make the flavours that fill Indian tea-times, tiffin boxes and festive thalis — crunchy namkeen, flaky mathri and classic Indian sweets.",
    "We don't keep ready stock. Every order is made fresh in our kitchen after you place it, and we never use palm oil — so what reaches you is crisp, full of flavour and made just for you. That's why we ask you to order at least 2 days before you need it.",
    "From masaledar Nachos and festive Chiwda to Layers Mathri, Ghujiya and Besan Laddu, ordering is simple: browse the menu, tap “Order on WhatsApp” and tell us when you need it. We believe the best snacks are the ones made fresh — whether it's a single pack for tonight or sweets for the whole family this Diwali.",
  ],
} as const;
