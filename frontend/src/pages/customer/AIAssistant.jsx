import { useEffect, useRef, useState } from 'react';
import { Bot, Send, RotateCcw, User } from 'lucide-react';
import CustomerHeader from '../../components/customer/CustomerHeader';
import apiClient from '../../utils/apiClient';
import RichText from '../../components/customer/RichText';
import ProductChip from '../../components/customer/ProductChip';

const STORAGE_KEY = 'wecoffee_chat';
const GREETING = {
  role: 'assistant',
  greeting: true,
  content:
    'Halo! Aku **WeCoffee Assistant** ☕\nMau cari kopi yang kuat, minuman manis yang segar, atau camilan buat teman ngopi? Ceritain aja seleramu atau budget-mu, nanti aku bantu pilihkan.',
  products: [],
};
const SUGGESTIONS = [
  'Rekomendasi kopi yang tidak terlalu pahit',
  'Minuman non kopi yang segar apa?',
  'Budget 40 ribu, minuman + snack apa ya?',
  'Menu paling manis apa?',
];

function loadMessages() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    /* abaikan */
  }
  return [GREETING];
}

export default function AIAssistant() {
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      /* abaikan */
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const handleSend = async (text) => {
    const content = text.trim();
    if (!content || sending) return;

    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setError('');
    setSending(true);

    try {
      const history = next
        .filter((m) => !m.greeting)
        .slice(-20)
        .map(({ role, content: c }) => ({ role, content: c.slice(0, 1000) }));
      // Percakapan ke Gemini harus diawali pesan user
      while (history.length && history[0].role !== 'user') history.shift();

      const { data } = await apiClient.post('/chat', { messages: history });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply, products: data.products ?? [] },
      ]);
    } catch (requestError) {
      setError(requestError.message || 'Gagal menghubungi asisten.');
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setMessages([GREETING]);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-5">
        <h1 className="text-3xl font-bold text-[#493323]">AI Assistant</h1>
        <p className="mt-2 text-[#806b58]">
          Ngobrol dengan barista virtual WeCoffee untuk cari menu yang pas.
        </p>

        <section className="mt-6 flex h-[70vh] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[#e5d8c9] bg-white shadow-sm">
          <header className="flex items-center gap-3 bg-[#654326] p-4 text-white sm:p-5">
            <Bot size={30} />
            <div className="flex-1">
              <h2 className="font-bold">WeCoffee Assistant</h2>
              <p className="text-xs text-[#e6d5c3]">Didukung Google Gemini</p>
            </div>
            <button
              aria-label="Mulai ulang percakapan"
              title="Mulai ulang"
              onClick={handleReset}
            >
              <RotateCcw size={20} />
            </button>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="flex justify-end gap-2">
                  <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-[#654326] px-4 py-2 text-white">
                    {m.content}
                  </div>
                  <User className="mt-1 shrink-0 text-[#98704b]" size={22} />
                </div>
              ) : (
                <div key={i} className="flex gap-2">
                  <Bot className="mt-1 shrink-0 text-[#654326]" size={22} />
                  <div className="min-w-0 max-w-[85%] space-y-2">
                    <div className="space-y-0.5 rounded-2xl rounded-bl-sm bg-[#f5eee5] px-4 py-3 text-[#493323]">
                      <RichText text={m.content} />
                    </div>
                    {m.products?.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {m.products.map((p) => (
                          <ProductChip key={p.id} product={p} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}

            {sending && (
              <div className="flex gap-2">
                <Bot className="mt-1 shrink-0 text-[#654326]" size={22} />
                <div className="rounded-2xl rounded-bl-sm bg-[#f5eee5] px-4 py-3 text-[#806b58]">
                  <span className="animate-pulse">Sedang mengetik…</span>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-2 pt-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="rounded-full border border-[#b89b7e] px-3 py-1.5 text-sm text-[#654326] hover:bg-[#f5eee5]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex gap-2 border-t border-[#e5d8c9] p-3 sm:p-4"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="Tanya soal menu WeCoffee…"
              className="min-w-0 flex-1 rounded-xl border border-[#e5d8c9] px-4 py-2 text-[#493323] outline-none focus:border-[#98704b]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex items-center gap-2 rounded-xl bg-[#654326] px-4 py-2 text-white disabled:opacity-50"
            >
              <Send size={18} />
              <span className="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
