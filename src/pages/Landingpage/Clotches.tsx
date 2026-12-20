import React ,{useEffect,useState}  from "react";
import Slider from "react-slick";
import { supabase } from "@/libs/supabase";
import {promo} from '@/data/index';
import CardList from '@/components/Landingpage/CardList';
import SliderEvent from "@/components/Landingpage/ui/Event";
import Brands from "@/components/Landingpage/ui/Brands";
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
// DIMENSI YANG MEMPENGARUHI SIZE
type ProductDimension = "TOP" | "BOT" | "SHO" | "DRS" | "BAG";

// SEMUA CATEGORY CODE DI DB
type CategoryCode =
    | ProductDimension
    | "OUT"
    | "GEN"
    | "STY"
    | "MAT";
const promoInfo = [
  { title: "DAFTAR SEKARANG", subtitle: "& DAPATKAN DISKON 10%" },
  { title: "PENGIRIMAN CEPAT", subtitle: "& TEPAT WAKTU" },
  { title: "GARANSI KEPUASAN 100%", subtitle: "SEMUA PRODUKNYA ORI" },
];

const mobileInfoSettings = {
  dots: false,
  arrows: false,
  infinite: true,
  autoplay: true,
  autoplaySpeed: 2500,
  speed: 600,
  slidesToShow: 1,
  slidesToScroll: 1,
};

const Clotches: React.FC = () =>{
    const [products, setProducts] = useState<TCard[]>([]);
    const [loading,setLoading] = useState(true);
    useEffect(() => {
        const fetchProducts = async () => {
        setLoading(true);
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
            .limit(24);

        if (error) {
            console.error("Fetch products error:", error);
            setLoading(false);
            return;
        }

        const mapped: TCard[] = (data as unknown as ProductRow[]).map((p) => {
            const primaryImage =
            p.product_images.find((img) => img.is_primary)?.image_url ||
            "/placeholder.png";

            return {
            id: p.id,
            name: p.name,
            price: p.price,
            oldPrice: p.old_price || undefined,
            discount: p.discount || undefined,
            image: primaryImage,
            category: p.product_categories.map(
            pc => pc.category_codes.code.trim().toUpperCase() as CategoryCode
            ),
            rating: 4.8, 
            sold: 12,    
            };
        });

        setProducts(mapped);
        setLoading(false);
        };

        fetchProducts();
    }, []);
    const sliderSettings = {
        dots: false,
        infinite: true,
        speed: 800,
        slidesToShow: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        cssEase: "ease-in-out",
        pauseOnHover: true,
        pauseOnFocus: true,
    };
    return(
    <div>
        <hr className="h-[1px] bg-gray-300 border-0 rounded" />
        <div className="bg-promo py-6">
            <div className="container mx-auto overflow-hidden px-3 pb-2 sm:px-4">
                <Slider {...sliderSettings}>
                {promo.map((data, index) => (
                    <div key={data.id} className="px-1">
                    <div
                        className="grid min-h-[200px] grid-cols-2 items-center overflow-hidden rounded-xl sm:min-h-[280px] md:min-h-[340px] lg:min-h-[380px]"
                        style={{
                        backgroundImage: `url(${data.background || ""})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        }}
                    >
                       {/* INDEX 0 */}
                        {index === 0 ? (
                        <>
                            <div className="z-10 flex min-w-0 flex-col justify-center gap-1 pl-4 pr-2 text-left text-white sm:pl-8 md:pl-14 lg:pl-20">
                            <h1 className="font-pacifico text-[11px] sm:text-sm md:text-base">
                                {data.subtitle}
                            </h1>
                            <h1 className="font-playfair text-xl leading-tight sm:text-3xl md:text-5xl lg:text-6xl">
                                {data.title}
                            </h1>
                            <h1 className="font-calistoga text-sm font-bold sm:text-2xl md:text-3xl lg:text-4xl">
                                {data.title2}
                            </h1>
                            </div>

                            <div className="flex items-center justify-center p-3 sm:p-6 md:p-8">
                            <img
                                src={data.img}
                                alt="Promo"
                                className="h-auto max-h-[130px] w-auto max-w-full object-contain drop-shadow-lg sm:max-h-[210px] md:max-h-[270px] lg:max-h-[320px]"
                            />
                            </div>
                        </>
                        ) : index === 1 ? (
                        <div className="relative col-span-2 flex items-center justify-center p-3 sm:p-6">
                            <img
                            src={data.img}
                            alt="Promo"
                            className="h-auto max-h-[140px] w-auto max-w-[85%] object-contain drop-shadow-lg sm:max-h-[220px] md:max-h-[280px] lg:max-h-[340px]"
                            />
                            <button
                            type="button"
                            className="absolute bottom-3 right-3 rounded-lg border border-black/20 bg-black/70 px-3 py-1.5 text-[10px] font-semibold text-white sm:bottom-6 sm:right-8 sm:px-4 sm:py-2 sm:text-xs md:bottom-10 md:right-14 md:text-sm"
                            >
                            {data.title}
                            </button>
                        </div>
                        ) : null}
                    </div>
                    </div>
                ))}
                </Slider>
                <div className="mt-3 hidden flex-wrap items-center justify-center gap-x-8 gap-y-2 px-2 md:flex lg:gap-x-16 xl:gap-x-28">
                {promoInfo.map((item, idx) => (
                    <div
                    key={idx}
                    className="text-center font-sans text-xs"
                    >
                    <p className="font-semibold">{item.title}</p>
                    <span>{item.subtitle}</span>
                    </div>
                ))}
                </div>
                <div className="mt-2 md:hidden">
                <Slider {...mobileInfoSettings}>
                    {promoInfo.map((item, idx) => (
                    <div key={idx}>
                        <div className="px-4 text-center font-sans text-xs">
                        <p className="font-semibold tracking-wide">
                            {item.title}
                        </p>
                        <span className="text-[11px] text-gray-700">
                            {item.subtitle}
                        </span>
                        </div>
                    </div>
                    ))}
                </Slider>
                </div>
            </div>
        </div>
        <CardList 
            data={products} 
            title="FOR YOU" 
            subtitle="FEATURED ITEM" 
            filterCategory="TOP"
            loading={loading}
        />
        <SliderEvent/>
        <CardList
            data={products}
            filterCategory="TOP"
            loading={loading}
        />
        <Brands/>
    </div>
    );
};
export default Clotches;