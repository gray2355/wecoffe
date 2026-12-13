import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, ChevronRight, UserRound, LoaderCircle } from 'lucide-react';

import apiClient, { getData } from '../../utils/apiClient';
import { useAuth } from '../../contexts/AuthContext';

function Profile() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    gender: '',
    birthday: '',
    phone: '',
  });

  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await apiClient.get('/profile');
        const profileData = getData(response);

        if (!isMounted) return;

        setProfile((current) => ({
          ...current,
          name: profileData?.name || user?.name || '',
          email: profileData?.email || user?.email || '',
          phone: profileData?.phone || '',
        }));
      } catch (requestError) {
        if (isMounted) {
          setError(requestError.message || 'Gagal mengambil informasi profil.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (file) {
      setPhoto(URL.createObjectURL(file));
    }
  };

  const inputClass =
    'w-full border-b border-[#ded3c5] bg-transparent py-3 text-lg font-medium text-[#493323] outline-none transition focus:border-[#94653e]';

  const labelClass = 'text-sm font-medium text-[#806b58]';

  return (
    <div className="min-h-screen bg-[#fffaf3] text-[#493323]">
      <header className="sticky top-0 z-30 border-b border-[#eee4d8] bg-[#fffaf3]">
        <div className="relative mx-auto flex h-[76px] max-w-3xl items-center px-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-full p-2 transition hover:bg-[#f2e8dc]"
            aria-label="Kembali"
          >
            <ArrowLeft size={25} />
          </button>

          <h1 className="absolute left-1/2 -translate-x-1/2 text-xl font-bold">
            My Profile
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 pb-12">
        {loading ? (
          <div className="flex min-h-96 items-center justify-center gap-3 text-[#806b58]">
            <LoaderCircle size={24} className="animate-spin" />
            <span>Memuat informasi profil...</span>
          </div>
        ) : (
          <>
            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={(event) => event.preventDefault()}>
              <div className="flex justify-center pb-14 pt-12">
                <div className="relative">
                  <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-[#f1dfcc]">
                    {photo ? (
                      <img
                        src={photo}
                        alt="Foto profil"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={68} strokeWidth={1.2} className="text-[#94653e]" />
                    )}
                  </div>

                  <label className="absolute bottom-0 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 border-[#fffaf3] bg-[#94653e] text-white transition hover:bg-[#79502f]">
                    <Camera size={18} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="mb-10">
                <label className={labelClass}>Nick Name *</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Masukkan nama panggilan"
                />
              </div>

              <div className="mb-10">
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  readOnly
                  className={`${inputClass} cursor-not-allowed opacity-70`}
                />
              </div>

              <div className="mb-10">
                <label className={labelClass}>Gender</label>
                <div className="relative">
                  <select
                    name="gender"
                    value={profile.gender}
                    onChange={handleChange}
                    className={`${inputClass} appearance-none pr-8`}
                  >
                    <option value="">Pilih gender</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                    <option value="Tidak ingin menyebutkan">
                      Tidak ingin menyebutkan
                    </option>
                  </select>

                  <ChevronRight
                    size={22}
                    className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[#94653e]"
                  />
                </div>
              </div>

              <div className="mb-10">
                <label className={labelClass}>Birthday</label>
                <input
                  type="date"
                  name="birthday"
                  value={profile.birthday}
                  onChange={handleChange}
                  className={`${inputClass} pr-2`}
                />
              </div>

              <div className="mb-16">
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Masukkan nomor HP"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  window.alert(
                    'Fitur penyimpanan perubahan profil belum dihubungkan ke backend.',
                  )
                }
                className="w-full rounded-full bg-[#94653e] py-4 text-lg font-bold text-white shadow-sm transition hover:bg-[#79502f] active:scale-[0.99]"
              >
                Simpan
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}

export default Profile;
