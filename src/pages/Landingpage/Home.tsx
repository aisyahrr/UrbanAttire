import React from "react";
import Slider from "react-slick";
import {slider} from '../../data/index';
import Trending from '../../components/Landingpage/Trending';
import Sale from '../../components/Landingpage/Sale';
import CardList from '../../components/Landingpage/CardList';
import { supabase } from "@/libs/supabase";
import type { TCard } from "@/types/types";
import { useEffect, useState } from "react";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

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
const infoBoxes = [
    { title: "DAFTAR SEKARANG", subtitle: "& DAPATKAN DISKON 10%" },
    { title: "PENGIRIMAN CEPAT", subtitle: "& TEPAT WAKTU" },
    { title: "GARANSI KEPUASAN 100%", subtitle: "SEMUA PRODUKNYA ORI" },
];

const Home: React.FC = () => {
    const [index, setIndex] = useState(0);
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

    //slider
    const sliderSettings = {
        dots: true,
        infinite: true,
        speed: 1000,
        slidesToShow: 1,
        autoplay: true,
        autoplaySpeed: 1000,
        cssEase: "ease-in-out",
        pauseOnHover: true,
        pauseOnFocus: true,
    };

    useEffect(() => {
        const interval = setInterval(() => {
        setIndex((prev) => (prev + 1) % infoBoxes.length);
        }, 3000);

        return () => clearInterval(interval);
    }, []);
    
    
    return(
        <>
            <div>
                {/* Promo Section */}
                <div className="bg-primary text-black w-full">
                    {/* MOBILE */}
                    <div className="md:hidden text-center py-2 text-xs">
                        <p className="font-semibold">
                        {infoBoxes[index].title}
                        </p>
                        <span>{infoBoxes[index].subtitle}</span>
                    </div>

                    {/* DESKTOP */}
                    <div className="hidden flex-wrap justify-center gap-x-10 gap-y-2 px-4 py-3 md:flex lg:gap-x-32">
                        {infoBoxes.map((item, i) => (
                        <div key={i} className="text-center text-xs">
                            <p className="font-semibold">{item.title}</p>
                            <span>{item.subtitle}</span>
                        </div>
                        ))}
                    </div>
                </div>
                {/* Slider Desktop */}
                <div className="hidden lg:block mt-4">
                    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
                        <Slider {...sliderSettings}>
                            {slider.map((data) => (
                            <div key={data.id}>
                                <div
                                className="grid h-[460px] xl:h-[500px] rounded-2xl mx-2 my-4 xl:mx-4 xl:my-6 grid-cols-2 overflow-hidden"
                                style={{
                                    backgroundImage: `url(${data.background || ""})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                }}
                                >
                                {/* Text Content */}
                                <div className="flex relative flex-col justify-center items-center z-10 gap-3 px-6 py-10 text-center">
                                    <h1 className="font-pacifico text-xl xl:text-3xl text-white">
                                    {data.subtitle}
                                    </h1>
                                    <h1 className="uppercase font-pangolin font-bold text-5xl xl:text-6xl 2xl:text-[100px] text-slate-100 tracking-wider">
                                    {data.title}
                                    </h1>
                                    <h1 className="font-pangolin text-xl xl:text-3xl text-gray-300">
                                    {data.title2}
                                    </h1>
                                    <button className="text-sm xl:text-base font-semibold font-sans h-[42px] xl:h-[45px] px-6 rounded-3xl bg-transparent border-2 border-white/50 backdrop-blur-[20px] shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:text-brandblue dark:border-white text-white">
                                    Shop Now
                                    </button>
                                </div>

                                {/* Image Content */}
                                <div className="flex justify-center items-center relative min-w-0">
                                    <img
                                    src={data.img}
                                    alt="Slider Image"
                                    className="w-[220px] xl:w-[300px] max-h-[85%] object-contain drop-shadow-[-8px_4px_6px_rgba(0,0,0,.4)] -rotate-12"
                                    />
                                </div>
                                </div>
                            </div>
                            ))}
                        </Slider>
                    </div>
                </div>
                {/* Slider Mobile & Tablet */}
                <div className="block lg:hidden mt-4">
                    <div className="mx-auto w-full max-w-3xl px-3 sm:px-6">
                        <Slider {...sliderSettings}>
                            {slider.map((data) => (
                            <div key={data.id}>
                                {/* CARD */}
                                <div
                                className="
                                    relative
                                    h-[240px] sm:h-[300px] md:h-[360px]
                                    rounded-2xl
                                    mx-2 my-2
                                    flex items-center justify-center
                                    overflow-hidden
                                "
                                style={{
                                    backgroundImage: `url(${data.background || ""})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                }}
                                >

                                {/* TEXT CONTENT */}
                                <div className="relative z-10 flex flex-col items-center text-center gap-2 px-4">
                                    <h1 className="font-pacifico absolute -top-6 left-2 text-white text-[10px] sm:text-xs">
                                    {data.subtitle}
                                    </h1>
                                    <h1 className="uppercase font-pangolin font-bold text-[34px] sm:text-5xl md:text-6xl text-slate-100 tracking-widest">
                                    {data.title}
                                    </h1>
                                    <h1 className="absolute text-right font-pangolin -bottom-8 right-2 text-sm md:text-base text-gray-300">
                                    {data.title2}
                                    </h1>
                                </div>

                                {/* IMAGE CONTENT */}
                                <img
                                    src={data.img}
                                    alt="Slider Image"
                                    className="
                                    absolute
                                    w-[200px] sm:w-[240px] md:w-[280px]
                                    object-contain
                                    drop-shadow-[-8px_4px_6px_rgba(0,0,0,.4)]
                                    -rotate-12
                                    z-20
                                    pointer-events-none
                                    "
                                />
                                </div>
                            </div>
                            ))}
                        </Slider>
                    </div>
                </div>

                <Trending/>
                <Sale/>
                <CardList
                data={products}
                title="FOR YOU"
                subtitle="FEATURED ITEM"
                filterCategory="all"
                loading={loading}
                />

            </div>
        </>
    );
};

export default Home;