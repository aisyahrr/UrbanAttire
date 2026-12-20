import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaBoxOpen,
  FaFire,
  FaSearch,
  FaSlidersH,
} from "react-icons/fa";
import Card from "@/components/Landingpage/ui/Card";
import {
  POPULAR_SEARCHES,
  fetchActiveProducts,
  getProductCategoryLabels,
  matchesProduct,
} from "@/utils/products";
import { addRecentSearch } from "@/utils/searchHistory";
import type { TCard } from "@/types/types";

type SortKey = "relevant" | "cheapest" | "expensive" | "discount";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "relevant", label: "Relevan" },
  { key: "cheapest", label: "Harga Terendah" },
  { key: "expensive", label: "Harga Tertinggi" },
  { key: "discount", label: "Diskon Terbesar" },
];

export default function SearchResults() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  const [products, setProducts] = useState<TCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<SortKey>("relevant");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchActiveProducts(100);
        if (active) setProducts(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat produk"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (query) addRecentSearch(query);
    setActiveCategory("all");
  }, [query]);

  const searchedProducts = useMemo(
    () => products.filter((product) => matchesProduct(product, query)),
    [products, query]
  );

  const categoryOptions = useMemo(() => {
    const labels = new Set<string>();
    searchedProducts.forEach((product) => {
      getProductCategoryLabels(product).forEach((label) => labels.add(label));
    });
    return ["all", ...Array.from(labels)];
  }, [searchedProducts]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return searchedProducts;
    return searchedProducts.filter((product) =>
      getProductCategoryLabels(product).includes(activeCategory)
    );
  }, [activeCategory, searchedProducts]);

  const sortedProducts = useMemo(() => {
    const items = [...filteredProducts];
    const normalizedQuery = query.toLowerCase();

    switch (sort) {
      case "cheapest":
        return items.sort((a, b) => a.price - b.price);
      case "expensive":
        return items.sort((a, b) => b.price - a.price);
      case "discount":
        return items.sort(
          (a, b) => Number(b.discount ?? 0) - Number(a.discount ?? 0)
        );
      case "relevant":
      default:
        return items.sort((a, b) => {
          const rank = (product: TCard) => {
            const name = product.name.toLowerCase();
            if (!normalizedQuery) return 0;
            if (name === normalizedQuery) return 0;
            if (name.startsWith(normalizedQuery)) return 1;
            if (name.includes(normalizedQuery)) return 2;
            return 3;
          };
          return rank(a) - rank(b);
        });
    }
  }, [filteredProducts, query, sort]);

  const handlePopularSearch = (term: string) => {
    setSearchParams({ q: term });
  };

  return (
    <div className="min-h-[70vh] bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-gray-100 bg-gradient-to-r from-brandblue/15 via-white to-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brandblue transition hover:gap-2"
            >
              <FaArrowLeft size={10} />
              Kembali ke Beranda
            </button>
            <h1 className="font-poppins text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              {query ? (
                <>
                  Hasil pencarian untuk{" "}
                  <span className="text-brandblue">“{query}”</span>
                </>
              ) : (
                "Cari Produk Urban' Attire"
              )}
            </h1>
            <p className="mt-1.5 text-sm text-gray-500">
              {loading
                ? "Mencari produk terbaik untukmu..."
                : error
                ? error
                : query
                ? `${sortedProducts.length} produk ditemukan`
                : "Temukan gaya favoritmu dari koleksi terbaru kami."}
            </p>
          </div>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brandblue/10 text-brandblue">
            <FaSearch size={20} />
          </span>
        </div>

        {!query && (
          <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-900">
              <FaFire className="text-orange-500" />
              Pencarian Populer
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handlePopularSearch(term)}
                  className="rounded-full border border-gray-200 bg-gray-50 px-4 py-1.5 text-xs font-medium text-gray-600 transition hover:border-brandblue hover:bg-brandblue/5 hover:text-brandblue"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && searchedProducts.length > 0 && (
          <div className="mb-5 space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {categoryOptions.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-brandblue bg-brandblue text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-600 hover:border-brandblue/40 hover:text-brandblue"
                    }`}
                  >
                    {category === "all" ? "Semua" : category}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-gray-500">
                Menampilkan{" "}
                <span className="font-semibold text-gray-800">
                  {sortedProducts.length}
                </span>{" "}
                produk
              </p>
              <label className="flex items-center gap-2 text-xs text-gray-500">
                <FaSlidersH size={11} />
                Urutkan
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 outline-none transition focus:border-brandblue focus:ring-2 focus:ring-brandblue/20"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl bg-white p-3 shadow"
              >
                <div className="h-40 rounded-xl bg-gray-100 sm:h-44" />
                <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
                <div className="mt-2 h-4 w-1/2 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50/50 px-6 py-14 text-center">
            <p className="text-sm font-semibold text-gray-900">
              Gagal memuat produk
            </p>
            <p className="max-w-md text-xs text-gray-500">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-1 rounded-xl bg-brandblue px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary"
            >
              Coba Lagi
            </button>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
            <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brandblue/10 text-brandblue">
              <FaBoxOpen size={24} />
            </span>
            <h2 className="font-poppins text-lg font-bold text-gray-900">
              {query
                ? "Produk tidak ditemukan"
                : "Belum ada produk tersedia"}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-gray-500">
              {query
                ? `Maaf, produk untuk “${query}” belum tersedia. Coba kata kunci lain atau pilih pencarian populer di bawah ini.`
                : "Produk akan segera hadir. Sementara itu, lihat kategori lain di toko kami."}
            </p>
            {query && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handlePopularSearch(term)}
                    className="rounded-full border border-gray-200 bg-gray-50 px-4 py-1.5 text-xs font-medium text-gray-600 transition hover:border-brandblue hover:bg-brandblue/5 hover:text-brandblue"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => navigate("/Clotches")}
              className="mt-5 rounded-xl bg-brandblue px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
            >
              Lihat Semua Produk
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {sortedProducts.map((item) => (
              <div key={item.id} className="flex justify-center">
                <Card item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
