import { useState, type ChangeEvent, type ReactNode } from "react";
import toast from "react-hot-toast";
import {
  FaCamera,
  FaCheck,
  FaCreditCard,
  FaEye,
  FaEyeSlash,
  FaPlus,
  FaShieldAlt,
  FaTrash,
  FaUserCircle,
} from "react-icons/fa";
import {
  customerProfile,
  initialPaymentMethods,
} from "@/data/customerDashboard";
import type { PaymentMethod } from "@/types/customer";
import { getInitials } from "@/utils/format";
import SectionHeader from "@/components/Landingpage/DashboardClient/ui/SectionHeader";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: "male" | "female";
};

const LABEL_CLASS =
  "mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500";

const INPUT_CLASS =
  "w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brandblue focus:ring-2 focus:ring-brandblue/20 disabled:bg-gray-50 disabled:text-gray-500";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className={LABEL_CLASS}>{label}</label>
      {children}
    </div>
  );
}

export default function ProfileSecurity() {
  const [profile, setProfile] = useState<ProfileForm>({
    name: customerProfile.name,
    email: customerProfile.email,
    phone: customerProfile.phone,
    birthDate: customerProfile.birthDate,
    gender: customerProfile.gender,
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    customerProfile.avatar
  );

  const [passwordForm, setPasswordForm] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);

  const [cards, setCards] = useState<PaymentMethod[]>(initialPaymentMethods);
  const [showCardForm, setShowCardForm] = useState(false);
  const [newCard, setNewCard] = useState({
    name: "",
    number: "",
    isDefault: false,
  });

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("File harus berupa gambar");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 5MB");
      return;
    }
    setAvatarPreview(URL.createObjectURL(file));
    toast.success("Foto profil diperbarui");
  };

  const handleSaveProfile = () => {
    if (!profile.name.trim() || !profile.phone.trim()) {
      toast.error("Nama lengkap dan nomor HP wajib diisi");
      return;
    }
    setProfile((prev) => ({
      ...prev,
      name: prev.name.trim(),
      phone: prev.phone.trim(),
    }));
    toast.success("Profil berhasil diperbarui");
  };

  const handleChangePassword = () => {
    if (
      !passwordForm.current ||
      !passwordForm.next ||
      !passwordForm.confirm
    ) {
      toast.error("Mohon lengkapi semua field kata sandi");
      return;
    }
    if (passwordForm.next.length < 8) {
      toast.error("Kata sandi baru minimal 8 karakter");
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      toast.error("Konfirmasi kata sandi tidak cocok");
      return;
    }
    if (passwordForm.next === passwordForm.current) {
      toast.error("Kata sandi baru harus berbeda dari kata sandi saat ini");
      return;
    }
    setPasswordForm({ current: "", next: "", confirm: "" });
    toast.success("Kata sandi berhasil diubah");
  };

  const handleAddCard = () => {
    if (!newCard.name.trim() || !newCard.number.trim()) {
      toast.error("Mohon lengkapi nama dan nomor kartu");
      return;
    }
    const digits = newCard.number.replace(/\D/g, "");
    if (digits.length < 4) {
      toast.error("Nomor kartu minimal 4 digit");
      return;
    }
    const maskedNumber = `**** **** **** ${digits.slice(-4)}`;
    setCards((prev) => {
      const makeDefault = newCard.isDefault || prev.length === 0;
      const updated = makeDefault
        ? prev.map((card) => ({ ...card, isDefault: false }))
        : prev;
      return [
        ...updated,
        {
          id: `pm-${Date.now()}`,
          name: newCard.name.trim(),
          number: maskedNumber,
          isDefault: makeDefault,
        },
      ];
    });
    setNewCard({ name: "", number: "", isDefault: false });
    setShowCardForm(false);
    toast.success("Metode pembayaran berhasil ditambahkan");
  };

  const handleSetDefaultCard = (id: string) => {
    setCards((prev) =>
      prev.map((card) => ({ ...card, isDefault: card.id === id }))
    );
    toast.success("Metode pembayaran utama diperbarui");
  };

  const handleDeleteCard = (id: string) => {
    setCards((prev) => {
      const next = prev.filter((card) => card.id !== id);
      if (next.length > 0 && !next.some((card) => card.isDefault)) {
        return next.map((card, index) =>
          index === 0 ? { ...card, isDefault: true } : card
        );
      }
      return next;
    });
    toast.success("Metode pembayaran berhasil dihapus");
  };

  const passwordType = showPasswords ? "text" : "password";

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profil & Keamanan"
        description="Kelola informasi pribadi, keamanan akun, dan metode pembayaran kamu."
      />

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brandblue/10 text-brandblue">
            <FaUserCircle size={17} />
          </span>
          <div>
            <h3 className="font-poppins text-base font-bold text-gray-900">
              Informasi Profil
            </h3>
            <p className="text-xs text-gray-500">
              Perbarui data diri dan foto profil kamu.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="flex flex-col items-center">
            <div className="group relative h-28 w-28 overflow-hidden rounded-2xl border border-gray-100 bg-gray-100">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brandblue/10 font-poppins text-3xl font-bold text-brandblue">
                  {getInitials(profile.name)}
                </div>
              )}
              <label className="absolute inset-0 flex cursor-pointer items-center justify-center gap-1.5 bg-black/45 opacity-0 transition group-hover:opacity-100">
                <FaCamera className="text-white" size={14} />
                <span className="text-xs font-semibold text-white">Ubah</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </label>
            </div>
            <p className="mt-2.5 text-center text-[11px] text-gray-400">
              JPG atau PNG, maks. 5MB
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-3">
            <div className="sm:col-span-2">
              <Field label="Nama Lengkap">
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  placeholder="Nama lengkap"
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Email">
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <Field label="Nomor HP">
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                placeholder="+62 812-3456-7890"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Tanggal Lahir">
              <input
                type="date"
                value={profile.birthDate}
                onChange={(e) =>
                  setProfile({ ...profile, birthDate: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Jenis Kelamin">
                <select
                  value={profile.gender}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      gender: e.target.value as "male" | "female",
                    })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="female">Perempuan</option>
                  <option value="male">Laki-laki</option>
                </select>
              </Field>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={handleSaveProfile}
            className="rounded-xl bg-brandblue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
          >
            Simpan Perubahan
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brandblue/10 text-brandblue">
              <FaShieldAlt size={15} />
            </span>
            <div>
              <h3 className="font-poppins text-base font-bold text-gray-900">
                Keamanan Akun
              </h3>
              <p className="text-xs text-gray-500">
                Perbarui kata sandi secara berkala agar akun tetap aman.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-brandblue/40 hover:text-brandblue"
          >
            {showPasswords ? <FaEyeSlash size={11} /> : <FaEye size={11} />}
            {showPasswords ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Field label="Kata Sandi Saat Ini">
              <input
                type={passwordType}
                value={passwordForm.current}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    current: e.target.value,
                  })
                }
                placeholder="Masukkan kata sandi saat ini"
                className={INPUT_CLASS}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Kata Sandi Baru">
                <input
                  type={passwordType}
                  value={passwordForm.next}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, next: e.target.value })
                  }
                  placeholder="Minimal 8 karakter"
                  className={INPUT_CLASS}
                />
              </Field>

              <Field label="Konfirmasi Kata Sandi">
                <input
                  type={passwordType}
                  value={passwordForm.confirm}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirm: e.target.value,
                    })
                  }
                  placeholder="Ulangi kata sandi baru"
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleChangePassword}
                className="rounded-xl bg-brandblue px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary"
              >
                Ubah Kata Sandi
              </button>
            </div>
          </div>

          <div className="h-fit rounded-2xl border border-brandblue/15 bg-brandblue/5 p-4">
            <h4 className="text-sm font-bold text-brandblue">Tips Keamanan</h4>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-gray-600">
              <li>• Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol</li>
              <li>• Jangan gunakan informasi pribadi seperti nama atau tanggal lahir</li>
              <li>• Jangan bagikan kata sandi kepada siapa pun</li>
              <li>• Ubah kata sandi secara berkala untuk keamanan lebih</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brandblue/10 text-brandblue">
              <FaCreditCard size={14} />
            </span>
            <div>
              <h3 className="font-poppins text-base font-bold text-gray-900">
                Metode Pembayaran
              </h3>
              <p className="text-xs text-gray-500">
                Kelola kartu yang tersimpan untuk checkout lebih cepat.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCardForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-brandblue px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary"
          >
            <FaPlus size={10} />
            Tambah Kartu
          </button>
        </div>

        {showCardForm && (
          <div className="mt-5 space-y-4 rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Nama Kartu">
                <input
                  type="text"
                  value={newCard.name}
                  onChange={(e) =>
                    setNewCard({ ...newCard, name: e.target.value })
                  }
                  placeholder="Kartu Kredit BCA"
                  className={INPUT_CLASS}
                />
              </Field>

              <Field label="Nomor Kartu">
                <input
                  type="text"
                  value={newCard.number}
                  onChange={(e) =>
                    setNewCard({ ...newCard, number: e.target.value })
                  }
                  placeholder="16 digit nomor kartu"
                  maxLength={19}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={newCard.isDefault}
                onChange={(e) =>
                  setNewCard({ ...newCard, isDefault: e.target.checked })
                }
                className="h-4 w-4 accent-brandblue"
              />
              <span className="text-sm text-gray-700">
                Jadikan metode pembayaran utama
              </span>
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowCardForm(false);
                  setNewCard({ name: "", number: "", isDefault: false });
                }}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddCard}
                className="rounded-xl bg-brandblue px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary"
              >
                Simpan Kartu
              </button>
            </div>
          </div>
        )}

        {cards.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500">
            Belum ada metode pembayaran tersimpan.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {cards.map((card) => (
              <div
                key={card.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                  card.isDefault
                    ? "border-brandblue/40 bg-brandblue/5"
                    : "border-gray-100 bg-gray-50/50 hover:border-gray-200"
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brandblue shadow-sm">
                    <FaCreditCard size={13} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {card.name}
                      </p>
                      {card.isDefault && (
                        <span className="rounded-full bg-brandblue/10 px-2 py-0.5 text-[10px] font-bold text-brandblue">
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs tracking-wide text-gray-500">
                      {card.number}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {!card.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultCard(card.id)}
                      aria-label={`Jadikan ${card.name} metode utama`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-brandblue transition hover:bg-brandblue/10"
                    >
                      <FaCheck size={11} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteCard(card.id)}
                    aria-label={`Hapus ${card.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50"
                  >
                    <FaTrash size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
