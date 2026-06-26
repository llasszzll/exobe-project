import "dotenv/config";
import { PrismaClient } from "./generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const url = new URL(process.env.DATABASE_URL || "");
const pool = new pg.Pool({
  host: url.hostname,
  port: Number(url.port) || 5432,
  database: url.pathname.replace(/^\//, ""),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  ssl: url.searchParams.get("sslmode") === "require" ? { rejectUnauthorized: false } : undefined,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const categories = [
  { name: "Electronics", slug: "electronics", description: "Latest gadgets and electronic devices" },
  { name: "Fashion & Apparel", slug: "fashion-apparel", description: "Trendy clothing and accessories" },
  { name: "Home & Garden", slug: "home-garden", description: "Everything for your home and garden" },
  { name: "Sports & Recreation", slug: "sports-recreation", description: "Sports equipment and outdoor gear" },
  { name: "Beauty & Personal Care", slug: "beauty-personal-care", description: "Beauty products and personal care items" },
  { name: "Books & Media", slug: "books-media", description: "Books, movies, music and more" },
  { name: "Health & Wellness", slug: "health-wellness", description: "Health products and wellness essentials" },
  { name: "Automotive", slug: "automotive", description: "Car parts, accessories and tools" },
  { name: "Food & Beverages", slug: "food-beverages", description: "Delicious food and refreshing beverages" },
  { name: "Baby & Kids", slug: "baby-kids", description: "Products for babies and children" },
  { name: "Pet Supplies", slug: "pet-supplies", description: "Everything for your furry friends" },
  { name: "Services", slug: "services", description: "Professional services and consultations" },
];

const productsData = [
  { name: "Nike Air Jordan 1 Retro High OG", categorySlug: "sports-recreation", description: "Classic Air Jordan 1 with premium leather, iconic ankle design, and Air cushioning. Available in Black/Red colorway. Perfect condition, ready to ship.", brand: "Nike", price: 1299.99, stock: 5 },
  { name: "Wireless Bluetooth Headphones", categorySlug: "electronics", description: "Premium wireless headphones with noise cancellation and 30-hour battery life", brand: "SoundMax", price: 89.99, stock: 50 },
  { name: "Smart Watch Pro", categorySlug: "electronics", description: "Advanced smartwatch with health monitoring, GPS, and waterproof design", brand: "TechWear", price: 199.99, stock: 30 },
  { name: "Portable Bluetooth Speaker", categorySlug: "electronics", description: "Waterproof portable speaker with 360-degree sound and 20-hour battery", brand: "BassBox", price: 49.99, stock: 45 },
  { name: "USB-C Hub 7-in-1", categorySlug: "electronics", description: "Multi-port adapter with HDMI, USB-A, SD card reader and PD charging", brand: "ConnectPro", price: 34.99, stock: 100 },
  { name: "Wireless Charging Pad", categorySlug: "electronics", description: "Fast wireless charger compatible with all Qi-enabled devices", brand: "ChargeFast", price: 24.99, stock: 80 },
  { name: "Noise-Canceling Earbuds", categorySlug: "electronics", description: "True wireless earbuds with active noise cancellation and IPX5 rating", brand: "SoundMax", price: 129.99, stock: 25 },
  { name: "African Print Maxi Dress", categorySlug: "fashion-apparel", description: "Beautiful Ankara print maxi dress perfect for any occasion", brand: "AfroChic", price: 59.99, stock: 20 },
  { name: "Leather Crossbody Bag", categorySlug: "fashion-apparel", description: "Handcrafted genuine leather crossbody bag", brand: "LeatherCraft SA", price: 79.99, stock: 15 },
  { name: "Kente Stole Scarf", categorySlug: "fashion-apparel", description: "Handwoven Ghanaian kente silk scarf with fringe details", brand: "WeaveWorks", price: 44.99, stock: 35 },
  { name: "Dashiki Print Shirt", categorySlug: "fashion-apparel", description: "Traditional dashiki shirt in premium cotton with embroidered neckline", brand: "AfroChic", price: 39.99, stock: 40 },
  { name: "Beaded Sandals", categorySlug: "fashion-apparel", description: "Hand-beaded leather sandals made by Maasai artisans", brand: "Enkare Crafts", price: 54.99, stock: 25 },
  { name: "Organic Cotton Tote Bag", categorySlug: "fashion-apparel", description: "Fair-trade organic cotton tote with hand-dyed indigo pattern", brand: "EcoWear", price: 29.99, stock: 60 },
  { name: "Indoor Plant Collection", categorySlug: "home-garden", description: "Set of 3 easy-care indoor plants in decorative pots", brand: "GreenThumb", price: 45.99, stock: 25 },
  { name: "Handwoven Basket Set", categorySlug: "home-garden", description: "Set of 3 traditional Bolga baskets for storage or decor", brand: "WeaveWorks", price: 38.99, stock: 30 },
  { name: "Scented Soy Candle Set", categorySlug: "home-garden", description: "Hand-poured soy candles in vanilla, lavender and cinnamon", brand: "NaturaGlow", price: 24.99, stock: 50 },
  { name: "Mudcloth Throw Pillow", categorySlug: "home-garden", description: "Hand-dyed Mali mudcloth pillow cover with cotton insert", brand: "AfroChic", price: 34.99, stock: 20 },
  { name: "Ceramic Dinner Set", categorySlug: "home-garden", description: "6-piece stoneware dinner set with earthy glaze finish", brand: "KilnCraft", price: 89.99, stock: 15 },
  { name: "Yoga Mat Premium", categorySlug: "sports-recreation", description: "Extra thick non-slip yoga mat with carrying strap", brand: "FlexFit", price: 34.99, stock: 40 },
  { name: "Resistance Bands Set", categorySlug: "sports-recreation", description: "Set of 5 resistance bands with different tension levels", brand: "FlexFit", price: 19.99, stock: 60 },
  { name: "Insulated Water Bottle", categorySlug: "sports-recreation", description: "Stainless steel 750ml water bottle keeps drinks cold 24hrs", brand: "HydroLife", price: 22.99, stock: 80 },
  { name: "Jump Rope Speed", categorySlug: "sports-recreation", description: "Adjustable speed jump rope with ball bearing handles", brand: "FlexFit", price: 14.99, stock: 100 },
  { name: "Natural Shea Butter Set", categorySlug: "beauty-personal-care", description: "Organic shea butter set with essential oils for natural skincare", brand: "NaturaGlow", price: 24.99, stock: 35 },
  { name: "Black Soap Facial Bar", categorySlug: "beauty-personal-care", description: "Traditional Ghanaian black soap bar with aloe and vitamin E", brand: "NaturaGlow", price: 12.99, stock: 50 },
  { name: "Hair Growth Oil", categorySlug: "beauty-personal-care", description: "Natural hair growth oil with castor, coconut and rosemary", brand: "TressCare", price: 18.99, stock: 45 },
  { name: "Body Butter Whipped", categorySlug: "beauty-personal-care", description: "Rich shea and cocoa butter whipped body cream", brand: "NaturaGlow", price: 16.99, stock: 40 },
  { name: "Essential Oil Diffuser", categorySlug: "beauty-personal-care", description: "Ultrasonic aromatherapy diffuser with LED mood lighting", brand: "AromaZen", price: 29.99, stock: 30 },
  { name: "African Cookbook", categorySlug: "books-media", description: "Traditional African recipes passed down through generations", brand: "Heritage Press", price: 29.99, stock: 100 },
  { name: "Children's African Folktales", categorySlug: "books-media", description: "Illustrated collection of folktales from across Africa", brand: "Heritage Press", price: 19.99, stock: 80 },
  { name: "Photography Coffee Table Book", categorySlug: "books-media", description: "Stunning photography capturing Africa's landscapes and people", brand: "Heritage Press", price: 49.99, stock: 20 },
  { name: "Language Learning Guide", categorySlug: "books-media", description: "Beginner's guide to learning Swahili with audio companion", brand: "LinguaLearn", price: 24.99, stock: 50 },
  { name: "Moringa Powder Supplement", categorySlug: "health-wellness", description: "Organic moringa leaf powder rich in vitamins and minerals", brand: "GreenLife", price: 21.99, stock: 60 },
  { name: "Essential Oil Starter Kit", categorySlug: "health-wellness", description: "Set of 6 pure essential oils for wellness and relaxation", brand: "AromaZen", price: 39.99, stock: 25 },
  { name: "Turmeric Ginger Tea", categorySlug: "health-wellness", description: "Organic turmeric and ginger tea bags for immune support", brand: "GreenLife", price: 14.99, stock: 90 },
  { name: "Posture Corrector Brace", categorySlug: "health-wellness", description: "Adjustable back posture corrector for men and women", brand: "FlexFit", price: 27.99, stock: 35 },
  { name: "Car Phone Mount", categorySlug: "automotive", description: "Universal dashboard phone mount with 360-degree rotation", brand: "DriveGear", price: 18.99, stock: 70 },
  { name: "Microfiber Cleaning Cloth Set", categorySlug: "automotive", description: "Set of 6 premium microfiber cloths for car detailing", brand: "DriveGear", price: 12.99, stock: 100 },
  { name: "Car Air Freshener Pack", categorySlug: "automotive", description: "Set of 3 natural essential oil car air fresheners", brand: "DriveGear", price: 9.99, stock: 120 },
  { name: "USB Car Charger", categorySlug: "automotive", description: "Dual-port 36W fast car charger with LED indicator", brand: "ChargeFast", price: 15.99, stock: 85 },
  { name: "Single-Origin Coffee Beans", categorySlug: "food-beverages", description: "Ethiopian Yirgacheffe single-origin coffee beans 500g", brand: "Kivu Roasters", price: 18.99, stock: 40 },
  { name: "Organic Rooibos Tea", categorySlug: "food-beverages", description: "Premium South African rooibos tea loose leaf 250g", brand: "HeritagePress", price: 12.99, stock: 60 },
  { name: "Dark Chocolate Collection", categorySlug: "food-beverages", description: "Ghanaian single-origin dark chocolate gift box 6 bars", brand: "CacaoDelight", price: 24.99, stock: 35 },
  { name: "Hibiscus Flower Tea", categorySlug: "food-beverages", description: "Dried organic hibiscus flowers for zobo tea", brand: "GreenLife", price: 8.99, stock: 80 },
  { name: "Mixed Nuts & Seeds Pack", categorySlug: "food-beverages", description: "Roasted cashews, almonds, and pumpkin seeds 400g", brand: "GreenLife", price: 14.99, stock: 55 },
  { name: "Organic Baby Onesie Set", categorySlug: "baby-kids", description: "Set of 3 organic cotton onesies with African print designs", brand: "TinyTot", price: 34.99, stock: 30 },
  { name: "Wooden Puzzle Set", categorySlug: "baby-kids", description: "African animal-shaped wooden puzzles for toddlers", brand: "TinyTot", price: 22.99, stock: 45 },
  { name: "Baby Mobile", categorySlug: "baby-kids", description: "Handcrafted felt animal mobile for nursery", brand: "TinyTot", price: 28.99, stock: 20 },
  { name: "Storybook Collection", categorySlug: "baby-kids", description: "Set of 4 African children's board books", brand: "Heritage Press", price: 32.99, stock: 35 },
  { name: "Natural Pet Shampoo", categorySlug: "pet-supplies", description: "Organic oatmeal and aloe vera dog shampoo 500ml", brand: "PawCare", price: 16.99, stock: 40 },
  { name: "Pet Grooming Brush", categorySlug: "pet-supplies", description: "Self-cleaning slicker brush for dogs and cats", brand: "PawCare", price: 14.99, stock: 55 },
  { name: "Cat Toy Variety Pack", categorySlug: "pet-supplies", description: "Set of 6 interactive cat toys with catnip", brand: "PawCare", price: 19.99, stock: 65 },
];

async function main() {
  console.log("🌱 Seeding database...\n");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const vendorPassword = await bcrypt.hash("vendor123", 10);
  const customerPassword = await bcrypt.hash("customer123", 10);

  // Note: update (not just create) enforces the role/password/name even if the
  // account already exists, so the three test accounts always match these creds.
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@exobe.africa" },
    update: { name: "Admin", password: adminPassword, role: "admin" },
    create: { name: "Admin", email: "admin@exobe.africa", password: adminPassword, role: "admin" },
  });
  console.log(`✓ Admin user: ${adminUser.email} (${adminUser.role})`);

  const vendorUser = await prisma.user.upsert({
    where: { email: "vendor@exobe.africa" },
    update: { name: "Vendor One", password: vendorPassword, role: "vendor" },
    create: { name: "Vendor One", email: "vendor@exobe.africa", password: vendorPassword, role: "vendor" },
  });
  console.log(`✓ Vendor user: ${vendorUser.email} (${vendorUser.role})`);

  const customerUser = await prisma.user.upsert({
    where: { email: "customer@exobe.africa" },
    update: { name: "Customer", password: customerPassword, role: "customer" },
    create: { name: "Customer", email: "customer@exobe.africa", password: customerPassword, role: "customer" },
  });
  console.log(`✓ Customer user: ${customerUser.email} (${customerUser.role})`);

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: { name: cat.name, slug: cat.slug, description: cat.description },
    });
    categoryMap.set(cat.slug, record.id);
  }
  console.log(`✓ ${categories.length} categories`);

  const shop = await prisma.shop.upsert({
    where: { ownerId: vendorUser.id },
    update: {},
    create: {
      ownerId: vendorUser.id,
      name: "Vendor One Shop",
      slug: "vendor-one-shop",
      description: "Quality products from across Africa",
      contactEmail: "vendor@exobe.africa",
      contactPhone: "+27 12 345 6789",
      address: "123 Main Street, Johannesburg, South Africa",
      isVerified: true,
    },
  });
  console.log(`✓ Shop: ${shop.name}`);

  let createdCount = 0;
  for (let i = 0; i < productsData.length; i++) {
    const p = productsData[i];
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) {
      console.warn(`  ⚠ Category "${p.categorySlug}" not found, skipping ${p.name}`);
      continue;
    }

    const seed = i + 1;
    const images = [
      `https://picsum.photos/seed/prod${seed}/640/640`,
      `https://picsum.photos/seed/prod${seed}b/640/640`,
    ];
    const slug = slugify(p.name);

    const product = await prisma.product.upsert({
      where: { slug },
      update: { name: p.name, categoryId, description: p.description, brand: p.brand, images, stock: p.stock },
      create: { name: p.name, slug, categoryId, description: p.description, brand: p.brand, images, stock: p.stock },
    });

    await prisma.vendorProduct.upsert({
      where: { shopId_productId: { shopId: shop.id, productId: product.id } },
      update: { price: p.price, stock: p.stock, isActive: true },
      create: { shopId: shop.id, productId: product.id, userId: vendorUser.id, price: p.price, stock: p.stock, isActive: true },
    });

    createdCount++;
  }

  console.log(`✓ ${createdCount} products with vendor listings`);
  console.log("\n🎉 Seeding complete!");
  console.log("\n--- Test Accounts ---");
  console.log("Admin:     admin@exobe.africa / admin123");
  console.log("Vendor:    vendor@exobe.africa / vendor123");
  console.log("Customer:  customer@exobe.africa / customer123");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
