import React from "react";
import type { TCard } from "../../../types/types";
import { useNavigate } from "react-router-dom";

type Props = {
  item: TCard;
};

const Card: React.FC<Props> = ({ item }) => {
  const logoUrl = "/image/Vector.png";
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/Details/${item.id}`);
  };

  return (
    <div
      className="
        mx-auto flex h-full w-full flex-col
        max-w-[190px] sm:max-w-[200px] md:max-w-[230px]
        rounded-xl sm:rounded-2xl overflow-hidden
        shadow bg-white cursor-pointer
        transition-transform duration-200 hover:scale-[1.02]
      "
      onClick={handleClick}
    >

      <img
        src={item.image}
        alt={item.name}
        className="w-full h-28 sm:h-40 md:h-44 shrink-0 object-cover bg-gray-200"
      />

      <div className="flex flex-1 flex-col p-2 sm:px-4 sm:py-3 bg-gray-100">
        <h2
          title={item.name}
          className="
            truncate
            text-[11px] leading-4 sm:text-base sm:leading-normal
            font-semibold text-gray-800
          "
        >
          {item.name}
        </h2>
        <div className="mt-1 sm:mt-2">
          <h3 className="
            text-xs sm:text-base md:text-lg
            font-bold text-gray-900
          ">
            Rp. {item.price.toLocaleString("id-ID")}
          </h3>
          <div className="flex min-h-[14px] sm:min-h-[20px] flex-wrap items-center gap-x-1 sm:gap-x-2">
            {item.oldPrice && (
              <span className="text-[10px] sm:text-sm text-gray-500 line-through">
                Rp. {item.oldPrice.toLocaleString("id-ID")}
              </span>
            )}

            {item.discount && (
              <span className="text-[10px] sm:text-sm text-red-600 font-bold">
                {item.discount}%
              </span>
            )}
          </div>
        </div>

        <div className="mt-1 flex min-h-[14px] sm:min-h-[20px] items-center gap-1 min-w-0 text-[10px] sm:text-sm text-gray-600">
          {(item.rating || item.sold) && (
            <>
              <img src={logoUrl} alt="rating icon" className="w-2.5 h-2.5 sm:w-4 sm:h-4 shrink-0" />
              {item.rating && <span className="font-semibold shrink-0">{item.rating}</span>}
              {item.sold && <span className="truncate">| {item.sold}rb+ terjual</span>}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Card;
