import { menuLinks } from "@/data/index";
import { useLocation, useNavigate, NavLink } from "react-router-dom";
import { BsHandbag } from "react-icons/bs";
import { FaChevronRight, FaFire, FaHistory, FaTimes } from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import CartDropdown from "./ui/CartDropdown";

import {
    faSearch,
    faBars,
    faTimes,
    faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/libs/supabase";
import { mergeGuestCartToDB } from "@/utils/MergeGuestCartToDB";
import {
    POPULAR_SEARCHES,
    fetchActiveProducts,
    matchesProduct,
} from "@/utils/products";
import {
    addRecentSearch,
    clearRecentSearches,
    getRecentSearches,
    removeRecentSearch,
} from "@/utils/searchHistory";
import { formatRupiah } from "@/utils/format";
import type { TCard } from "@/types/types";

type UserAuth = {
    id: string;
    role: "buyer" | "seller";
    username: string;
    avatar: string | null;
};

type ShopInfo = {
    name: string;
    logo: string | null;
};


const NavbarUrban: React.FC = () => {
    const like = "/image/heart.png";
    const line = "/image/line.png";

    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [openProfile, setOpenProfile] = useState(false);
    const [user, setUser] = useState<UserAuth | null>(null);
    const [shop, setShop] = useState<ShopInfo | null>(null);
    const { cart } = useCart();
    const [openCart, setOpenCart] = useState(false);

    const searchBoxRef = useRef<HTMLDivElement>(null);
    const searchProductsRequested = useRef(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [showSearchPanel, setShowSearchPanel] = useState(false);
    const [searchProducts, setSearchProducts] = useState<TCard[]>([]);
    const [loadingSearchProducts, setLoadingSearchProducts] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>(() =>
        getRecentSearches()
    );

    const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);

    useEffect(() => {
    if (location.pathname === "/search") {
        const q = new URLSearchParams(location.search).get("q") ?? "";
        setSearchQuery(q);
    }
    }, [location.pathname, location.search]);

    useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
        if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
        ) {
        setShowSearchPanel(false);
        }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") setShowSearchPanel(false);
    };
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
        document.removeEventListener("mousedown", handleMouseDown);
        document.removeEventListener("keydown", handleKeyDown);
    };
    }, []);

    // profile and shop
    useEffect(() => {
    const fetchUserAndShop = async () => {
        const {
        data: { user: authUser },
        } = await supabase.auth.getUser();

        if (!authUser) {
        setUser(null);
        setShop(null);
        return;
        }

        const { data: profile } = await supabase
        .from("profiles")
        .select("username, avatar, role")
        .eq("id", authUser.id)
        .single();

        if (!profile) return;

        setUser({
        id: authUser.id,
        role: profile.role,
        username: profile.username || "User",
        avatar: profile.avatar || null,
        });

        if (profile.role === "seller") {
        const { data: shop } = await supabase
            .from("shops")
            .select("name, logo")
            .eq("owner_id", authUser.id)
            .single();

        setShop(shop ?? null);
        } else {
        setShop(null);
        }
    };

    fetchUserAndShop();

    // realtime update login/logout
    const {
        data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
        fetchUserAndShop();
    });

    return () => subscription.unsubscribe();
    }, []);
    useEffect(() => {
    if (!user?.id) return;

    mergeGuestCartToDB(user.id).catch(console.error);
    }, [user?.id]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        navigate("/");
    };

    const ensureSearchProducts = async () => {
        if (searchProductsRequested.current) return;
        searchProductsRequested.current = true;
        setLoadingSearchProducts(true);
        try {
            const data = await fetchActiveProducts(100);
            setSearchProducts(data);
        } catch (err) {
            console.error("Gagal memuat produk untuk pencarian:", err);
            searchProductsRequested.current = false;
        } finally {
            setLoadingSearchProducts(false);
        }
    };

    const goToSearch = (term: string) => {
        const trimmed = term.trim();
        if (!trimmed) {
            setShowSearchPanel(true);
            ensureSearchProducts();
            return;
        }
        setRecentSearches(addRecentSearch(trimmed));
        setSearchQuery(trimmed);
        setShowSearchPanel(false);
        setIsOpen(false);
        navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    };

    const handleSearchSubmit = (event: FormEvent) => {
        event.preventDefault();
        goToSearch(searchQuery);
    };

    const handleSuggestionClick = (item: TCard) => {
        const trimmed = searchQuery.trim();
        if (trimmed) setRecentSearches(addRecentSearch(trimmed));
        setShowSearchPanel(false);
        setIsOpen(false);
        navigate(`/Details/${item.id}`);
    };

    const handleRemoveRecent = (term: string) => {
        setRecentSearches(removeRecentSearch(term));
    };

    const handleClearRecent = () => {
        clearRecentSearches();
        setRecentSearches([]);
    };

    const searchTerm = searchQuery.trim();
    const matchedSuggestions = searchTerm
        ? searchProducts
            .filter((product) => matchesProduct(product, searchTerm))
            .slice(0, 5)
        : [];

    return (
        <div className="w-full bg-white">
        {/* Top Bar */}
        <div className="hidden md:flex justify-between mx-14 my-4 px-5 font-roboto font-semibold">
            <div className="flex gap-6 text-sm">
            <h1>Store Location</h1>
            <h1>Help & Contact Us</h1>
            </div>
            <div className="flex gap-2">
                <div className="relative">
                <button
                    onClick={() => setOpenCart(prev => !prev)}
                    className="relative"
                >
                    <BsHandbag className="text-xl" />

                    {totalQty > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                        {totalQty}
                    </span>
                    )}
                </button>

                {openCart && (
                    <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-300 rounded-xl shadow-lg z-50">
                    <CartDropdown />
                    </div>
                )}
                </div>
                <img src={line} alt="line" className="h-5 w-auto" />
                <h1 className="flex gap-3 text-sm">
                    Wishlist
                    <img src={like} alt="like" className="h-5 w-auto" />
                </h1>
            </div>
        </div>

        {/* Logo + Search + Auth Buttons */}
        <div className="mx-4 flex flex-wrap items-center justify-between gap-2 px-0 pb-3 pt-3 sm:mx-6 md:mx-14 lg:flex-nowrap lg:px-5">
            <h1
            className="order-1 font-pacifico lg:text-[23px] text-[18px] text-brandblue cursor-pointer shrink-0"
            onClick={() => navigate("/")}
            >
            Urban’ Attire
            </h1>

            {/* Search */}
            <div className="order-3 flex w-full min-w-0 items-center justify-center gap-3 lg:order-2 lg:w-auto lg:flex-1">
            <h1 className="hidden shrink-0 lg:block font-roboto items-center text-[20px] pt-1">
                Kategori
            </h1>
            <div ref={searchBoxRef} className="relative w-full min-w-0 lg:max-w-[660px]">
                <form
                onSubmit={handleSearchSubmit}
                className="flex h-10 w-full items-center rounded-xl border border-gray-100 bg-gray-50/50"
                >
                <button type="submit" aria-label="Cari produk" className="pl-3 text-gray-400 transition hover:text-brandblue">
                    <FontAwesomeIcon icon={faSearch} />
                </button>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setShowSearchPanel(true);
                    ensureSearchProducts();
                    }}
                    onFocus={() => {
                    setShowSearchPanel(true);
                    ensureSearchProducts();
                    }}
                    onClick={() => setShowSearchPanel(true)}
                    placeholder="Cari di Urban Attire..."
                    className="ml-2 w-full min-w-0 bg-transparent px-1 pr-2 text-sm focus:outline-none placeholder:text-gray-400 placeholder:text-sm"
                />
                {searchQuery && (
                    <button
                    type="button"
                    aria-label="Hapus kata kunci"
                    onClick={() => setSearchQuery("")}
                    className="mr-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-600"
                    >
                    <FaTimes size={11} />
                    </button>
                )}
                </form>

                {showSearchPanel && (
                <div className="absolute left-1/2 top-[calc(100%+8px)] z-[70] w-[calc(100vw-2rem)] -translate-x-1/2 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl sm:w-full">
                    {searchTerm === "" ? (
                    <div className="max-h-[70vh] overflow-y-auto p-4">
                        {recentSearches.length > 0 && (
                        <div className="mb-4">
                            <div className="mb-2 flex items-center justify-between">
                            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-gray-400">
                                <FaHistory size={11} />
                                Pencarian Terakhir
                            </p>
                            <button
                                type="button"
                                onClick={handleClearRecent}
                                className="text-[11px] font-medium text-gray-400 transition hover:text-red-500"
                            >
                                Hapus Semua
                            </button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                            {recentSearches.map((term) => (
                                <span
                                key={term}
                                className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 py-1 pl-3 pr-1.5 text-xs text-gray-600 transition hover:border-brandblue hover:text-brandblue"
                                >
                                <button
                                    type="button"
                                    onClick={() => goToSearch(term)}
                                    className="max-w-[150px] truncate"
                                >
                                    {term}
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Hapus ${term}`}
                                    onClick={() => handleRemoveRecent(term)}
                                    className="flex h-4 w-4 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-600"
                                >
                                    <FaTimes size={8} />
                                </button>
                                </span>
                            ))}
                            </div>
                        </div>
                        )}
                        <div>
                        <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-gray-400">
                            <FaFire size={11} className="text-orange-500" />
                            Pencarian Populer
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {POPULAR_SEARCHES.map((term) => (
                            <button
                                key={term}
                                type="button"
                                onClick={() => goToSearch(term)}
                                className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:border-brandblue hover:bg-brandblue/5 hover:text-brandblue"
                            >
                                {term}
                            </button>
                            ))}
                        </div>
                        </div>
                    </div>
                    ) : (
                    <div className="max-h-[70vh] overflow-y-auto">
                        {loadingSearchProducts ? (
                        <div className="p-4 text-center text-xs text-gray-500">
                            Mencari produk...
                        </div>
                        ) : matchedSuggestions.length > 0 ? (
                        <>
                            <p className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-gray-400">
                            Saran Produk
                            </p>
                            <ul>
                            {matchedSuggestions.map((item) => (
                                <li key={item.id}>
                                <button
                                    type="button"
                                    onClick={() => handleSuggestionClick(item)}
                                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-gray-50"
                                >
                                    <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-11 w-11 shrink-0 rounded-lg bg-gray-100 object-cover"
                                    />
                                    <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-gray-800">
                                        {item.name}
                                    </span>
                                    <span className="mt-0.5 block text-xs font-semibold text-brandblue">
                                        {formatRupiah(item.price)}
                                    </span>
                                    </span>
                                    <FaChevronRight size={10} className="shrink-0 text-gray-300" />
                                </button>
                                </li>
                            ))}
                            </ul>
                            <button
                            type="button"
                            onClick={() => goToSearch(searchQuery)}
                            className="flex w-full items-center justify-center gap-1.5 border-t border-gray-100 bg-gray-50/60 px-4 py-2.5 text-xs font-semibold text-brandblue transition hover:bg-brandblue/5"
                            >
                            Lihat semua hasil untuk “{searchTerm}”
                            <FaChevronRight size={9} />
                            </button>
                        </>
                        ) : (
                        <div className="p-4 text-center">
                            <p className="text-sm font-medium text-gray-700">
                            Tidak ada saran produk
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                            Tekan Enter untuk mencari “{searchTerm}”
                            </p>
                        </div>
                        )}
                    </div>
                    )}
                </div>
                )}
            </div>
            </div>

            {/* AUTH DESKTOP (UI TIDAK BERUBAH) */}
            <div className="order-2 hidden shrink-0 items-center gap-2 relative md:flex lg:order-3 lg:ml-4 xl:ml-7">
            {!user ? (
                <>
                <button
                    className="h-9 w-20 border rounded-md border-brandblue"
                    onClick={() => navigate("/login")}
                >
                    <h1 className="text-lg font-semibold text-brandblue">
                    Masuk
                    </h1>
                </button>
                <button
                    className="h-9 w-20 rounded-md bg-brandblue"
                    onClick={() => navigate("/register")}
                >
                    <h1 className="text-lg font-semibold text-white">
                    Daftar
                    </h1>
                </button>
                </>
            ) : (
                <div className="relative">
                <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setOpenProfile(!openProfile)}
                >
                <div className="h-9 w-9 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                    {user?.role === "seller" ? (
                    shop?.logo ? (
                        <img
                        src={shop.logo}
                        alt={shop.name}
                        className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="font-semibold text-white bg-brandblue w-full h-full flex items-center justify-center">
                        {shop?.name?.charAt(0).toUpperCase() ?? "S"}
                        </span>
                    )
                    ) : user?.avatar ? (
                    <img
                        src={user.avatar}
                        alt={user.username}
                        className="w-full h-full object-cover"
                    />
                    ) : (
                    <span className="font-semibold text-white bg-brandblue w-full h-full flex items-center justify-center">
                        {user?.username.charAt(0).toUpperCase()}
                    </span>
                    )}
                </div>

                <span className="text-sm font-medium">
                    {user?.role === "seller"
                    ? shop?.name ?? "My Shop"
                    : user?.username}
                </span>

                <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`transition-transform duration-200 ${
                    openProfile ? "rotate-180" : "rotate-0"
                    }`}
                />
                </div>

                {openProfile && (
                    <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-100 rounded-2xl shadow-lg z-50 overflow-hidden">
                    <button className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm transition"
                    onClick={() => navigate(`/Beranda`)}
                    >
                        Profile
                    </button>
                    {user.role === "seller" && (
                        <button
                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                        onClick={() => navigate("/dashboard")}
                        >
                        Dashboard
                        </button>
                    )}
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                    </div>
                )}
                </div>
            )}
            </div>

            {/* Hamburger */}
            <button
            className="order-2 block shrink-0 text-2xl text-brandblue md:hidden"
            onClick={() => setIsOpen(!isOpen)}
            >
            <FontAwesomeIcon icon={faBars} />
            </button>
        </div>

        {isOpen && (
            <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setIsOpen(false)}
            />
        )}

        {/* Navigation Links */}
        <div
            className={`${
            isOpen ? "right-0 z-50" : "-right-full"
            } fixed top-0 h-full w-[250px] overflow-y-auto bg-white py-3 shadow-md transition-all md:static md:h-auto md:w-auto md:overflow-visible md:py-0 md:shadow-none`}
        >
            <div className="flex justify-between md:hidden mx-5 pt-3">
                <h1 className="font-pacifico text-brandblue">Urban’ Attire</h1>
                <button
                    className="text-red-600 p-1 rounded-md"
                    onClick={() => setIsOpen(false)}
                >
                    <FontAwesomeIcon icon={faTimes} />
                </button>
            </div>

            <ul className="flex flex-col md:flex-row justify-start items-start md:justify-center gap-6 md:gap-10 p-6 font-semibold">
            {menuLinks.map((data) => (
                <li key={data.id}>
                <NavLink
                    to={data.path}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                    `nav ${isActive ? "active" : ""}`
                    }
                >
                    {data.name}
                </NavLink>
                </li>
                ))}
                <hr className="md:hidden border border-gray-300 w-full " />
                {/* Wishlist */}
                <li className="md:hidden">
                <button
                    className="flex items-center gap-3 text-sm font-medium"
                    onClick={() => {
                    navigate("/wishlist");
                    setIsOpen(false);
                    }}
                >
                    <h1 className="flex gap-3 text-sm">
                        <img src={like} alt="like" className="h-5 w-auto" />
                        Wishlist
                    </h1>
                </button>
                </li>

                {/* Cart */}
                <li className="md:hidden">
                <button
                    className="flex items-center gap-3 text-sm font-medium"
                    onClick={() => {
                    navigate("/Cart");
                    setIsOpen(false);
                    }}
                >
                    <BsHandbag className="text-xl" /> Cart
                    {totalQty > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {totalQty}
                    </span>
                    )}
                </button>
                </li>
            {/* AUTH MOBILE */}
            <div className="w-full flex flex-col gap-2 mt-5 md:hidden">
                {!user ? (
                <>
                    <button
                    className="h-9 w-full border rounded-md border-brandblue"
                    onClick={() => navigate("/login")}
                    >
                    Masuk
                    </button>
                    <button
                    className="h-9 w-full rounded-md bg-brandblue text-white"
                    onClick={() => navigate("/register")}
                    >
                    Daftar
                    </button>
                </>
                ) : (
                <div className="relative">
                <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setOpenProfile(!openProfile)}
                >
                <div className="h-9 w-9 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                    {user?.role === "seller" ? (
                    shop?.logo ? (
                        <img
                        src={shop.logo}
                        alt={shop.name}
                        className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="font-semibold text-white bg-brandblue w-full h-full flex items-center justify-center">
                        {shop?.name?.charAt(0).toUpperCase() ?? "S"}
                        </span>
                    )
                    ) : user?.avatar ? (
                    <img
                        src={user.avatar}
                        alt={user.username}
                        className="w-full h-full object-cover"
                    />
                    ) : (
                    <span className="font-semibold text-white bg-brandblue w-full h-full flex items-center justify-center">
                        {user?.username.charAt(0).toUpperCase()}
                    </span>
                    )}
                </div>

                <span className="text-sm font-medium">
                    {user?.role === "seller"
                    ? shop?.name ?? "My Shop"
                    : user?.username}
                </span>

                <FontAwesomeIcon
                    icon={faChevronDown}
                    className={`transition-transform duration-200 ${
                    openProfile ? "rotate-180" : "rotate-0"
                    }`}
                />
                </div>

                {openProfile && (
                    <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded shadow z-50">
                    <button className="w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={() => navigate(`/Beranda`)}
                    >
                        Profile
                    </button>
                    {user.role === "seller" && (
                        <button
                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                        onClick={() => navigate("/dashboard")}
                        >
                        Dashboard
                        </button>
                    )}
                    <button
                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                    </div>
                )}
                </div>
                )}
            </div>
            </ul>
        </div>
        
        </div>
    );
};

export default NavbarUrban;
