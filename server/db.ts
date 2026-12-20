import { createClient as createWebClient } from "@libsql/client/web";
import type { Client, InStatement, InValue, ResultSet } from "@libsql/client";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.TURSO_DATABASE_URL || "file:local.db";
const authToken = process.env.TURSO_AUTH_TOKEN;

let clientPromise: Promise<Client> | null = null;

async function createClient(): Promise<Client> {
  if (url.startsWith("file:")) {
    if (process.env.VERCEL) {
      throw new Error("TURSO_DATABASE_URL belum diset di Vercel. Tambahkan TURSO_DATABASE_URL dan TURSO_AUTH_TOKEN.");
    }
    const moduleName = "@libsql/client/node";
    const { createClient: createNodeClient } = (await import(moduleName)) as typeof import("@libsql/client/node");
    return createNodeClient({ url, authToken });
  }
  return createWebClient({ url, authToken });
}

function getClient(): Promise<Client> {
  if (!clientPromise) {
    clientPromise = createClient();
  }
  return clientPromise;
}

export const db = {
  async execute(stmt: InStatement | string, args?: InValue[]): Promise<ResultSet> {
    const client = await getClient();
    if (typeof stmt === "string") {
      return client.execute(stmt, args);
    }
    return client.execute(stmt);
  },
} as unknown as Client;

async function ensureColumn(table: string, column: string, definition: string) {
  const info = await db.execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((row) => String(row.name) === column);
  if (!exists) {
    await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      username TEXT,
      role TEXT CHECK(role IN ('buyer', 'seller')) DEFAULT 'buyer',
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS shops (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      name TEXT NOT NULL,
      logo TEXT,
      code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS category_codes (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      category TEXT NOT NULL
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      shop_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      old_price REAL,
      discount REAL,
      primary_category TEXT,
      code_product TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(shop_id) REFERENCES shops(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS product_images (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      image_url TEXT NOT NULL,
      is_primary INTEGER DEFAULT 0,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS product_categories (
      product_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      PRIMARY KEY (product_id, category_id),
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY(category_id) REFERENCES category_codes(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      size TEXT NOT NULL,
      sku TEXT,
      stock INTEGER DEFAULT 0,
      price REAL,
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS variant_colors (
      id TEXT PRIMARY KEY,
      variant_id TEXT NOT NULL,
      color TEXT NOT NULL,
      FOREIGN KEY(variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS carts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      customer_name TEXT,
      phone TEXT,
      address TEXT,
      payment_method TEXT,
      subtotal REAL,
      shipping REAL,
      discount REAL DEFAULT 0,
      total REAL,
      status TEXT DEFAULT 'Pending',
      invoice TEXT,
      courier TEXT,
      tracking_number TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      cart_id TEXT NOT NULL,
      variant_id TEXT NOT NULL,
      product_id TEXT,
      qty INTEGER DEFAULT 1,
      size TEXT,
      color TEXT,
      price REAL,
      UNIQUE(cart_id, variant_id),
      FOREIGN KEY(cart_id) REFERENCES carts(id) ON DELETE CASCADE,
      FOREIGN KEY(variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS files (
      key TEXT PRIMARY KEY,
      mime TEXT,
      data TEXT
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT,
      variant_id TEXT,
      qty INTEGER DEFAULT 1,
      price REAL,
      size TEXT,
      color TEXT,
      name TEXT,
      image TEXT,
      FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  await ensureColumn("orders", "discount", "REAL DEFAULT 0");
  await ensureColumn("orders", "invoice", "TEXT");
  await ensureColumn("orders", "courier", "TEXT");
  await ensureColumn("orders", "tracking_number", "TEXT");
  await ensureColumn("order_items", "name", "TEXT");
  await ensureColumn("order_items", "image", "TEXT");

  await db.execute(`
    CREATE VIEW IF NOT EXISTS product_stock_summary AS
    SELECT product_id, SUM(stock) AS total_stock
    FROM product_variants
    GROUP BY product_id;
  `);

  // Seed default categories if empty
  const cats = await db.execute("SELECT COUNT(*) as count FROM category_codes");
  if (Number(cats.rows[0].count) === 0) {
    const defaults = [
      { id: "cat-top", code: "TOP", category: "Atasan" },
      { id: "cat-bot", code: "BOT", category: "Bawahan" },
      { id: "cat-sho", code: "SHO", category: "Sepatu" },
      { id: "cat-drs", code: "DRS", category: "Dress" },
      { id: "cat-bag", code: "BAG", category: "Tas" },
      { id: "cat-out", code: "OUT", category: "Outerwear" },
      { id: "cat-gen", code: "GEN", category: "General" },
      { id: "cat-sty", code: "STY", category: "Style" },
      { id: "cat-mat", code: "MAT", category: "Material" },
    ];
    for (const c of defaults) {
      await db.execute({
        sql: "INSERT INTO category_codes (id, code, category) VALUES (?, ?, ?)",
        args: [c.id, c.code, c.category],
      });
    }
  }
}
