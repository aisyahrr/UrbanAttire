import React, { useState } from "react";
import type { TCard } from "@/types/types";
import Card from "./ui/Card";

type CardListProps = {
  data: TCard[];
  title?: string;
  subtitle?: string;
  loading?: boolean;
  filterCategory?: string;
};

const GRID_CLASS =
  "grid grid-cols-3 gap-2 px-2 py-4 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6";

const CardList: React.FC<CardListProps> = ({
  data,
  title,
  subtitle,
  loading,
  filterCategory,
}) => {
  const [showAll, setShowAll] = useState(false);

  const filteredData =
    !filterCategory || filterCategory === "all"
      ? data
      : data.filter((item) =>
          item.category.some(
            (c) => c.trim().toUpperCase() === filterCategory.toUpperCase()
          )
        );

  const displayedData = showAll
    ? filteredData
    : filteredData.slice(0, 12);

  return (
    <div className="container mx-auto px-3 sm:px-4">
      {title && (
        <h2 className="pt-6 text-center text-xl font-bold sm:pt-8 sm:text-2xl md:pt-10 md:text-3xl">
          {title}
        </h2>
      )}

      {subtitle && (
        <p className="mt-1 text-center text-xs text-gray-500 sm:mt-2 sm:text-sm md:text-base">
          {subtitle}
        </p>
      )}

      {loading && data.length === 0 ? (
        <div className={GRID_CLASS}>
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="mx-auto w-full max-w-[190px] animate-pulse overflow-hidden rounded-2xl bg-white shadow sm:max-w-[200px] md:max-w-[230px]"
            >
              <div className="h-36 bg-gray-100 sm:h-40 md:h-44" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-3/4 rounded bg-gray-100" />
                <div className="h-4 w-1/2 rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : displayedData.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          Produk belum tersedia.
        </p>
      ) : (
        <div className={GRID_CLASS}>
          {displayedData.map((item) => (
            <Card key={item.id} item={item} />
          ))}
        </div>
      )}

      {filteredData.length > 12 && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="rounded-xl border border-brandblue/30 px-5 py-2 text-sm font-semibold text-brandblue transition hover:bg-brandblue hover:text-white"
          >
            {showAll ? "Lihat Lebih Sedikit" : "Lihat Semua"}
          </button>
        </div>
      )}
    </div>
  );
};

export default CardList;
