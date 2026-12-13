<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    private const BEST_SELLER_LIMIT = 4;

    public function index(): AnonymousResourceCollection
    {
        $products = Product::with('category')
            ->latest()
            ->get();

        return ProductResource::collection($products);
    }

    /**
     * Menampilkan 4 produk paling laris.
     */
    public function bestSellers(): AnonymousResourceCollection
    {
        $products = Product::query()
            ->with('category')
            ->withSum([
                'orderItems as total_sold' => function ($query) {
                    $query->whereHas('order', function ($orderQuery) {
                        $orderQuery->whereIn('status', [
                            Order::STATUS_PAID,
                            Order::STATUS_PREPARING,
                            Order::STATUS_READY,
                            Order::STATUS_COMPLETED,
                        ]);
                    });
                },
            ], 'quantity')
            ->where('is_available', true)
            ->orderByDesc('total_sold')
            ->orderBy('name')
            ->limit(self::BEST_SELLER_LIMIT)
            ->get();

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request): ProductResource
    {
        $validatedData = $request->validated();
        if ($request->hasFile('image')) {
            $validatedData['image'] = $request->file('image')->store('products', 'public');
        }
        $product = Product::create($validatedData);

        return new ProductResource(
            $product->load('category')
        );
    }

    public function show(Product $product): ProductResource
    {
        return new ProductResource(
            $product->load('category')
        );
    }

    public function update(
        UpdateProductRequest $request,
        Product $product
    ): ProductResource {
        $validatedData = $request->validated();
        unset($validatedData['image']);
        if ($request->hasFile('image')) {
            $validatedData['image'] = $request->file('image')->store('products', 'public');
        }
        $product->update($validatedData);

        return new ProductResource(
            $product->load('category')
        );
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'message' => 'Produk berhasil dihapus.',
        ]);
    }
}
