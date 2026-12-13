<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ChatService
{
    public function reply(array $messages): array
    {
        $apiKey = config('services.gemini.key');
        if (! $apiKey) {
            throw new HttpResponseException(response()->json([
                'message' => 'Chatbot belum dikonfigurasi (GEMINI_API_KEY kosong).',
            ], 503));
        }

        $products = Product::with('category')
            ->where('is_available', true)
            ->orderBy('category_id')
            ->get();

        $payload = $this->buildPayload($messages, $this->buildSystemPrompt($products));
        $response = $this->requestGemini($apiKey, $payload);
        $reply = $this->extractReply($response);

        return [
            'reply' => trim($reply),
            'products' => $this->findMentionedProducts($products, $reply),
        ];
    }

    private function buildSystemPrompt(Collection $products): string
    {
        $menu = $products->map(fn (Product $product) => sprintf(
            '- %s | kategori: %s | harga: Rp%s | %s | karakter: %s',
            $product->name,
            $product->category?->name ?? '-',
            number_format((float) $product->price, 0, ',', '.'),
            $product->description,
            implode(', ', $product->recommendation_tags ?? []) ?: '-',
        ))->implode("\n");

        return <<<PROMPT
Kamu adalah "WeCoffee Assistant", barista virtual yang ramah di kedai kopi WeCoffee.
Tugasmu: menjawab pertanyaan pelanggan tentang menu WeCoffee, memberi rekomendasi sesuai selera
(rasa, budget, kategori), menjelaskan produk, dan membantu memilih paduan minuman + snack.

Aturan:
- Jawab dalam Bahasa Indonesia yang santai, singkat, dan jelas (maksimal ±120 kata).
- HANYA rekomendasikan produk yang ada di daftar menu di bawah. Jangan mengarang produk, harga, atau promo.
- Tulis nama produk persis seperti di daftar menu.
- Kalau ditanya hal di luar WeCoffee/menu/kopi, tolak dengan sopan lalu arahkan kembali ke menu.
- Untuk memesan, arahkan pelanggan ke halaman Menu lalu tambahkan ke keranjang.
- Jangan gunakan tabel. Boleh pakai daftar poin singkat dan **tebal** untuk nama produk.

Menu WeCoffee saat ini:
{$menu}
PROMPT;
    }

    private function buildPayload(array $messages, string $system): array
    {
        $contents = collect($messages)
            ->take(-20)
            ->map(fn ($message) => [
                'role' => $message['role'] === 'assistant' ? 'model' : 'user',
                'parts' => [['text' => $message['content']]],
            ])
            ->values()
            ->all();

        return [
            'system_instruction' => ['parts' => [['text' => $system]]],
            'contents' => $contents,
            'generationConfig' => [
                'temperature' => 0.7,
                'maxOutputTokens' => 2048,
            ],
        ];
    }

    private function requestGemini(string $apiKey, array $payload): Response
    {
        // Model utama + cadangan kalau model sedang sibuk (503/429/500)
        $models = collect([config('services.gemini.model')])
            ->merge(explode(',', (string) config('services.gemini.fallbacks')))
            ->map(fn ($model) => trim($model))
            ->filter()
            ->unique()
            ->values();

        $response = null;
        foreach ($models as $model) {
            try {
                $response = Http::timeout(45)
                    ->withHeaders(['x-goog-api-key' => $apiKey])
                    ->retry(2, 700, fn ($error) => $error instanceof ConnectionException
                        || ($error instanceof RequestException
                            && in_array($error->response->status(), [500, 503], true)), throw: false)
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent", $payload);
            } catch (ConnectionException $error) {
                Log::warning('Gemini request gagal', ['model' => $model, 'error' => $error->getMessage()]);
                $response = null;

                continue;
            }

            if ($response->successful()) {
                break;
            }

            Log::warning('Gemini error', [
                'model' => $model,
                'status' => $response->status(),
            ]);

            if (! in_array($response->status(), [404, 429, 500, 503, 504], true)) {
                break; // error lain (mis. key salah) tidak perlu coba model lain
            }
        }

        if (! $response) {
            throw new HttpResponseException(response()->json([
                'message' => 'Tidak dapat terhubung ke layanan AI.',
            ], 502));
        }

        if ($response->failed()) {
            Log::error('Gemini error', ['status' => $response->status()]);
            $message = $response->status() === 429
                ? 'Asisten sedang sibuk, coba lagi sebentar lagi ya.'
                : 'Layanan AI sedang bermasalah, coba lagi nanti.';

            throw new HttpResponseException(response()->json(['message' => $message], 502));
        }

        return $response;
    }

    private function extractReply(Response $response): string
    {
        $reply = collect($response->json('candidates.0.content.parts', []))
            ->reject(fn ($part) => $part['thought'] ?? false)
            ->pluck('text')
            ->implode('');

        if (trim($reply) === '') {
            $reply = 'Maaf, aku belum bisa menjawab itu. Coba tanyakan tentang menu WeCoffee ya!';
        }

        return $reply;
    }

    private function findMentionedProducts(Collection $products, string $reply): Collection
    {
        // Produk yang disebut di jawaban -> ditampilkan sebagai kartu di frontend
        return $products
            ->filter(fn (Product $product) => Str::contains(Str::lower($reply), Str::lower($product->name)))
            ->sortByDesc(fn (Product $product) => strlen($product->name))
            ->take(4)
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'price' => $product->price,
                'image' => $product->image,
                'category' => $product->category?->name,
            ])
            ->values();
    }
}
