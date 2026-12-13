import { Link, NavLink } from 'react-router-dom';
import { Coffee, ShoppingCart } from 'lucide-react';

function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#eadfd1] bg-[#fffaf3]/95 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 md:px-8">
        {/* LOGO */}
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-extrabold text-[#603619]"
        >
          <Coffee size={28} />
          <span>WeCoffee</span>
        </Link>

        {/* NAVIGATION */}
        <nav className="hidden items-center gap-9 md:flex">
          {[
            { name: 'Home', path: '/' },
            { name: 'Menu', path: '/menu' },
            { name: 'AI Assistant', path: '/ai-assistant' },
            { name: 'Pesanan', path: '/pesanan' },
          ].map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'text-[#75451f] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-[#75451f]'
                    : 'text-[#79685b] hover:text-[#75451f]'
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* CART */}
        <Link
          to="/keranjang"
          className="relative rounded-full p-2 text-[#603619] transition hover:bg-[#f3e7d8]"
        >
          <ShoppingCart size={24} />
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#a95b16] text-[10px] font-bold text-white">
            0
          </span>
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
