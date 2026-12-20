import { data } from "@/data/index";
import { useNavigate } from "react-router-dom";
import { MdKeyboardArrowRight } from "react-icons/md";

const Trending: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="py-3 md:py-5">
      <div className="container mx-auto px-4 md:px-6">
        <h2 className="bg-gradient-to-r from-brandblue to-blue-900 bg-clip-text pb-5 pt-7 text-center text-xl font-bold text-transparent lg:text-2xl">
          Trending Now
        </h2>

        {/* Mobile & tablet: horizontal lookbook */}
        <div className="scrollbar-hide flex gap-3 overflow-x-auto px-4 pb-2 md:hidden">
          {data.map(({ imageUrl }, index) => (
            <div
              key={index}
              className="h-48 w-64 shrink-0 overflow-hidden rounded-xl sm:h-60 sm:w-80"
            >
              <img
                src={imageUrl}
                alt={`Trending ${index + 1}`}
                className="h-full w-full object-cover transition duration-500 hover:scale-110"
              />
            </div>
          ))}
        </div>

        {/* Desktop mosaic */}
        <div
          className="hidden gap-3 px-0 lg:gap-4 md:grid"
          style={{
            gridTemplateColumns: "repeat(4, 1fr)",
            gridTemplateRows: "repeat(3, auto)",
            gridAutoRows: "minmax(50px, 1fr)",
          }}
        >
          {data.map(({ imageUrl, column, row }, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg"
              style={{
                gridColumn: column,
                gridRow: row,
              }}
            >
              <img
                src={imageUrl}
                alt={`Trending ${index + 1}`}
                className="h-full w-full object-cover transition-all duration-500 hover:rotate-3 hover:scale-110"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => navigate("/Clotches")}
          className="flex items-center justify-center py-4 text-xs font-semibold text-black transition hover:text-brandblue md:py-5 md:text-base"
        >
          Lihat Semua
          <MdKeyboardArrowRight className="h-auto w-5" />
        </button>
      </div>
    </div>
  );
};

export default Trending;
