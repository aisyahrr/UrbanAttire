import express from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { InValue } from "@libsql/client";
import { db, initDb } from "./db.js";
import crypto from "crypto";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const JWT_SECRET = process.env.JWT_SECRET || "urban_attire_sqlite_secret_key";

// Pastikan tabel & migrasi siap sebelum request pertama diproses.
// Promise disimpan agar init hanya berjalan sekali per instance/serverless.
let dbReady: Promise<void> | null = null;

const ensureDbReady = () => {
  if (!dbReady) {
    dbReady = initDb().catch((err) => {
      dbReady = null;
      throw err;
    });
  }
  return dbReady;
};

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await ensureDbReady();
    next();
  } catch (err) {
    next(err);
  }
});

// Auth Middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return next();

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (!err) req.user = user;
    next();
  });
}

app.use(authenticateToken);

// ================= AUTH ROUTES =================
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, options } = req.body;
    const userId = crypto.randomUUID();
    const hash = await bcrypt.hash(password, 10);

    await db.execute({
      sql: "INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)",
      args: [userId, email, hash],
    });

    const token = jwt.sign({ sub: userId, email }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      data: {
        user: { id: userId, email },
        session: { access_token: token },
      },
      error: null,
    });
  } catch (err: any) {
    console.error("REGISTER ERROR:", err);
    res.json({ data: null, error: { message: err.message } });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const rs = await db.execute({
      sql: "SELECT * FROM users WHERE email = ?",
      args: [email],
    });
    const user = rs.rows[0];
    if (!user) {
      return res.json({ data: null, error: { message: "Invalid login credentials" } });
    }

    const valid = await bcrypt.compare(password, String(user.password_hash));
    if (!valid) {
      return res.json({ data: null, error: { message: "Invalid login credentials" } });
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      data: {
        user: { id: user.id, email: user.email },
        session: { access_token: token },
      },
      error: null,
    });
  } catch (err: any) {
    res.json({ data: null, error: { message: err.message } });
  }
});

app.get("/api/auth/me", async (req: any, res) => {
  if (!req.user) return res.json({ data: { user: null }, error: null });
  res.json({
    data: { user: { id: req.user.sub, email: req.user.email } },
    error: null,
  });
});

// ================= STORAGE ROUTES =================
app.post("/api/storage", async (req, res) => {
  try {
    const { bucket, path, dataUrl } = req.body;
    const key = `${bucket}/${path}`;
    const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
    const mime = matches ? matches[1] : "image/jpeg";
    const data = matches ? matches[2] : dataUrl;

    await db.execute({
      sql: "INSERT OR REPLACE INTO files (key, mime, data) VALUES (?, ?, ?)",
      args: [key, mime, data],
    });

    res.json({ data: { path: key }, error: null });
  } catch (err: any) {
    res.json({ data: null, error: { message: err.message } });
  }
});

app.get(/\/api\/storage\/([^/]+)\/(.*)/, async (req, res) => {
  try {
    const bucket = req.params[0];
    const path = req.params[1];
    const key = `${bucket}/${path}`;
    const rs = await db.execute({
      sql: "SELECT mime, data FROM files WHERE key = ?",
      args: [key],
    });
    const file = rs.rows[0];
    if (!file) return res.status(404).send("Not found");

    const buf = Buffer.from(String(file.data), "base64");
    res.setHeader("Content-Type", String(file.mime));
    res.send(buf);
  } catch (err: any) {
    res.status(500).send(err.message);
  }
});

