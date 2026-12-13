
<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// ========================================
// PUBLIC ROUTES
// ========================================

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// ========================================
// CATEGORY ROUTES
// ========================================

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);

// ========================================
// PRODUCT ROUTES
// ========================================

// Daftar semua produk
Route::get('/products', [ProductController::class, 'index']);

// Produk Best Seller berdasarkan jumlah terjual
// Letakkan sebelum /products/{product}
Route::get('/products/best-sellers', [
    ProductController::class,
    'bestSellers',
]);

// Detail produk
Route::get('/products/{product}', [ProductController::class, 'show']);

// ========================================
// PAYMENT ROUTES
// ========================================

Route::get('/payment-instructions', [PaymentController::class, 'instructions']);

// ========================================
// CHATBOT AI (Gemini)
// ========================================

Route::post('/chat', ChatController::class)->middleware('throttle:20,1');

// ========================================
// ROUTES YANG MEMERLUKAN LOGIN
// ========================================

Route::middleware('auth:sanctum')->group(function () {

    // AUTHENTICATION
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [UserController::class, 'profile']);

    // ====================================
    // CUSTOMER ROUTES
    // ====================================

    // Membuat pesanan
    Route::post('/orders', [OrderController::class, 'store']);

    // Riwayat pesanan Customer
    Route::get('/my-orders', [OrderController::class, 'myOrders']);

    // Hapus riwayat pesanan dari tampilan Customer
    Route::delete(
        '/my-orders/{orderNumber}',
        [OrderController::class, 'hideFromHistory']
    );

    // Detail pesanan milik Customer
    Route::get('/orders/{orderNumber}', [OrderController::class, 'show']);

    // Pembayaran Customer
    Route::post('/payments', [PaymentController::class, 'store']);

    // ====================================
    // ADMIN ROUTES
    // ====================================

    Route::middleware('admin')->group(function () {

        // Manajemen User
        Route::get('/admin/users', [UserController::class, 'index']);
        Route::post('/admin/users', [UserController::class, 'store']);
        Route::put('/admin/users/{user}', [UserController::class, 'update']);
        Route::delete('/admin/users/{user}', [UserController::class, 'destroy']);

        // Manajemen Kategori
        Route::apiResource('categories', CategoryController::class)
            ->except(['index', 'show']);

        // Manajemen Produk
        Route::apiResource('products', ProductController::class)
            ->except(['index', 'show']);

        // Semua pesanan untuk Admin
        Route::get('/admin/orders', [OrderController::class, 'index']);

        // Memperbarui status pesanan
        Route::patch(
            '/admin/orders/{order}/status',
            [OrderController::class, 'updateStatus']
        );

        Route::get('/admin/payments/{payment}/proof', [PaymentController::class, 'proof']);

        // Verifikasi pembayaran
        Route::patch(
            '/admin/payments/{payment}/status',
            [PaymentController::class, 'updateStatus']
        );
        Route::middleware(['auth:sanctum', 'admin'])
            ->get(
                '/admin/activity-logs',
                [ActivityLogController::class, 'index']
            );
    });
});
