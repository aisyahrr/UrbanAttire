import { useState } from "react";
import Sidebar from "@/components/Landingpage/DashboardClient/Sidebar";
import Header from "@/components/Landingpage/DashboardClient/Header";
import Footer from "@/components/Landingpage/Footer";
import { Outlet } from "react-router-dom";

export default function DashboardClient() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-clip bg-background font-poppins text-gray-900">
      <div className="px-5 py-5 md:px-20">
        <Header onMenuClick={() => setOpen(true)} />
      </div>

      <div className="flex flex-col gap-6 px-5 pb-12 md:flex-row md:px-20">
        <Sidebar open={open} onClose={() => setOpen(false)} />

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>

      <Footer />
    </div>
  );
}