// ================= REST PROXY ROUTES =================
app.all("/api/rest/:table", async (req: any, res) => {
  const table = req.params.table;
  const method = req.method;

  try {
    if (method === "GET") {
      const { select, eq, in: inFilter, order, limit, single } = req.query;

      // Special handling for products with full nested relations
      if (table === "products") {
        let sql = "SELECT * FROM products WHERE 1=1";
        const args: any[] = [];

        if (eq) {
          // eq format: col:val or parsed from query
          try {
            const parsed = typeof eq === "string" ? JSON.parse(eq) : eq;
            for (const [col, val] of Object.entries(parsed)) {
              sql += ` AND ${col} = ?`;
              args.push(val);
            }
          } catch {
            // simple col=val
          }
        }

        if (order) {
          const [col, dir] = String(order).split(".");
          sql += ` ORDER BY ${col} ${dir === "desc" ? "DESC" : "ASC"}`;
        }

        if (limit) {
          sql += ` LIMIT ?`;
          args.push(Number(limit));
        }

        const prodRs = await db.execute({ sql, args });
        const products = [];

        for (const p of prodRs.rows) {
          // Images
          const imgRs = await db.execute({
            sql: "SELECT image_url, is_primary FROM product_images WHERE product_id = ?",
            args: [p.id],
          });
          const images = imgRs.rows.map(i => ({
            image_url: i.image_url,
            is_primary: Boolean(i.is_primary),
            url: i.image_url,
          }));

          // Categories
          const catRs = await db.execute({
            sql: `SELECT c.id, c.code, c.category FROM product_categories pc JOIN category_codes c ON pc.category_id = c.id WHERE pc.product_id = ?`,
            args: [p.id],
          });
          const categories = catRs.rows.map(c => ({
            category_codes: {
              id: c.id,
              code: c.code,
              category: c.category,
            },
          }));

          // Variants
          const varRs = await db.execute({
            sql: "SELECT id, size, sku, stock, price FROM product_variants WHERE product_id = ?",
            args: [p.id],
          });
          const variants = [];
          for (const v of varRs.rows) {
            const colRs = await db.execute({
              sql: "SELECT color FROM variant_colors WHERE variant_id = ?",
              args: [v.id],
            });
            variants.push({
              id: v.id,
              size: v.size,
              sku: v.sku,
              stock: v.stock,
              price: v.price ?? p.price,
              variant_colors: colRs.rows.map(c => ({ color: c.color })),
            });
          }

          // Shop
          const shopRs = await db.execute({
            sql: "SELECT id, name, logo, code, owner_id FROM shops WHERE id = ?",
            args: [p.shop_id],
          });
          const shop = shopRs.rows[0] || null;

          products.push({
            ...p,
            is_active: Boolean(p.is_active),
            product_images: images,
            product_categories: categories,
            product_variants: variants,
            shop,
          });
        }

        if (single === "1" || single === "true") {
          return res.json({ data: products[0] || null, error: products[0] ? null : { message: "Not found" } });
        }
        return res.json({ data: products, error: null });
      }

      // cart_items special select with nested product_variants -> product -> images, colors
      if (table === "cart_items") {
        let sql = "SELECT * FROM cart_items WHERE 1=1";
        const args: any[] = [];
        if (eq) {
          try {
            const parsed = typeof eq === "string" ? JSON.parse(eq) : eq;
            for (const [col, val] of Object.entries(parsed)) {
              sql += ` AND ${col} = ?`;
              args.push(val);
            }
          } catch {}
        }
        const itemsRs = await db.execute({ sql, args });
        const items = [];
        for (const item of itemsRs.rows) {
          const varRs = await db.execute({
            sql: "SELECT * FROM product_variants WHERE id = ?",
            args: [item.variant_id],
          });
          const v = varRs.rows[0];
          let productObj = null;
          let colors = [];
          if (v) {
            const pRs = await db.execute({
              sql: "SELECT * FROM products WHERE id = ?",
              args: [v.product_id],
            });
            const p = pRs.rows[0];
            if (p) {
              const imgRs = await db.execute({
                sql: "SELECT image_url FROM product_images WHERE product_id = ?",
                args: [p.id],
              });
              productObj = {
                id: p.id,
                name: p.name,
                product_images: imgRs.rows.map(i => ({ url: i.image_url })),
              };
            }
            const cRs = await db.execute({
              sql: "SELECT color FROM variant_colors WHERE variant_id = ?",
              args: [v.id],
            });
            colors = cRs.rows.map(c => ({ color: c.color }));
          }

          items.push({
            ...item,
            product_variants: v ? {
              id: v.id,
              size: v.size,
              stock: v.stock,
              price: v.price ?? item.price,
              product: productObj,
              variant_colors: colors,
            } : null,
          });
        }
        if (single === "1" || single === "true") {
          return res.json({ data: items[0] || null, error: null });
        }
        return res.json({ data: items, error: null });
      }

      // Generic GET
      let sql = `SELECT * FROM ${table} WHERE 1=1`;
      const args: any[] = [];
      if (eq) {
        try {
          const parsed = typeof eq === "string" ? JSON.parse(eq) : eq;
          for (const [col, val] of Object.entries(parsed)) {
            sql += ` AND ${col} = ?`;
            args.push(val);
          }
        } catch {}
      }
      if (inFilter) {
        try {
          const parsed = typeof inFilter === "string" ? JSON.parse(inFilter) : inFilter;
          for (const [col, vals] of Object.entries(parsed)) {
            if (Array.isArray(vals) && vals.length > 0) {
              const placeholders = vals.map(() => "?").join(",");
              sql += ` AND ${col} IN (${placeholders})`;
              args.push(...vals);
            }
          }
        } catch {}
      }
      if (order) {
        const [col, dir] = String(order).split(".");
        sql += ` ORDER BY ${col} ${dir === "desc" ? "DESC" : "ASC"}`;
      }
      if (limit) {
        sql += ` LIMIT ?`;
        args.push(Number(limit));
      }

      const rs = await db.execute({ sql, args });
      if (single === "1" || single === "true") {
        return res.json({ data: rs.rows[0] || null, error: null });
      }
      return res.json({ data: rs.rows, error: null });
    }

    if (method === "POST") {
      const payload = req.body;
      const rows = Array.isArray(payload) ? payload : [payload];
      const inserted = [];

      for (const row of rows) {
        if (!row.id) {
          row.id = crypto.randomUUID();
        }
        if (table === "products" && !row.code_product) {
          row.code_product = "PRD-" + Math.floor(1000 + Math.random() * 9000);
        }

        const keys = Object.keys(row);
        const values = Object.values(row) as InValue[];
        const placeholders = keys.map(() => "?").join(",");
        const sql = `INSERT INTO ${table} (${keys.join(",")}) VALUES (${placeholders})`;

        await db.execute({ sql, args: values });
        inserted.push(row);
      }

      const singleResult = !Array.isArray(payload);
      return res.json({
        data: singleResult ? inserted[0] : inserted,
        error: null,
      });
    }

    if (method === "PATCH") {
      const payload = req.body;
      const { eq } = req.query;
      let sql = `UPDATE ${table} SET `;
      const keys = Object.keys(payload);
      const values = Object.values(payload);
      sql += keys.map(k => `${k} = ?`).join(", ");
      sql += " WHERE 1=1";
      const args: any[] = [...values];

      if (eq) {
        try {
          const parsed = typeof eq === "string" ? JSON.parse(eq) : eq;
          for (const [col, val] of Object.entries(parsed)) {
            sql += ` AND ${col} = ?`;
            args.push(val);
          }
        } catch {}
      }

      await db.execute({ sql, args });
      return res.json({ data: payload, error: null });
    }

    if (method === "DELETE") {
      const { eq } = req.query;
      let sql = `DELETE FROM ${table} WHERE 1=1`;
      const args: any[] = [];
      if (eq) {
        try {
          const parsed = typeof eq === "string" ? JSON.parse(eq) : eq;
          for (const [col, val] of Object.entries(parsed)) {
            sql += ` AND ${col} = ?`;
            args.push(val);
          }
        } catch {}
      }
      await db.execute({ sql, args });
      return res.json({ data: null, error: null });
    }

    res.status(405).json({ error: "Method not allowed" });
  } catch (err: any) {
    console.error(`REST error on ${table}:`, err);
    res.json({ data: null, error: { message: err.message } });
  }
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  void next;
  console.error("SERVER ERROR:", err);
  res.status(500).json({
    data: null,
    error: {
      message: err instanceof Error ? err.message : "Internal server error",
    },
  });
});

export default app;
