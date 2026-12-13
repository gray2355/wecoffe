<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\IndexOrderRequest;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Requests\Order\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\User;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    /**
     * Menampilkan seluruh pesanan untuk Admin.
     */
    public function index(IndexOrderRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $orders = Order::with(Order::DETAIL_RELATIONS)
            ->when(
                $filters['status'] ?? null,
                fn ($query, $status) => $query->where('status', $status)
            )
            ->when(
                $filters['order_type'] ?? null,
                fn ($query, $type) => $query->where('order_type', $type)
            )
            ->when(
                $filters['search'] ?? null,
                function ($query, $search) {
                    $query->where(function ($searchQuery) use ($search) {
                        $searchQuery
                            ->where('order_number', 'like', "%{$search}%")
                            ->orWhere('customer_name', 'like', "%{$search}%")
                            ->orWhere('customer_phone', 'like', "%{$search}%");
                    });
                }
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return OrderResource::collection($orders);
    }

    /**
     * Menampilkan riwayat pesanan milik Customer yang sedang login.
     */
    public function myOrders(Request $request): AnonymousResourceCollection
    {
        $customer = $this->authenticatedCustomer($request);

        $orders = Order::with(Order::DETAIL_RELATIONS)
            ->where('user_id', $customer->id)
            ->whereNull('hidden_at')
            ->latest()
            ->paginate(10);

        return OrderResource::collection($orders);
    }

    /**
     * Menyimpan pesanan baru.
     */
    public function store(
        StoreOrderRequest $request,
        OrderService $orderService
    ): OrderResource {
        $customer = $this->authenticatedCustomer($request);

        $order = $orderService->placeOrder(
            $request->validated(),
            $customer
        );

        return new OrderResource(
            $order->load(Order::DETAIL_RELATIONS)
        );
    }

    /**
     * Menampilkan detail pesanan milik Customer yang login.
     */
    public function show(
        Request $request,
        string $orderNumber
    ): OrderResource {
        $customer = $this->authenticatedCustomer($request);

        $order = Order::with(Order::DETAIL_RELATIONS)
            ->where('order_number', $orderNumber)
            ->where('user_id', $customer->id)
            ->firstOrFail();

        return new OrderResource($order);
    }

    /**
     * Menyembunyikan pesanan dari riwayat Customer.
     * Data pesanan tetap tersimpan untuk Admin.
     */
    public function hideFromHistory(
        Request $request,
        string $orderNumber
    ): JsonResponse {
        $customer = $this->authenticatedCustomer($request);

        $order = Order::where('order_number', $orderNumber)
            ->where('user_id', $customer->id)
            ->whereNull('hidden_at')
            ->firstOrFail();

        $order->forceFill([
            'hidden_at' => now(),
        ])->save();

        return response()->json([
            'message' => 'Riwayat pesanan berhasil dihapus.',
        ]);
    }

    /**
     * Memperbarui status pesanan oleh Admin.
     */
    public function updateStatus(
        UpdateOrderStatusRequest $request,
        Order $order,
        OrderService $orderService
    ): JsonResponse {
        $result = $orderService->updateStatus(
            $order,
            $request->validated()
        );

        return response()->json([
            'message' => 'Status pesanan berhasil diperbarui.',
            'order_number' => $result['order_number'],
            'status' => $result['status'],
        ]);
    }

    private function authenticatedCustomer(Request $request): User
    {
        $customer = $request->user();

        if (! $customer instanceof User) {
            abort(401, 'Silakan login terlebih dahulu.');
        }

        return $customer;
    }
}
