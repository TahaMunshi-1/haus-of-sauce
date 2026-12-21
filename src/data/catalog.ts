import { assetUrl } from '../utils/assetUrl';

export type PackId = 'single' | '4-pack' | '6-pack';

export type ProductVariant = {
  id: PackId;
  variationId: number;
  name: string;
  sku: string;
  price: number;
  bottles: number;
  weight: string;
  image: string;
  alt: string;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  category: string;
  shortDescription: string;
  description: string[];
  priceFrom: number;
  priceTo: number;
  image: string;
  gallery: string[];
  notes: string[];
  claims: string[];
  ingredients: string;
  variants: ProductVariant[];
};

export const brand = {
  name: 'Haus of Sauce',
  tagline: "There's room at the table.",
  email: 'info@hausofsauce.com',
  instagram: 'https://www.instagram.com/hausofsauce_/',
  facebook: 'https://www.facebook.com/hausofsauce/',
  liveShop: 'https://hausofsauce.com/product/premium-og-smokey-bbq-sauce/',
  liveSite: 'https://hausofsauce.com/',
};

export const product: Product = {
  id: 1867,
  slug: 'premium-og-smokey-bbq-sauce',
  name: 'premium OG Smokey BBQ Sauce',
  shortName: 'OG Smokey BBQ Sauce',
  category: 'Sauces',
  shortDescription:
    'Flavorful and packed with clean ingredients to give you the balance that you need to elevate your meals. Notes of pepper, ginger, garlic, and smoke (of course), with a slight kick of spice to balance it all out.',
  description: [
    'The sauce that started it all.',
    'This flavor-packed masterpiece will leave your taste satisfied like never before! Created with love and care and bursting with bold, smoky goodness, this sauce will take you on the culinary adventures of your dreams!',
    'But it’s not just about the flavor – our BBQ sauce is also incredibly versatile. Whether you’re slathering it on ribs, brushing it onto chicken wings, using it as a dipping sauce for fries, or even for your vegan and vegetarian meals. Not only does it adds a burst of deliciousness to any dish, it helps elevates it, while taking your palate on a journey.',
  ],
  priceFrom: 14,
  priceTo: 56,
  image: assetUrl('/provided/bourbon.png'),
  gallery: [
    assetUrl('/provided/bourbon.png'),
    assetUrl('/provided/chili.png'),
    assetUrl('/provided/verde.png'),
    assetUrl('/provided/mango.png'),
    assetUrl('/provided/scorpion.png'),
    assetUrl('/provided/triple.png'),
    assetUrl('/provided/lineup.png'),
  ],
  notes: ['Pepper', 'Ginger', 'Garlic', 'Smoke', 'Slight kick of spice'],
  claims: ['No artificial ingredients', 'All natural', 'Gluten-free', 'Vegan'],
  ingredients:
    'Ketchup (Tomato Concentrate, Distilled Vinegar, Cane Sugar, Salt, Onion Powder, Spice, Natural Flavor), Light Madhava Agave Nectar, Water, Spice, Salt, Organic White Vinegar, Organic Gluten-Free Tamari (Filtered Water, Organic Soy Beans, Salt), Organic Sugar, Organic Onion Powder, Organic Garlic Powder, Organic Spices, Water, Natural Mequite Smoke Concentrate, Mustard Powder. Contains: Soy',
  variants: [
    {
      id: 'single',
      variationId: 2267,
      name: 'Single',
      sku: '8 50033 79840 0',
      price: 14,
      bottles: 1,
      weight: '16.5 oz',
      image: assetUrl('/provided/bourbon.png'),
      alt: 'Single bottle of Haus of Sauce Smoked Bourbon BBQ',
    },
    {
      id: '4-pack',
      variationId: 2268,
      name: '4 Pack',
      sku: '8 50033 79840 4',
      price: 36,
      bottles: 4,
      weight: '66 oz',
      image: assetUrl('/provided/lineup.png'),
      alt: 'Haus of Sauce bottle lineup',
    },
    {
      id: '6-pack',
      variationId: 2266,
      name: '6 Pack',
      sku: '8 50033 79840 6',
      price: 56,
      bottles: 6,
      weight: '99 oz',
      image: assetUrl('/provided/triple.png'),
      alt: 'Haus of Sauce Craft Triple Pack',
    },
  ],
};

