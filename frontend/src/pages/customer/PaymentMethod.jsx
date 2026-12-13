import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Check, Copy, QrCode } from 'lucide-react';

import CustomerHeader from '../../components/customer/CustomerHeader';
import apiClient, { getData } from '../../utils/apiClient';

// ========================================
// CONSTANTS
// ========================================

const PAYMENT_METHODS = {
  QRIS: 'qris',
  BANK_TRANSFER: 'bank_transfer',
};

const BANK_ACCOUNT = {
  name: 'Bank Central Asia',
  shortName: 'BCA',
  accountNumber: '8271462590',
  accountHolder: 'WeCoffee',
};

const QRIS_IMAGE = '/images/qris-wecoffee.webp';

// ========================================
// HELPER FUNCTIONS
// ========================================

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

const getOrderNumber = (order) => {
  return order?.order_number || order?.order?.order_number || '-';
};

const getPaymentAmount = (order, fallbackAmount) => {
  return Number(
    order?.total_price ?? order?.total_amount ?? order?.total ?? fallbackAmount ?? 0,
  );
};

// ========================================
// PAYMENT OPTION
// ========================================

function PaymentOption({ value, selected, onSelect, title, description, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
        selected
          ? 'border-[#94653e] bg-[#f8f0e6]'
          : 'border-[#e9e0d5] bg-white hover:border-[#c5a88a]'
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#684326]">
        <Icon size={23} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-[#493323]">{title}</span>

        <span className="mt-1 block text-xs text-[#806b58]">{description}</span>
      </span>

      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          selected
            ? 'border-[#94653e] bg-[#94653e] text-white'
            : 'border-[#b9a795] bg-white'
        }`}
      >
        {selected && <Check size={13} />}
      </span>
    </button>
  );
}

// ========================================
// BCA LOGO
// ========================================

function BcaLogo() {
  return (
    <div
      className="flex h-14 w-20 items-center justify-center rounded-lg bg-white"
      aria-label="Logo BCA"
    >
      <div className="text-center">
        <div className="mb-0.5 flex justify-center gap-0.5">
          <span className="h-1.5 w-3 -skew-x-12 bg-[#e52b36]" />
          <span className="h-1.5 w-3 -skew-x-12 bg-[#f4c542]" />
          <span className="h-1.5 w-3 -skew-x-12 bg-[#1674bc]" />
        </div>

        <span className="text-2xl font-extrabold tracking-tight text-[#0066ae]">BCA</span>
      </div>
    </div>
  );
}

// ========================================
// QRIS INFORMATION
// ========================================

function QrisInformation({ totalAmount }) {
  return (
    <div className="rounded-2xl border border-[#eee5db] bg-white p-5 shadow-sm">
      <div className="text-center">
        <h2 className="text-lg font-bold text-[#493323]">QRIS WeCoffee</h2>

        <p className="mt-1 text-xs text-[#806b58]">
          Bayar dengan QRIS semua e-wallet dan mobile banking
        </p>
      </div>

      <div className="mx-auto mt-5 flex w-full max-w-64 items-center justify-center rounded-xl bg-white p-2">
        <img
          src={QRIS_IMAGE}
          alt="Kode QRIS pembayaran WeCoffee"
          className="h-auto w-full object-contain"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </div>

      <div className="mt-5 text-center">
        <p className="text-xs text-[#806b58]">Total Pembayaran</p>

        <p className="mt-1 text-xl font-bold text-[#493323]">
          {formatPrice(totalAmount)}
        </p>
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-[#806b58]">
        Scan kode QR di atas menggunakan aplikasi e-wallet atau mobile banking kamu.
      </p>
    </div>
  );
}

// ========================================
// BANK TRANSFER INFORMATION
// ========================================

function BankInformation({ totalAmount }) {
  const [copied, setCopied] = useState(false);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BANK_ACCOUNT.accountNumber);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#eee5db] bg-white p-5 shadow-sm">
      <div className="text-center">
        <Building2 size={32} className="mx-auto text-[#94653e]" />

        <h2 className="mt-2 text-lg font-bold text-[#493323]">Transfer Bank</h2>

        <p className="mt-1 text-xs text-[#806b58]">Transfer ke rekening resmi WeCoffee</p>
      </div>

      <div className="mt-5 rounded-xl border border-[#e9e0d5] p-4">
        <div className="flex items-center gap-3">
          <BcaLogo />

          <div>
            <p className="text-sm font-bold text-[#493323]">{BANK_ACCOUNT.name}</p>

            <p className="text-xs text-[#806b58]">Transfer antar bank</p>
          </div>
        </div>

        <div className="mt-5 border-t border-[#eee5db] pt-4">
          <p className="text-xs text-[#806b58]">Nomor Rekening</p>

          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-xl font-bold tracking-wider text-[#493323]">
              {BANK_ACCOUNT.accountNumber}
            </p>

            <button
              type="button"
              onClick={handleCopyAccount}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-[#f3eadd] px-3 py-2 text-xs font-semibold text-[#684326] hover:bg-[#ead9c5]"
            >
              {copied ? (
                <>
                  <Check size={14} />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy size={14} />
                  Salin
                </>
              )}
            </button>
          </div>

          <p className="mt-4 text-xs text-[#806b58]">Atas Nama</p>

          <p className="mt-1 text-sm font-bold text-[#493323]">
            {BANK_ACCOUNT.accountHolder}
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-[#eee5db] pt-4">
        <p className="text-xs text-[#806b58]">Total Pembayaran</p>

        <p className="mt-1 text-xl font-bold text-[#493323]">
          {formatPrice(totalAmount)}
        </p>
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-[#806b58]">
        Pastikan nomor rekening dan nama penerima sudah benar sebelum melakukan transfer.
      </p>
    </div>
  );
}

// ========================================
// PAYMENT METHOD PAGE
// ========================================

function PaymentMethod() {
  const navigate = useNavigate();
  const location = useLocation();

  // ========================================
  // GET ORDER DATA
  // ========================================

  const order = location.state?.order || null;
  const cart = location.state?.cart || [];

  const fallbackAmount = location.state?.totalPrice || 0;

  // ========================================
  // STATE
  // ========================================

  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS.QRIS);

  const [proof, setProof] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const totalAmount = getPaymentAmount(order, fallbackAmount);

  // ========================================
  // SUBMIT PAYMENT METHOD
  // SIMPAN KE DATABASE BACKEND
  // ========================================

  const handleSubmitPayment = async () => {
    setErrorMessage('');

    if (!order) {
      setErrorMessage('Data pesanan tidak ditemukan. Silakan ulangi proses checkout.');
      return;
    }

    const orderNumber = getOrderNumber(order);
    const customerPhone = order.customer_phone;

    if (!orderNumber || orderNumber === '-') {
      setErrorMessage('Nomor pesanan tidak ditemukan.');
      return;
    }

    if (!customerPhone) {
      setErrorMessage('Nomor HP pelanggan tidak ditemukan.');
      return;
    }

    if (!proof) {
      setErrorMessage('Pilih bukti pembayaran terlebih dahulu.');
      return;
    }
    try {
      setIsSubmitting(true);

      // Kirim metode pembayaran ke backend.
      const payload = new FormData();
      payload.append('order_number', orderNumber);
      payload.append('customer_phone', customerPhone);
      payload.append('payment_method', selectedMethod);
      payload.append('proof_image', proof);
      const response = await apiClient.post('/payments', payload);

      const paymentData = getData(response);

      // Pindah ke halaman berhasil setelah data tersimpan.
      navigate('/pembayaran/berhasil', {
        state: {
          order,
          cart,
          totalPrice: totalAmount,
          payment: paymentData,
          paymentMethod: selectedMethod,
        },
      });
    } catch (error) {
      console.error('Gagal menyimpan metode pembayaran:', error);

      const validationErrors = error.response?.data?.errors;

      const firstValidationError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;

      setErrorMessage(
        firstValidationError ||
          error.response?.data?.message ||
          error.message ||
          'Gagal menyimpan metode pembayaran. Silakan coba lagi.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ========================================
  // ORDER NOT FOUND
  // ========================================

  if (!order) {
    return (
      <div className="min-h-screen bg-[#fffaf3]">
        <CustomerHeader />

        <main className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-5 text-center">
          <QrCode size={48} className="text-[#c5b29e]" />

          <h1 className="mt-4 text-xl font-bold text-[#493323]">
            Data pesanan tidak ditemukan
          </h1>

          <p className="mt-2 text-sm text-[#806b58]">
            Silakan lakukan checkout terlebih dahulu.
          </p>

          <button
            type="button"
            onClick={() => navigate('/keranjang')}
            className="mt-5 rounded-xl bg-[#684326] px-5 py-3 text-sm font-semibold text-white hover:bg-[#493323]"
          >
            Kembali ke Keranjang
          </button>
        </main>
      </div>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-5 py-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#493323] hover:text-[#94653e]"
        >
          <ArrowLeft size={19} />
          Kembali
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#493323]">Metode Pembayaran</h1>

          <p className="mt-1 text-sm text-[#806b58]">Pesanan: {getOrderNumber(order)}</p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1.5fr_1fr]">
          {/* PAYMENT METHOD SELECTION */}

          <section>
            <h2 className="mb-3 text-base font-bold text-[#493323]">
              Pilih Metode Pembayaran
            </h2>

            <div className="space-y-3">
              <PaymentOption
                value={PAYMENT_METHODS.QRIS}
                selected={selectedMethod === PAYMENT_METHODS.QRIS}
                onSelect={setSelectedMethod}
                title="QRIS"
                description="Bayar dengan QRIS semua e-wallet & mobile banking"
                icon={QrCode}
              />

              <PaymentOption
                value={PAYMENT_METHODS.BANK_TRANSFER}
                selected={selectedMethod === PAYMENT_METHODS.BANK_TRANSFER}
                onSelect={setSelectedMethod}
                title="Transfer Bank"
                description="Transfer ke rekening resmi WeCoffee"
                icon={Building2}
              />
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-[#c9b49d] bg-white p-5">
              <label className="block font-bold text-[#493323]">
                Upload bukti pembayaran
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="mt-3 w-full text-sm"
                disabled={isSubmitting}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (
                    file &&
                    (file.size > 2097152 ||
                      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
                  ) {
                    setProof(null);
                    e.target.value = '';
                    setErrorMessage('Gunakan JPG, PNG atau WEBP maksimal 2 MB.');
                    return;
                  }
                  setProof(file || null);
                  setErrorMessage('');
                }}
              />
              <p className="mt-2 text-xs text-[#806b58]">
                JPG, PNG, WEBP · Maksimal 2 MB
              </p>
            </div>
            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitPayment}
              disabled={isSubmitting || !proof}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#684326] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#493323] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>Menyimpan Pembayaran...</>
              ) : (
                <>
                  Kirim Bukti Pembayaran
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs text-[#9a806a]">
              Pembayaran baru dinyatakan berhasil setelah diverifikasi admin. Pembayaran
              masih dalam mode simulasi.
            </p>
          </section>

          {/* PAYMENT INFORMATION */}

          <section>
            {selectedMethod === PAYMENT_METHODS.QRIS ? (
              <QrisInformation totalAmount={totalAmount} />
            ) : (
              <BankInformation totalAmount={totalAmount} />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default PaymentMethod;
