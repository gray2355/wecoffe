import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Coffee,
  Menu,
  ShoppingCart,
  X,
  UserRound,
  ChevronDown,
  ClipboardList,
  User,
  LogIn,
  LogOut,
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

const NAVIGATION_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Menu', path: '/menu' },
  { label: 'AI Assistant', path: '/ai-assistant' },
  { label: 'Pesanan', path: '/pesanan' },
];

function NavigationItem({ label, path, onClick }) {
  return (
    <NavLink
      to={path}
      end={path === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `relative py-2 text-sm font-semibold transition-colors ${
          isActive
            ? 'text-[#493323] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-[#94653e]'
            : 'text-[#806b58] hover:text-[#493323]'
        }`
      }
    >
      {label}
    </NavLink>
  );
}

function ProfileDropdown({ isLoggedIn, user, onLogout, onClose }) {
  return (
    <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-2xl border border-[#e9e0d5] bg-white shadow-xl">
      {!isLoggedIn ? (
        <>
          <div className="p-5 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#f3eadd] text-[#94653e]">
              <UserRound size={28} />
            </div>

            <h3 className="text-base font-bold text-[#493323]">Selamat Datang!</h3>

            <p className="mt-1 text-sm leading-relaxed text-[#806b58]">
              Login untuk menikmati seluruh fitur dan melakukan pemesanan di WeCoffee.
            </p>

            <Link
              to="/login"
              onClick={onClose}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#704523] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#593719]"
            >
              <LogIn size={17} />
              Login Sekarang
            </Link>
          </div>

          <div className="border-t border-[#eee5da] px-5 py-3 text-center">
            <p className="text-xs text-[#806b58]">
              Belum punya akun?{' '}
              <Link
                to="/register"
                onClick={onClose}
                className="font-bold text-[#94653e] hover:underline"
              >
                Daftar Sekarang
              </Link>
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="border-b border-[#eee5da] bg-[#fffaf3] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#94653e] text-white">
                <UserRound size={25} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-[#493323]">
                  {user?.name || 'Customer'}
                </h3>

                <p className="truncate text-xs text-[#806b58]">{user?.email || '-'}</p>
              </div>
            </div>
          </div>

          <div className="p-2">
            <Link
              to="/profil"
              onClick={onClose}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-[#493323] transition-colors hover:bg-[#f8f0e6]"
            >
              <User size={18} />
              Profil Saya
            </Link>

            <Link
              to="/pesanan"
              onClick={onClose}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-[#493323] transition-colors hover:bg-[#f8f0e6]"
            >
              <ClipboardList size={18} />
              Pesanan Saya
            </Link>

            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function CustomerHeader() {
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuth();

  // Mengambil jumlah keranjang dari CartContext
  const { totalItems } = useCart();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleCloseMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      setIsProfileOpen(false);
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e9e0d5] bg-[#fffaf3]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-3" aria-label="WeCoffee Home">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#94653e] text-white">
            <Coffee size={29} strokeWidth={2} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-black">
            WeCoffee
          </span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {NAVIGATION_LINKS.map((link) => (
            <NavigationItem key={link.path} label={link.label} path={link.path} />
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen((current) => !current)}
              aria-expanded={isProfileOpen}
              aria-label="Menu profil"
              className={`flex h-11 items-center gap-2 rounded-full px-3 transition-colors ${
                isProfileOpen
                  ? 'bg-[#f3eadd] text-[#493323]'
                  : 'text-[#493323] hover:bg-[#f3eadd]'
              }`}
            >
              <UserRound size={21} />

              <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">
                {isAuthenticated ? user?.name || 'Profil' : 'Profil'}
              </span>

              <ChevronDown
                size={15}
                className={`transition-transform ${isProfileOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isProfileOpen && (
              <ProfileDropdown
                isLoggedIn={isAuthenticated}
                user={user}
                onLogout={handleLogout}
                onClose={() => setIsProfileOpen(false)}
              />
            )}
          </div>

          {/* CART */}
          <Link
            to="/keranjang"
            aria-label={`Keranjang belanja, ${totalItems} item`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-black transition-colors hover:bg-[#f3eadd]"
          >
            <ShoppingCart size={27} strokeWidth={2} />

            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#94653e] px-1.5 text-xs font-bold text-white">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>

          {/* MOBILE MENU */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((current) => !current)}
            aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isMobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#493323] transition-colors hover:bg-[#f3eadd] md:hidden"
          >
            {isMobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {isMobileMenuOpen && (
        <nav className="border-t border-[#e9e0d5] bg-[#fffaf3] px-5 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            {NAVIGATION_LINKS.map((link) => (
              <NavigationItem
                key={link.path}
                label={link.label}
                path={link.path}
                onClick={handleCloseMenu}
              />
            ))}

            <Link
              to="/keranjang"
              onClick={handleCloseMenu}
              className="flex items-center gap-2 border-t border-[#e9e0d5] pt-4 text-sm font-semibold text-[#493323]"
            >
              <ShoppingCart size={18} />
              Keranjang Belanja
              {totalItems > 0 && (
                <span className="rounded-full bg-[#94653e] px-2 py-0.5 text-xs text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export default CustomerHeader;
