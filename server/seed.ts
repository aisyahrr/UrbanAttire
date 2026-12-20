import { db, initDb } from "./db.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("🌱 Seeding fashion products to SQLite...");
  await initDb();

  // 1. Create a Merchant User
  const userId = crypto.randomUUID();
  const passwordHash = await bcrypt.hash("password123", 10);
  
  await db.execute({
    sql: "INSERT OR IGNORE INTO users (id, email, password_hash) VALUES (?, ?, ?)",
    args: [userId, "merchant@example.com", passwordHash],
  });

  await db.execute({
    sql: "INSERT OR IGNORE INTO profiles (id, username, role) VALUES (?, ?, ?)",
    args: [userId, "Urban Merchant", "seller"],
  });

  // 2. Create a Shop
  const shopId = crypto.randomUUID();
  await db.execute({
    sql: "INSERT OR IGNORE INTO shops (id, owner_id, name, code) VALUES (?, ?, ?, ?)",
    args: [shopId, userId, "Urban Fashion Store", "URBN01"],
  });

  const products = [
    {
      name: "Urban Oversized T-Shirt",
      desc: "Kaos oversized dengan bahan katun premium 24s. Sangat nyaman untuk gaya kasual harian.",
      price: 149000,
      oldPrice: 199000,
      discount: 25,
      catCode: "TOP",
      img: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80",
      sizes: ["M", "L", "XL"],
      colors: ["BLACK", "WHITE", "NAVY"]
    },
    {
      name: "Slim Fit Chino Khaki",
      desc: "Celana chino slim fit warna khaki. Bahan stretch dan nyaman dipakai seharian.",
      price: 299000,
      oldPrice: 350000,
      discount: 15,
      catCode: "BOT",
      img: "https://images.unsplash.com/photo-1473966968600-fa804b868bb2?w=800&q=80",
      sizes: ["30", "32", "34"],
      colors: ["BROWN", "CREAM"]
    },
    {
      name: "Streetwear Black Hoodie",
      desc: "Hoodie minimalis warna hitam pekat. Cocok untuk cuaca dingin atau berkendara.",
      price: 349000,
      oldPrice: 450000,
      discount: 22,
      catCode: "TOP",
      img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80",
      sizes: ["L", "XL"],
      colors: ["BLACK"]
    },
    {
      name: "White Urban Sneakers",
      desc: "Sepatu sneakers putih bersih dengan desain modern. Alas empuk dan anti-slip.",
      price: 599000,
      oldPrice: 799000,
      discount: 25,
      catCode: "SHO",
      img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80",
      sizes: ["40", "41", "42"],
      colors: ["WHITE"]
    },
    {
      name: "Canvas Daily Backpack",
      desc: "Tas punggung bahan kanvas awet. Muat laptop 14 inch dan banyak kantong.",
      price: 185000,
      oldPrice: 250000,
      discount: 26,
      catCode: "BAG",
      img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
      sizes: ["All Size"],
      colors: ["BROWN", "GRAY"]
    },
    {
      name: "Vintage Denim Jacket",
      desc: "Jaket denim gaya vintage dengan aksen washed. Bahan tebal dan stylish.",
      price: 450000,
      oldPrice: 550000,
      discount: 18,
      catCode: "TOP",
      img: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?w=800&q=80",
      sizes: ["M", "L"],
      colors: ["BLUE"]
    }
  ];

  for (const p of products) {
    const productId = crypto.randomUUID();
    const codeProduct = "URBN-" + Math.floor(1000 + Math.random() * 8999);

    // Get Category ID
    const catRs = await db.execute({
      sql: "SELECT id FROM category_codes WHERE code = ?",
      args: [p.catCode],
    });
    const categoryId = catRs.rows[0]?.id || "cat-gen";

    // Insert Product
    await db.execute({
      sql: `INSERT INTO products (id, shop_id, name, description, price, old_price, discount, primary_category, code_product) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [productId, shopId, p.name, p.desc, p.price, p.oldPrice, p.discount, categoryId, codeProduct],
    });

    // Insert Image
    await db.execute({
      sql: "INSERT INTO product_images (id, product_id, image_url, is_primary) VALUES (?, ?, ?, 1)",
      args: [crypto.randomUUID(), productId, p.img],
    });

    // Insert Category Link
    await db.execute({
      sql: "INSERT INTO product_categories (product_id, category_id) VALUES (?, ?)",
      args: [productId, categoryId],
    });

    // Insert Variants & Colors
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

  console.log("✅ Successfully seeded 6 fashion products!");
  console.log("🔑 Merchant Login: merchant@example.com / password123");
}

seed().catch(console.error);
