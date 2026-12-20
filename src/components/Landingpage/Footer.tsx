import React from "react";
const Footer: React.FC = () => {
    return(
    <footer className="mt-10 w-full bg-slate-200 py-5 lg:py-10">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 sm:px-6 lg:grid-cols-5 lg:px-10">
            {/* Hubungi Kami */}
            <div className="col-span-2 flex min-w-0 flex-col gap-4 break-words lg:col-span-1">
              <h1 className="font-sans font-bold">Hubungi Kami</h1>
              <div>
                <h2 className="font-sans font-bold">Jam Operasional</h2>
                <p className="font-normal">Jam 9:00 - 20:00 WIB</p>
              </div>
              <div>
                <h2 className="font-sans font-bold ">Layanan Pengaduan Konsumen</h2>
                <p className="font-normal">
                  PT AA DKK Indonesia / www.urbanattire.id
                </p>
                <p className="font-normal">Call Center: 1500***</p>
                <p className="font-normal">WhatsApp: 0812 8009 ****</p>
                <p className="font-normal">Email: cs@urbanattire.id</p>
              </div>
              <div>
                <h2 className="font-sans font-bold">
                  Direktorat Jenderal Perlindungan Konsumen
                </h2>
                <p className="font-normal">Kementerian Perdagangan RI</p>
                <p className="font-normal">Call Center: 1500***</p>
                <p className="font-normal">WhatsApp: +62853 1111 1010</p>
              </div>
            </div>

            {/* Shopping With Urban Attire */}
            <div className="flex min-w-0 flex-col gap-4 break-words">
              <h1 className="font-sans font-bold ">Shopping With Urban Attire </h1>
              <div>
                <p className="font-normal">Size Guide</p>
                <p className="font-normal">Store Location</p>
              </div>
            </div>

            {/* Customer Care */}
            <div className="flex min-w-0 flex-col gap-4 break-words">
              <h1 className="font-sans font-bold">Customer Care</h1>
              <div>
                <p className="font-normal">Delivery & Returns</p>
                <p className="font-normal">Payment Information</p>
                <p className="font-normal">Help & Contact Us</p>
                <p className="font-normal">Track My Order</p>
                <p className="font-normal">FAQ</p>
              </div>
            </div>

            {/* Information */}
            <div className="flex min-w-0 flex-col gap-4 break-words">
              <h1 className="font-sans font-bold">Information</h1>
              <div>
                <p className="font-normal">Career</p>
                <p className="font-normal">About Us</p>
                <p className="font-normal">Urban Attire Fashion</p>
              </div>
            </div>

            {/* Legal */}
            <div className="flex min-w-0 flex-col gap-4 break-words">
              <h1 className="font-sans font-bold">Legal</h1>
              <div>
                <p className="font-normal">Term & Conditions</p>
                <p className="font-normal">Privacy & Cookies</p>
              </div>
            </div>
          </div>
          <p className="mt-6 px-4 text-center font-sans text-xs text-slate-500 sm:text-sm">
            Copyright © 2024 Urban Attire. All rights reserved.
          </p>
    </footer>
    );
};
export default Footer;