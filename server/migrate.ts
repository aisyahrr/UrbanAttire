import fs from "node:fs";
import path from "node:path";
import type { Client, InValue } from "@libsql/client";
import { createClient } from "@libsql/client";
import { db, initDb } from "./db.js";

const targetUrl = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
const localDbPath = path.resolve(process.env.LOCAL_DB_PATH || "local.db");
const fresh = process.argv.includes("--fresh");

const TABLE_ORDER = [
  "users",
  "profiles",
  "shops",
  "category_codes",
  "products",
  "product_images",
  "product_categories",
  "product_variants",
  "variant_colors",
  "carts",
  "cart_items",
  "orders",
  "order_items",
  "files",
];

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

async function getTables(client: Client): Promise<string[]> {
  const result = await client.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
  );
  return result.rows.map((row) => String(row.name));
}

async function getColumns(client: Client, table: string): Promise<string[]> {
  const result = await client.execute(`PRAGMA table_info(${quote(table)})`);
  return result.rows.map((row) => String(row.name));
}

async function getPrimaryKey(client: Client, table: string): Promise<string[]> {
  const result = await client.execute(`PRAGMA table_info(${quote(table)})`);
  return result.rows
    .filter((row) => Number(row.pk) > 0)
    .sort((a, b) => Number(a.pk) - Number(b.pk))
    .map((row) => String(row.name));
}

async function run() {
  if (!targetUrl) fail("TURSO_DATABASE_URL belum diset di .env");
  if (!authToken) fail("TURSO_AUTH_TOKEN belum diset di .env");
  if (!/^(libsql|https?):\/\//.test(targetUrl)) {
    fail("TURSO_DATABASE_URL harus URL Turso (libsql://... atau https://...)");
  }
  if (!fs.existsSync(localDbPath)) {
    fail(`File database lokal tidak ditemukan: ${localDbPath}`);
  }

  const sourceUrl = `file:${localDbPath.replace(/\\/g, "/")}`;
  const source = createClient({ url: sourceUrl });

  console.log(`Sumber : ${localDbPath}`);
  console.log(`Target : ${targetUrl}`);
  console.log(`Mode   : ${fresh ? "--fresh (data target dikosongkan dulu)" : "upsert (update jika data sudah ada)"}`);

  await initDb();

  const sourceTables = await getTables(source);
  const targetTables = new Set(await getTables(db));
  const orderedTables = [
    ...TABLE_ORDER.filter((table) => sourceTables.includes(table)),
    ...sourceTables.filter((table) => !TABLE_ORDER.includes(table)).sort(),
  ];
  const tables = orderedTables.filter((table) => targetTables.has(table));
  const skipped = orderedTables.filter((table) => !targetTables.has(table));

  if (skipped.length > 0) {
    console.warn(`Lewati tabel yang tidak ada di target: ${skipped.join(", ")}`);
  }

  if (fresh) {
    for (const table of [...tables].reverse()) {
      await db.execute(`DELETE FROM ${quote(table)}`);
    }
  }

  for (const table of tables) {
    const sourceColumns = await getColumns(source, table);
    const targetColumns = new Set(await getColumns(db, table));
    const columns = sourceColumns.filter((column) => targetColumns.has(column));
    const ignored = sourceColumns.filter((column) => !targetColumns.has(column));

    if (ignored.length > 0) {
      console.warn(`${table}: kolom dilewati karena tidak ada di target: ${ignored.join(", ")}`);
    }
    if (columns.length === 0) continue;

    const primaryKey = (await getPrimaryKey(db, table)).filter((column) =>
      columns.includes(column)
    );
    const updateColumns = columns.filter((column) => !primaryKey.includes(column));
    const columnList = columns.map(quote).join(", ");
    const placeholders = columns.map(() => "?").join(", ");

    let conflictClause = "";
    if (primaryKey.length > 0) {
      const conflictTarget = primaryKey.map(quote).join(", ");
      conflictClause =
        updateColumns.length > 0
          ? `ON CONFLICT (${conflictTarget}) DO UPDATE SET ${updateColumns
              .map((column) => `${quote(column)} = excluded.${quote(column)}`)
              .join(", ")}`
          : `ON CONFLICT (${conflictTarget}) DO NOTHING`;
    }

    const insertSql = `${primaryKey.length > 0 ? "INSERT INTO" : "INSERT OR REPLACE INTO"} ${quote(table)} (${columnList}) VALUES (${placeholders}) ${conflictClause}`;

    const rows = await source.execute(`SELECT ${columnList} FROM ${quote(table)}`);
    for (const row of rows.rows) {
      const args = columns.map(
        (column) => (row[column] ?? null) as InValue
      );
      await db.execute({ sql: insertSql, args });
    }

    const total = await db.execute(`SELECT COUNT(*) as total FROM ${quote(table)}`);
    console.log(`${table}: ${rows.rows.length} baris → target ${total.rows[0].total} baris`);
  }

  console.log("Migrasi selesai.");
}

try {
  await run();
  process.exit(0);
} catch (error) {
  console.error("Migrasi gagal:", error);
  process.exit(1);
}
