import { db, initDb } from "./db.js";

async function clearShopProducts() {
  console.log("🧹 Deleting products for shop 'centely' / 'Centely'...");
  await initDb();

  // Find shop matching 'centely'
  const shopRs = await db.execute({
    sql: "SELECT id, name FROM shops WHERE LOWER(name) LIKE '%centely%'",
  });

  if (shopRs.rows.length === 0) {
    console.log("⚠️ Toko dengan nama 'centely' tidak ditemukan di SQLite.");
    return;
  }

  for (const shop of shopRs.rows) {
    console.log(`Deleting products for shop: ${shop.name} (${shop.id})`);
    
    // Find all products for this shop
    const prodRs = await db.execute({
      sql: "SELECT id FROM products WHERE shop_id = ?",
      args: [shop.id],
    });

    for (const p of prodRs.rows) {
      await db.execute({ sql: "DELETE FROM product_images WHERE product_id = ?", args: [p.id] });
      await db.execute({ sql: "DELETE FROM product_categories WHERE product_id = ?", args: [p.id] });

      const varRs = await db.execute({ sql: "SELECT id FROM product_variants WHERE product_id = ?", args: [p.id] });
      for (const v of varRs.rows) {
        await db.execute({ sql: "DELETE FROM variant_colors WHERE variant_id = ?", args: [v.id] });
      }

      await db.execute({ sql: "DELETE FROM product_variants WHERE product_id = ?", args: [p.id] });
      await db.execute({ sql: "DELETE FROM products WHERE id = ?", args: [p.id] });
    }
  }

  console.log("✅ Berhasil menghapus semua produk untuk toko centely!");
}

clearShopProducts().catch(console.error);
