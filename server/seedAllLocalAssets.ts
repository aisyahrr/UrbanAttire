import { db, initDb } from "./db.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";

async function seedAllAssets() {
  console.log("🌱 Seeding ALL local asset products with 3 images each...");
  await initDb();

  // Clear existing products to avoid duplicates
  await db.execute("DELETE FROM product_images");
  await db.execute("DELETE FROM product_categories");
  await db.execute("DELETE FROM variant_colors");
  await db.execute("DELETE FROM product_variants");
  await db.execute("DELETE FROM products");

  let userId = crypto.randomUUID();
  const email = "merchant@example.com";
  const passwordHash = await bcrypt.hash("password123", 10);

  const existingUser = await db.execute({
    sql: "SELECT id FROM users WHERE email = ?",
    args: [email],
  });

  if (existingUser.rows.length > 0) {
    userId = String(existingUser.rows[0].id);
  } else {
    await db.execute({
      sql: "INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)",
      args: [userId, email, passwordHash],
    });
    await db.execute({
      sql: "INSERT INTO profiles (id, username, role) VALUES (?, ?, ?)",
      args: [userId, "Urban Merchant", "seller"],
    });
  }

  let shopId = crypto.randomUUID();
  const existingShop = await db.execute({
    sql: "SELECT id FROM shops WHERE owner_id = ?",
    args: [userId],
  });

  if (existingShop.rows.length > 0) {
    shopId = String(existingShop.rows[0].id);
  } else {
    await db.execute({
      sql: "INSERT INTO shops (id, owner_id, name, code) VALUES (?, ?, ?, ?)",
      args: [shopId, userId, "Urban Fashion Store", "URBN01"],
    });
  }

  const rawProducts = [
    // CLOTHES / ATASAN
    {
      name: "Army Jacket Casual",
      desc: "Jaket motif army pria cocok untuk tampilan kekinian, tebal dan nyaman.",
      price: 289000,
      oldPrice: 350000,
      discount: 17,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image1/army_jaket.jpg",
        "/src/assets/image/clotches/image1/brown_jaket.png",
        "/src/assets/image/clotches/image1/jacket_vintage.jpg",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["GREEN", "BLACK"]
    },
    {
      name: "Beast T-Shirt Vintage",
      desc: "Kaos sablon bergaya streetwear vintage dengan potongan oversized.",
      price: 135000,
      oldPrice: 180000,
      discount: 25,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image1/beast_tshirts.png",
        "/src/assets/image/clotches/image1/tshirts_vintage_oversized.jpg",
        "/src/assets/image/clotches/image1/white.png",
      ],
      sizes: ["S", "M", "L", "XL"],
      colors: ["BLACK", "WHITE"]
    },
    {
      name: "Cropset Hoodie & Jacket",
      desc: "Setelan crop hoodie stylish untuk wanita aktif.",
      price: 245000,
      oldPrice: 310000,
      discount: 21,
      catCode: "DRS",
      images: [
        "/src/assets/image/clotches/image1/cropset.png",
        "/src/assets/image/clotches/image1/crop_jaket.jpg",
        "/src/assets/image/clotches/image2/cropdress.png",
      ],
      sizes: ["S", "M"],
      colors: ["CREAM", "BLACK"]
    },
    {
      name: "Hooded Windproof Jacket",
      desc: "Jaket windbreaker tahan angin cocok untuk kegiatan luar ruangan.",
      price: 320000,
      oldPrice: 420000,
      discount: 24,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image1/hooded_windproof.jpg",
        "/src/assets/image/clotches/image1/jaket_nike.jpg",
        "/src/assets/image/clotches/image1/jaket_black.jpg",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["BLACK", "GRAY"]
    },
    {
      name: "Kemeja Dasi Formal",
      desc: "Kemeja lengan panjang lengkap dengan dasi matching untuk acara resmi.",
      price: 260000,
      oldPrice: 320000,
      discount: 19,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image1/kemeja_dasi.jpg",
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/Kemeja+Dasi.jpg",
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaBlack.jpg",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["WHITE", "BLACK"]
    },
    {
      name: "Knitted Cardigan Premium",
      desc: "Cardigan rajut lembut gaya Korea yang nyaman dipakai sehari-hari.",
      price: 215000,
      oldPrice: 280000,
      discount: 23,
      catCode: "OUT",
      images: [
        "/src/assets/image/clotches/image1/Kknitted_cardigan.jpg",
        "/src/assets/image/clotches/image2/cardiganjens.png",
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/Cardigan.jpg",
      ],
      sizes: ["M", "L"],
      colors: ["CREAM", "BROWN"]
    },
    {
      name: "Nike Sportswear Activewear",
      desc: "Pakaian olahraga pria dengan bahan menyerap keringat dan elastis.",
      price: 299000,
      oldPrice: 399000,
      discount: 25,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image1/nike_sportswear.jpg",
        "/src/assets/image/clotches/image1/setmen.jpg",
        "/src/assets/image/clotches/image2/polomen.png",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["BLUE", "BLACK"]
    },
    {
      name: "Theory Jacket & Coat",
      desc: "Coat bahan tebal elegan untuk tampilan berkelas.",
      price: 480000,
      oldPrice: 600000,
      discount: 20,
      catCode: "OUT",
      images: [
        "/src/assets/image/clotches/image1/theory_jackets_coats.jpg",
        "/src/assets/image/clotches/image1/coats_ jackets.jpg",
        "/src/assets/image/clotches/image1/stunning_luxury.jpg",
      ],
      sizes: ["M", "L"],
      colors: ["BROWN", "BLACK"]
    },
    {
      name: "Dress Capuci Casual",
      desc: "Gaun santai dengan hoodie capuci untuk gaya santai anak muda.",
      price: 195000,
      oldPrice: 250000,
      discount: 22,
      catCode: "DRS",
      images: [
        "/src/assets/image/clotches/image2/dresscapuci.png",
        "/src/assets/image/clotches/image2/dressblack.png",
        "/src/assets/image/clotches/image2/dresscream.png",
      ],
      sizes: ["S", "M", "L"],
      colors: ["CREAM", "BLACK"]
    },
    {
      name: "Kemeja Kotak Flannel",
      desc: "Kemeja flanel bermotif kotak-kotak klasik dengan bahan hangat.",
      price: 185000,
      oldPrice: 230000,
      discount: 20,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image2/kemejakotak.png",
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaVanel.jpg",
        "/src/assets/image/clotches/image2/kemejabelang.png",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["RED", "NAVY"]
    },
    {
      name: "Starboy Oversized Style",
      desc: "Gaya pakaian Starboy trendi bahan halus dan adem.",
      price: 220000,
      oldPrice: 280000,
      discount: 21,
      catCode: "TOP",
      images: [
        "/src/assets/image/clotches/image2/starboy.png",
        "/src/assets/image/clotches/image2/whitered.png",
        "/src/assets/image/clotches/image2/whiteabu.png",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["WHITE", "RED"]
    },

    // SHOES & ACCESSORIES
    {
      name: "Jordan Retro High Shoes",
      desc: "Sepatu sneakers Jordan Retro ikonis dengan bantalan sol tebal dan nyaman.",
      price: 890000,
      oldPrice: 1200000,
      discount: 25,
      catCode: "SHO",
      images: [
        "/src/assets/image/product/sepatuJordan.jpg",
        "/src/assets/image/product/sepatuNike.jpg",
        "/src/assets/image/product/sepatu.jpg",
      ],
      sizes: ["39", "40", "41", "42", "43"],
      colors: ["RED", "WHITE", "BLACK"]
    },
    {
      name: "Nike Casual Sneakers",
      desc: "Sepatu santai bertema modern dari Nike untuk pemakaian sehari-hari.",
      price: 680000,
      oldPrice: 850000,
      discount: 20,
      catCode: "SHO",
      images: [
        "/src/assets/image/product/sepatuNike.jpg",
        "/src/assets/image/product/sepatuJordan.jpg",
        "/src/assets/image/product/sepatu.jpg",
      ],
      sizes: ["40", "41", "42"],
      colors: ["WHITE", "BLUE"]
    },
    {
      name: "Gucci Premium Handbag",
      desc: "Tas wanita kulit bermotif branded dengan kompartemen luas.",
      price: 750000,
      oldPrice: 990000,
      discount: 24,
      catCode: "BAG",
      images: [
        "/src/assets/image/product/TasGucci.jpg",
        "/src/assets/image/product/tasLV.png",
        "/src/assets/image/Slider/Tas.png",
      ],
      sizes: ["All Size"],
      colors: ["BROWN", "BLACK"]
    },
    {
      name: "Rolex Automatic Watch",
      desc: "Jam tangan mewah pria berbahan stainless steel dengan pergerakan otomatis.",
      price: 1250000,
      oldPrice: 1800000,
      discount: 30,
      catCode: "GEN",
      images: [
        "/src/assets/image/product/jamrolex.jpg",
        "/src/assets/image/product/jamPutih.png",
        "/src/assets/image/Slider/Jam1.png",
      ],
      sizes: ["All Size"],
      colors: ["BLACK", "WHITE"]
    },

    // KEMEJA MEN COLLECTION
    {
      name: "Kemeja Blazer Cream",
      desc: "Blazer kasual santai warna cream lembut.",
      price: 310000,
      oldPrice: 380000,
      discount: 18,
      catCode: "TOP",
      images: [
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaBlazercream.jpg",
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaBlazerBrown.jpg",
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaBlazerBlack.jpg",
      ],
      sizes: ["M", "L", "XL"],
      colors: ["CREAM", "BROWN"]
    },
    {
      name: "Kemeja Corduroy Cream",
      desc: "Kemeja berbahan corduroy serat timbul bernuansa hangat.",
      price: 240000,
      oldPrice: 300000,
      discount: 20,
      catCode: "TOP",
      images: [
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaCudoryCream.jpg",
        "/src/assets/image/ImgCheckoutClotches/ClotchesMen/Kemejapolosblue.jpg",
        "/src/assets/image/ImgCheckoutClotches/ClotchesMen/kemejapolosgrey.jpg",
      ],
      sizes: ["S", "M", "L", "XL"],
      colors: ["CREAM"]
    },
    {
      name: "Kemeja Vest Style",
      desc: "Kombinasi kemeja dan vest menyatu untuk tampilan preppy style.",
      price: 225000,
      oldPrice: 290000,
      discount: 22,
      catCode: "TOP",
      images: [
        "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaVest.jpg",
        "/src/assets/image/clotches/image2/kemejavest.png",
        "/src/assets/image/clotches/image2/vest.png",
      ],
      sizes: ["M", "L"],
      colors: ["BLACK", "WHITE"]
    }
  ];

  for (const p of rawProducts) {
    const productId = crypto.randomUUID();
    const codeProduct = "URBN-" + Math.floor(1000 + Math.random() * 8999);

    const catRs = await db.execute({
      sql: "SELECT id FROM category_codes WHERE code = ?",
      args: [p.catCode],
    });
    const categoryId = catRs.rows[0]?.id || "cat-gen";

    await db.execute({
      sql: `INSERT INTO products (id, shop_id, name, description, price, old_price, discount, primary_category, code_product) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [productId, shopId, p.name, p.desc, p.price, p.oldPrice, p.discount, categoryId, codeProduct],
    });

    // Insert 3 IMAGES per product
    for (let i = 0; i < p.images.length; i++) {
      await db.execute({
        sql: "INSERT INTO product_images (id, product_id, image_url, is_primary) VALUES (?, ?, ?, ?)",
        args: [crypto.randomUUID(), productId, p.images[i], i === 0 ? 1 : 0],
      });
    }

    // Insert Category Link
    await db.execute({
      sql: "INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)",
      args: [productId, categoryId],
    });

    // Insert Variants
    for (const size of p.sizes) {
      const variantId = crypto.randomUUID();
      await db.execute({
        sql: "INSERT INTO product_variants (id, product_id, size, stock, price, sku) VALUES (?, ?, ?, ?, ?, ?)",
        args: [variantId, productId, size, 40, p.price, `${codeProduct}-${size}`],
      });

      for (const color of p.colors) {
        await db.execute({
          sql: "INSERT INTO variant_colors (id, variant_id, color) VALUES (?, ?, ?)",
          args: [crypto.randomUUID(), variantId, color],
        });
      }
    }
  }

  console.log(`✅ Successfully seeded ${rawProducts.length} products with 3 images each!`);
}

seedAllAssets().catch(console.error);