export const pairings = [
  {
    title: 'Juicy ribs',
    copy: 'Juicy ribs sizzle on the grill, but the OG BBQ sauce adds smoky-sweet depth, transforming them into an irresistible, full-flavored culinary experience.',
  },
  {
    title: 'Crispy chicken wings',
    copy: 'Crispy chicken wings deserve the best. Baked, grilled, or fried, OG BBQ sauce adds bold, smoky sweetness, creating wings that everyone wants to grab immediately.',
  },
  {
    title: 'Grilled salmon',
    copy: 'Grilled salmon is already a showstopper, but OG BBQ sauce takes it over the top. Brush it on while grilling or baking for a smoky-sweet glaze that locks in flaky, juicy perfection.',
  },
  {
    title: 'A vegan bowl',
    copy: 'A vegan bowl deserves big flavor. Drizzle OG BBQ over roasted tofu, chickpeas, or tempeh to add bold smoky-sweet goodness that turns every bite into a crave-worthy masterpiece.',
  },
  {
    title: 'Beyond the grill',
    copy: 'Barbecue sauce isn’t just for the grill classics. Toss roasted veggies, tofu, or even cauliflower bites in OG BBQ for a smoky-sweet kick that makes plant-based plates totally irresistible.',
  },
];

export const faqs = [
  {
    q: 'What is The OG Smokey BBQ Sauce?',
    a: 'A subtly sweet, smokey BBQ sauce with notes of black pepper, garlic, spice, and natural wood smoke.',
  },
  {
    q: 'What foods does it pair well with?',
    a: 'Perfect for grilled vegetables, burgers, tofu, tempeh, seitan, sandwiches, and all classic BBQ dishes.',
  },
  {
    q: 'Is it vegan?',
    a: 'Yes. 100% vegan.',
  },
  {
    q: 'What kind of smoke flavor is used?',
    a: 'Natural mesquite smoke concentrate.',
  },
  {
    q: 'Is Haus of Sauce family-owned?',
    a: 'Yes. Haus of Sauce is a family-owned and operated business built around quality, care, and great flavor.',
  },
  {
    q: "What makes Haus of Sauce's OG BBQ Sauce different?",
    a: 'Our OG BBQ Sauce has premium ingredients and a perfect balance of bold, smoky flavors. It is versatile, so grilling, dipping, or marinating with it adds a rich, unforgettable taste to any dish.',
  },
  {
    q: 'Are your sauces free from common allergens like nuts and dairy?',
    a: 'Our OG BBQ Sauce does not contain nuts, dairy, or any other common allergens. However, it is produced in a facility that may handle other allergens, so please reach out if you have severe allergies for more detailed information.',
  },
  {
    q: 'Do your sauces contain soy or any artificial additives?',
    a: 'Our sauces are made with high-quality, natural ingredients and are free from artificial additives. However, some sauces may contain soy.',
  },
  {
    q: 'Is it suitable for kids?',
    a: 'Yes. The mild heat makes it family-friendly.',
  },
  {
    q: 'Where is it made?',
    a: 'Made in the USA.',
  },
  {
    q: 'How should I stock the sauces?',
    a: 'Once opened, we recommend refrigerating our sauces to maintain their freshness. An unopened bottle can be stored in a cool, dry place.',
  },
  {
    q: "What's the shelf life of your sauces?",
    a: 'Our sauces have a shelf life of 12 months when they are stored unopened. Once opened, we recommend using the sauce within 6 months for the best flavor.',
  },
  {
    q: 'Do you offer international shipping?',
    a: 'Currently, we ship only within the U.S. However, we’re working to expand and offer international shipping soon!',
  },
  {
    q: 'Will wholesale sizes be available?',
    a: 'Yes. 1-gallon and 5-gallon sizes are coming soon for wholesale and food service.',
  },
];

export const reviews = [
  {
    quote:
      'Tasted a sample at the Olney Farmer’s Market today. Bought a bottle. Made boneless/skinless chicken breasts for dinner; pounded them thin, browned on both sides. Turned the heat down. Poured in about 1/4 cup of sauce (for 2 thin breasts), put a lid on it and let it simmer on low until the chicken was at 165 and tender. Absolutely delicious. Can’t wait to try it on ribs.',
    name: 'Judi Barrett',
  },
  {
    quote:
      'Trying to send you a pick of my pulled pork with soft egg and fresh purple slaw!!! Damn it’s tight.',
    name: 'Jim holland',
  },
  {
    quote:
      'We happened across DeAndre’s OG barbecue sauce at a food market in our neighbourhood recently. Tonight we used it on the meat we grilled and it was so incredibly good… so much so that I left the table, looked at the bottle, found the website and am now writing a review. I sure hope this goes viral cause it needs to be experienced by many many people.',
    name: 'Christina',
  },
  {
    quote:
      'We bought your sauce today at the Olney Farmers Market and used it tonight on chicken. It is Delicious!',
    name: 'J Genovese',
  },
  {
    quote:
      'This is by far the best BBQ sauce I’ve had and I’m hooked! I’ve tried it on ribs, fries, quesadillas, pulled pork, hotdogs, nuggets and more. It honestly goes well with everything and is now my go to sauce. Plus, looking at the ingredients list you can instantly tell a lot of care went into crafting this sauce well. I’m about to order my 4th bottle. Definitely recommend!',
    name: 'Anonymous',
  },
  {
    quote:
      'Well-balanced, perfect consistency. A great addition to our rotation of sauces. Especially love the all-natural ingredients.',
    name: 'Anonymous',
  },
];

