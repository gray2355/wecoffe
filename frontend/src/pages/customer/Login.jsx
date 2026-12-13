import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Coffee,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';

const COFFEE_IMAGE =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85';

const INITIAL_FORM = {
  email: '',
  password: '',
};

export default function CustomerLogin() {
  const navigate = useNavigate();
  const { loginCustomer } = useAuth();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  /**
   * Mengubah nilai input form.
   */
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage('');
    }
  };

  /**
   * Mengubah visibilitas password.
   */
  const togglePasswordVisibility = () => {
    setShowPassword((currentValue) => !currentValue);
  };

  /**
   * Memproses login Customer.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      await loginCustomer(formData.email, formData.password);

      navigate('/', { replace: true });
    } catch (error) {
      setErrorMessage(
        error.message || 'Login gagal. Silakan periksa email dan password.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eee6dc] p-4 sm:p-6">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-[#e8ddcf] bg-[#fffaf3] shadow-2xl lg:min-h-[650px] lg:grid-cols-2">
        {/* PANEL BRANDING */}
        <section
          className="relative flex min-h-[300px] flex-col items-center justify-between overflow-hidden bg-cover bg-center px-6 py-9 text-white sm:min-h-[380px] lg:min-h-[650px]"
          style={{
            backgroundImage: `url("${COFFEE_IMAGE}")`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#352013]/80 via-[#49301f]/45 to-[#24160e]/85" />

          {/* LOGO DAN BRAND */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm">
              <Coffee size={35} strokeWidth={1.5} />
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              WeCoffee
            </h1>

            <p className="mt-1 text-sm tracking-wider text-[#f0dfca]">CUSTOMER LOGIN</p>
          </div>

          {/* TAGLINE */}
          <div className="relative z-10 mb-2 text-center">
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-[#d6ad7c]" />

            <h2 className="text-xl font-bold sm:text-2xl">
              Fresh Coffee,
              <br />
              Better Moments.
            </h2>

            <p className="mt-3 text-xs text-[#ead9c6]">
              Enjoy your favorite coffee with WeCoffee.
            </p>
          </div>

          {/* COPYRIGHT */}
          <span className="relative z-10 text-[10px] tracking-widest text-white/60">
            © 2026 WECOFFEE
          </span>
        </section>

        {/* PANEL FORM LOGIN */}
        <section className="flex items-center justify-center bg-[#fffaf3] px-6 py-12 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            {/* HEADER */}
            <div className="mb-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f4e8d9] text-[#75451f]">
                <Coffee size={25} />
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-[#382519] sm:text-4xl">
                Welcome Back!
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#8b7765]">
                Silakan masuk menggunakan akun Customer untuk mulai memesan menu
                favoritmu.
              </p>
            </div>

            {/* FORM LOGIN */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-[#493323]"
                >
                  Email
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#e5d8c8] bg-white px-4 transition focus-within:border-[#94653e] focus-within:ring-4 focus-within:ring-[#94653e]/10">
                  <Mail size={19} className="shrink-0 text-[#947d68]" />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Masukkan email"
                    autoComplete="username"
                    required
                    disabled={isLoading}
                    className="w-full bg-transparent py-3.5 text-sm text-[#493323] outline-none placeholder:text-[#aa9b8d]"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-[#493323]"
                >
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#e5d8c8] bg-white px-4 transition focus-within:border-[#94653e] focus-within:ring-4 focus-within:ring-[#94653e]/10">
                  <Lock size={19} className="shrink-0 text-[#947d68]" />

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    required
                    disabled={isLoading}
                    className="w-full bg-transparent py-3.5 text-sm text-[#493323] outline-none placeholder:text-[#aa9b8d]"
                  />

                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    aria-label={
                      showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                    }
                    className="shrink-0 text-[#947d68] hover:text-[#493323]"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />

                  <p>{errorMessage}</p>
                </div>
              )}

              {/* BUTTON LOGIN */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#75451f] px-5 py-4 text-sm font-bold text-white shadow-md transition hover:bg-[#5d391e] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Masuk
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* LINK REGISTRASI */}
            <div className="mt-7 text-center">
              <p className="text-sm text-[#8b7765]">
                Belum punya akun?{' '}
                <Link to="/register" className="font-bold text-[#75451f] hover:underline">
                  Daftar sekarang
                </Link>
              </p>
            </div>

            {/* KEMBALI KE MENU */}
            <div className="mt-5 text-center">
              <Link
                to="/menu"
                className="text-xs font-medium text-[#947d68] hover:text-[#75451f]"
              >
                Kembali melihat menu
              </Link>
            </div>

            {/* FOOTER */}
            <div className="mt-8 border-t border-[#eadfd1] pt-6 text-center">
              <p className="text-xs text-[#a08d79]">© 2026 WeCoffee Customer</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
