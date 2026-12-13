import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Coffee,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext';

const COFFEE_IMAGE =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85';

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password minimal harus 8 karakter.');
      return;
    }

    if (form.password !== form.password_confirmation) {
      setError('Konfirmasi password tidak sesuai.');
      return;
    }

    if (!agreeTerms) {
      setError('Silakan setujui syarat dan ketentuan.');
      return;
    }

    try {
      setLoading(true);

      const registeredUser = await register(form);

      const userRole =
        typeof registeredUser?.role === 'string'
          ? registeredUser.role
          : registeredUser?.role?.name;

      if (userRole?.trim().toLowerCase() !== 'customer') {
        throw new Error('Registrasi tidak menghasilkan akun Customer.');
      }

      navigate('/', {
        replace: true,
        state: {
          message: 'Registrasi berhasil. Selamat datang di WeCoffee!',
        },
      });
    } catch (requestError) {
      console.error('Registrasi gagal:', requestError);

      setError(requestError.message || 'Registrasi gagal. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  const inputWrapper =
    'flex items-center gap-3 rounded-xl border border-[#e5d8c8] bg-white px-4 transition focus-within:border-[#94653e] focus-within:ring-2 focus-within:ring-[#94653e]/10';

  const inputClass =
    'w-full bg-transparent py-2.5 text-sm text-[#493323] outline-none placeholder:text-[#aa9b8d]';

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eee6dc] p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#e8ddcf] bg-[#fffaf3] shadow-2xl lg:h-[680px] lg:grid-cols-2">
        {/* BAGIAN KIRI */}
        <section
          className="relative flex min-h-[200px] flex-col items-center justify-between overflow-hidden bg-cover bg-center px-6 py-7 text-white sm:min-h-[250px] lg:min-h-0"
          style={{
            backgroundImage: `url("${COFFEE_IMAGE}")`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#352013]/80 via-[#49301f]/45 to-[#24160e]/85" />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm">
              <Coffee size={30} strokeWidth={1.5} />
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight">WeCoffee</h1>

            <p className="mt-1 text-xs tracking-widest text-[#f0dfca]">CUSTOMER AREA</p>
          </div>

          <div className="relative z-10 my-6 text-center lg:my-0">
            <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-[#d6ad7c]" />

            <h2 className="text-xl font-bold sm:text-2xl">
              Fresh Coffee,
              <br />
              Better Moments.
            </h2>

            <p className="mt-3 text-xs text-[#ead9c6]">
              Bergabunglah dan nikmati pengalaman pesan kopi di WeCoffee
            </p>
          </div>

          <span className="relative z-10 text-[10px] tracking-widest text-white/60">
            © 2026 WECOFFEE
          </span>
        </section>

        {/* BAGIAN KANAN */}
        <section className="flex items-start justify-center overflow-y-auto bg-[#fffaf3] px-6 py-7 sm:px-10 lg:px-11">
          <div className="w-full max-w-md pt-2">
            {/* HEADER */}
            <div className="mb-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4e8d9] text-[#75451f]">
                <User size={22} />
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-[#382519]">
                Create Account
              </h2>

              <p className="mt-2 text-sm leading-5 text-[#8b7765]">
                Buat akun WeCoffee untuk mulai memesan kopi favoritmu.
              </p>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* NAMA */}
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-sm font-bold text-[#493323]"
                >
                  Nama Lengkap
                </label>

                <div className={inputWrapper}>
                  <User size={18} className="shrink-0 text-[#947d68]" />

                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Masukkan nama lengkap"
                    autoComplete="name"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-bold text-[#493323]"
                >
                  Email
                </label>

                <div className={inputWrapper}>
                  <Mail size={18} className="shrink-0 text-[#947d68]" />

                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Masukkan email"
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* NOMOR HP */}
              <div>
                <label
                  htmlFor="register-phone"
                  className="mb-1.5 block text-sm font-bold text-[#493323]"
                >
                  Nomor HP
                </label>

                <div className={inputWrapper}>
                  <Phone size={18} className="shrink-0 text-[#947d68]" />

                  <input
                    id="register-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    autoComplete="tel"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-sm font-bold text-[#493323]"
                >
                  Password
                </label>

                <div className={inputWrapper}>
                  <Lock size={18} className="shrink-0 text-[#947d68]" />

                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimal 8 karakter"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label="Tampilkan atau sembunyikan password"
                    className="shrink-0 text-[#947d68]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* KONFIRMASI PASSWORD */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-1.5 block text-sm font-bold text-[#493323]"
                >
                  Konfirmasi Password
                </label>

                <div className={inputWrapper}>
                  <Lock size={18} className="shrink-0 text-[#947d68]" />

                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="password_confirmation"
                    value={form.password_confirmation}
                    onChange={handleChange}
                    placeholder="Ulangi password"
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label="Tampilkan atau sembunyikan konfirmasi password"
                    className="shrink-0 text-[#947d68]"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* PERSETUJUAN */}
              <label className="flex cursor-pointer items-start gap-2 pt-1 text-xs leading-5 text-[#8b7765]">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(event) => setAgreeTerms(event.target.checked)}
                  className="mt-1 accent-[#75451f]"
                />

                <span>Saya menyetujui syarat dan ketentuan penggunaan WeCoffee.</span>
              </label>

              {/* ERROR */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
                >
                  <AlertCircle size={16} className="shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* TOMBOL DAFTAR */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#75451f] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#5d391e] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    Daftar Sekarang
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* LINK LOGIN */}
            <div className="mt-5 text-center text-sm text-[#8b7765]">
              Sudah punya akun?{' '}
              <Link to="/login" className="font-bold text-[#75451f] hover:underline">
                Login sekarang
              </Link>
            </div>

            {/* FOOTER */}
            <div className="mt-5 border-t border-[#eadfd1] pt-4 text-center">
              <Link
                to="/menu"
                className="text-xs font-semibold text-[#8b7765] hover:text-[#75451f]"
              >
                Kembali melihat menu
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
