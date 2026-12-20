import { useSearchParams } from "react-router-dom";
import type { AccountTab } from "@/types/types";
import Overview from "./sections/Overview";
import Orders from "./sections/Orders";
import Wishlist from "./sections/Wishlist";
import Vouchers from "./sections/Vouchers";
import Addresses from "./sections/Addresses";
import ProfileSecurity from "./sections/ProfileSecurity";

const VALID_TABS: AccountTab[] = [
  "ringkasan",
  "pesanan",
  "wishlist",
  "voucher",
  "alamat",
  "profil",
];

const AccountPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") as AccountTab | null;
  const activeTab: AccountTab =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : "ringkasan";

  const setActiveTab = (tab: AccountTab) => {
    if (tab === "ringkasan") {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  return (
    <div className="pb-10">
      {activeTab === "ringkasan" && <Overview onNavigate={setActiveTab} />}
      {activeTab === "pesanan" && <Orders />}
      {activeTab === "wishlist" && <Wishlist />}
      {activeTab === "voucher" && <Vouchers />}
      {activeTab === "alamat" && <Addresses />}
      {activeTab === "profil" && <ProfileSecurity />}
    </div>
  );
};

export default AccountPage;
