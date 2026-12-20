import { supabase } from "@/libs/supabase";
import type { TCard } from "@/types/types";

interface ProductCategoryRow {
  category_codes: {
    id: string;
    code: string;
    category: string;
  };
}

interface ProductRow {
  id: string;
  name: string;
  price: number;
  old_price: number | null;
  discount: string | null;
  product_images: {
    image_url: string;
    is_primary: boolean;
  }[];
  product_categories: ProductCategoryRow[];
}

export const CATEGORY_LABELS: Record<string, string> = {
  TOP: "Atasan",
  BOT: "Bawahan",
  DRS: "Dress",
  OUT: "Outerwear",
  SHO: "Sepatu",
  BAG: "Tas",
  GEN: "Aksesoris",
  STY: "Style",
  MAT: "Material",
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  TOP: ["atasan", "baju", "kaos", "kemeja", "shirt", "hoodie", "cardigan", "blazer", "vest", "cropset", "jacket", "jaket"],
  BOT: ["bawahan", "celana", "pants", "jeans", "rok"],
  DRS: ["dress", "gaun", "terusan"],
  OUT: ["outerwear", "outer", "jaket", "jacket", "coat", "cardigan"],
  SHO: ["sepatu", "shoes", "sneakers", "sandal"],
  BAG: ["tas", "bag", "handbag", "sling"],
  GEN: ["aksesoris", "jam", "tangan", "watch", "arloji", "general"],
  STY: ["style", "gaya"],
  MAT: ["material", "bahan"],
};

export const POPULAR_SEARCHES = [
  "Kemeja",
  "Sneakers",
  "Dress",
  "Tas",
  "Jaket",
  "Jam Tangan",
];

export async function fetchActiveProducts(limit = 100): Promise<TCard[]> {
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      price,
      old_price,
      discount,
      product_images (
        image_url,
        is_primary
      ),
      product_categories (
        category_codes (
          id,
          code,
          category
        )
      )
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message || "Gagal memuat produk");
  }

  const rows = Array.isArray(data) ? (data as unknown as ProductRow[]) : [];

  return rows.map((p) => {
    const primaryImage =
      p.product_images?.find((img) => img.is_primary)?.image_url ||
      "/placeholder.png";

    return {
      id: p.id,
      name: p.name,
      price: p.price,
      oldPrice: p.old_price || undefined,
      discount: p.discount || undefined,
      image: primaryImage,
      category: (p.product_categories ?? []).map((pc) =>
        pc.category_codes.code.trim().toUpperCase()
      ),
      rating: 4.8,
      sold: 12,
    };
  });
}

export function getProductCategoryLabels(product: TCard): string[] {
  return Array.from(
    new Set(product.category.map((code) => CATEGORY_LABELS[code] ?? code))
  );
}

export function matchesProduct(product: TCard, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const terms = trimmed.split(/\s+/).filter(Boolean);
  const keywords = product.category.flatMap(
    (code) => CATEGORY_KEYWORDS[code] ?? []
  );
  const haystack = [
    product.name,
    ...product.category,
    ...getProductCategoryLabels(product),
    ...keywords,
  ]
    .join(" ")
    .toLowerCase();

  return terms.every((term) => haystack.includes(term));
}