export const locations = [
  {
    region: 'Midwest',
    name: 'Missouri BBQ Supply',
    address: '3890 Rangeline St, Suite 109, Columbia, MO 65202',
  },
  {
    region: 'Midwest',
    name: 'Toski Sands Market & Wine Shop',
    address: '2294 M-119, Petoskey, MI 49770',
  },
  {
    region: 'Midwest',
    name: 'Hardings Friendly Market',
    address: '139 N. Grand St., Schoolcraft, MI 49087',
  },
  {
    region: 'West',
    name: 'WindmillFarms Market',
    address: '6386 Del Cerro Blvd, San Diego, CA 92120',
  },
  {
    region: 'South',
    name: "Fire N' Ice Outdoor Living",
    address: '4321 Woodrow Road, #3, Lubbock, TX 79424',
  },
  {
    region: 'Mid-Atlantic',
    name: 'Foods of All Nations',
    address: '2121 Ivy Road, Charlottesville, VA 22901',
  },
  {
    region: 'Mid-Atlantic',
    name: "Graul's Market, Parkton",
    address: '220 Mount Carmel Road, Parkton, MD 21120',
  },
  {
    region: 'Mid-Atlantic',
    name: "Graul's Market, Annapolis",
    address: '607 Taylor Avenue, Annapolis, MD 21401',
  },
  {
    region: 'Mid-Atlantic',
    name: 'Takoma Park–Silver Spring Food Co-op',
    address: '201 Ethan Allen Ave, Takoma Park, MD 20912',
  },
  {
    region: 'Mid-Atlantic',
    name: 'Braglio Farms',
    address: '10519 Marriottsville Rd, Randallstown, MD 21133',
  },
  {
    region: 'Northeast',
    name: "Joe's Meat Shoppe",
    address: '229 Atlantic Ave, North Hampton, NH 03862',
  },
  {
    region: 'Online',
    name: 'Oasis Snacks',
    address: 'Online Retailer',
  },
  {
    region: 'Online',
    name: 'Walmart Marketplace',
    address: 'Online Retailer',
  },
];

export const story = {
  origin:
    'I’ve always believed that flavor tells a story. For me, that story started in Dinwiddie County, Virginia, where I grew up surrounded by the rhythm of farm life, the smell of fresh produce, the slow simmer of sauces, and the way real food BBQ sauce brings people together.',
  farm: 'My father’s farm taught me that the best meals begin with care and connection. Later, in kitchens across the country and at the Culinary Institute of America (CIA), I learned how technique and imagination turn those roots into something transformative, eventually inspiring our bold BBQ sauce flavors.',
  born: 'Haus of Sauce was born from that mix of tradition and innovation. During my master’s program at CIA, I was asked to develop a food concept, and I kept coming back to the same thing: the sauce. I’d been making real food BBQ sauce for friends and family for years, something smoky, bold, and balanced. I started refining it, experimenting late into the night, tasting, adjusting, and taking notes until the flavor felt just right.',
  og: 'That sauce became the OG Smokey BBQ, a blend inspired by BBQ sauce traditions—sweet, heat, and smoke that feels familiar yet fresh every time you taste it.',
  table:
    'At Haus of Sauce, excellent food and great conversations happen when everyone has a seat. That’s the heart of our tagline, “There’s room at the table.” For us, that means a table that’s intentionally set with diverse voices, cultures, and stories, connecting us through family values and ultimately building community.',
  firstBottle:
    'In 2024, Haus of Sauce OG BBQ sold its first bottle at Cabin John Farmers Market. Thanks to the support of our community, you can find our sauce on shelves in neighborhood markets, butcher counters, and co-ops all over the country.',
};

export function formatPrice(value: number) {
  return `$${value.toFixed(2)}`;
}

export function getVariant(id: PackId) {
  return product.variants.find((variant) => variant.id === id) ?? product.variants[0];
}
