import { db, initDb } from "./db.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";

async function seedLocal() {
  console.log("🌱 Seeding fashion products using local assets...");
  await initDb();

  let userId = crypto.randomUUID();
  const email = "merchant@example.com";
  const passwordHash = await bcrypt.hash("password123", 10);
  
  // Check if user already exists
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

  const products = [
    {
      name: "Urban Kemeja Polos Blue",
      desc: "Kemeja pria lengan panjang berkualitas tinggi dengan warna biru elegan.",
      price: 175000,
      oldPrice: 220000,
      discount: 20,
      catCode: "TOP",
      img: "/src/assets/image/ImgCheckoutClotches/ClotchesMen/Kemejapolosblue.jpg",
      sizes: ["S", "M", "L", "XL"],
      colors: ["BLUE", "BLACK"]
    },
    {
      name: "Kemeja Blazer Black",
      desc: "Blazer kasual warna hitam untuk tampilan formal maupun santai.",
      price: 320000,
      oldPrice: 400000,
      discount: 20,
      catCode: "TOP",
      img: "/src/assets/image/ImgCheckoutClotches/KemejaMen/KemejaBlazerBlack.jpg",
      sizes: ["M", "L", "XL"],
      colors: ["BLACK"]
    },
    {
      name: "Sepatu Nike Sport Casual",
      desc: "Sepatu sneakers sporty dengan kenyamanan maksimal untuk aktivitas harian.",
      price: 650000,
      oldPrice: 850000,
      discount: 23,
      catCode: "SHO",
      img: "/src/assets/image/product/sepatuNike.jpg",
      sizes: ["40", "41", "42", "43"],
      colors: ["WHITE", "BLACK"]
    },
    {
      name: "Tas Selempang Kulit Mewah",
      desc: "Tas branded premium dengan bahan kulit sintetis berkualitas tinggi.",
      price: 490000,
      oldPrice: 650000,
      discount: 25,
      catCode: "BAG",
      img: "/src/assets/image/product/TasGucci.jpg",
      sizes: ["All Size"],
      colors: ["BLACK", "BROWN"]
    },
    {
      name: "Jam Tangan Klasik Putih",
      desc: "Jam tangan elegan dengan strap kulit asli dan anti air.",
      price: 275000,
      oldPrice: 350000,
      discount: 21,
      catCode: "GEN",
      img: "/src/assets/image/product/jamPutih.png",
      sizes: ["All Size"],
      colors: ["WHITE", "BLACK"]
    },
    {
      name: "Knit Cardigan Trend",
      desc: "Cardigan rajut lembut dan hangat, cocok dipadupadankan dengan kaos polos.",
      price: 210000,
      oldPrice: 280000,
      discount: 25,
      catCode: "OUT",
      img: "/src/assets/image/ImgCheckoutClotches/KemejaMen/Cardigan.jpg",
      sizes: ["M", "L"],
      colors: ["CREAM", "BROWN"]
    }
  ];

  for (const p of products) {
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

    await db.execute({
      sql: "INSERT INTO product_images (id, product_id, image_url, is_primary) VALUES (?, ?, ?, 1)",
      args: [crypto.randomUUID(), productId, p.img],
    });

    await db.execute({
      sql: "INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)",
      args: [productId, categoryId],
    });

    for (const size of p.sizes) {
      const variantId = crypto.randomUUID();
      await db.execute({
        sql: "INSERT INTO product_variants (id, product_id, size, stock, price, sku) VALUES (?, ?, ?, ?, ?, ?)",
        args: [variantId, productId, size, 50, p.price, `${codeProduct}-${size}`],
      });

      for (const color of p.colors) {
        await db.execute({
          sql: "INSERT INTO variant_colors (id, variant_id, color) VALUES (?, ?, ?)",
          args: [crypto.randomUUID(), variantId, color],
        });
      }
    }
  }

  console.log("✅ Successfully seeded products with local asset images!");
}

seedLocal().catch(console.error);
