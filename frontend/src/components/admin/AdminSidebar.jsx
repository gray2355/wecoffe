import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/useAuthStore';

import {
  LayoutDashboard,
  ShoppingBag,
  Coffee,
  Tags,
  ClipboardList,
  Users,
  FileBarChart,
  LogOut,
  X,
  LoaderCircle,
  History,
} from 'lucide-react';

const menuItems = [
  {
    name: 'Dashboard',
    path: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Pesanan',
    path: '/admin/pesanan',
    icon: ShoppingBag,
  },
  {
    name: 'Produk',
    path: '/admin/produk',
    icon: Coffee,
  },
  {
    name: 'Kategori',
    path: '/admin/kategori',
    icon: Tags,
  },
  {
    name: 'Antrean',
    path: '/admin/antrean',
    icon: ClipboardList,
  },
  {
    name: 'Pengguna',
    path: '/admin/pengguna',
    icon: Users,
  },
  {
    name: 'Laporan',
    path: '/admin/laporan',
    icon: FileBarChart,
  },
  {
    name: 'Activity Log',
    path: '/admin/activity-logs',
    icon: History,
  },
];

export default function AdminSidebar() {
  const navigate = useNavigate();

  const logout = useAuthStore((state) => state.logout);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();
    } catch (error) {
      console.error('Logout API:', error.message);
    } finally {
      setLoggingOut(false);

      navigate('/admin/login', {
        replace: true,
      });
    }
  };

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-[105px] flex-col items-center bg-[#493323] py-6 text-white shadow-xl">
        {/* LOGO */}
        <div className="mb-8 flex shrink-0 flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#94653e] shadow-md">
            <Coffee size={27} strokeWidth={1.8} />
          </div>

          <h1 className="mt-2 text-sm font-bold tracking-wide">WeCoffee</h1>

          <span className="mt-1 text-[10px] font-medium text-[#d6c0a9]">ADMIN</span>
        </div>

        {/* MENU NAVIGASI */}
        <nav className="flex w-full flex-1 flex-col items-center gap-2 overflow-y-auto px-2 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={item.name}
                className={({ isActive }) =>
                  `flex min-h-[62px] w-full shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 transition-all duration-200 ${
                    isActive
                      ? 'bg-[#94653e] text-white shadow-md'
                      : 'text-[#e4d2bd] hover:bg-[#684b36] hover:text-white'
                  }`
                }
              >
                <Icon size={22} strokeWidth={1.8} />

                <span className="text-center text-[10px] font-medium">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* PEMBATAS */}
        <div className="mx-3 mb-3 mt-2 h-px w-2/3 shrink-0 bg-[#76583f]" />

        {/* LOGOUT */}
        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          title="Keluar"
          className="flex min-h-[62px] w-full shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[#e4d2bd] transition-all duration-200 hover:bg-red-500/20 hover:text-red-300"
        >
          <LogOut size={22} strokeWidth={1.8} />

          <span className="text-[10px] font-medium">Keluar</span>
        </button>
      </aside>

      {/* MODAL KONFIRMASI LOGOUT */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-[#24170f]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !loggingOut) {
              setShowLogoutModal(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e8ddcf] bg-[#fffcf8] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5e6d8] text-[#75451f]">
                  <LogOut size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 id="logout-title" className="text-lg font-extrabold text-[#302016]">
                    Keluar dari Halaman Admin?
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[#8b7b6e]">
                    Apakah Anda yakin ingin keluar dari halaman admin WeCoffee?
                  </p>
                </div>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => setShowLogoutModal(false)}
                  aria-label="Tutup modal"
                  className="rounded-lg p-2 text-[#8b7b6e] transition hover:bg-[#f0e5d8] hover:text-[#493323] disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-[#eadfd1] bg-white px-4 py-3">
                <p className="text-sm font-semibold text-[#493323]">
                  Anda akan diarahkan kembali ke halaman login.
                </p>

                <p className="mt-1 text-xs leading-5 text-[#8b7b6e]">
                  Pastikan pekerjaan Anda sudah tersimpan sebelum keluar.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#eadfd1] bg-[#fbf5ed] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setShowLogoutModal(false)}
                className="rounded-xl border border-[#d8c6b3] px-5 py-2.5 text-sm font-bold text-[#75451f] transition hover:bg-[#f5ebdd] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#75451f] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5f381d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loggingOut ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Keluar...
                  </>
                ) : (
                  <>
                    <LogOut size={16} />
                    Ya, Keluar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
