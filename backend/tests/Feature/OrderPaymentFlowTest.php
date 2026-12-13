<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderPaymentFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_order_and_admin_payment_verification(): void
    {
        Storage::fake('local');
        $customerRole = Role::create(['name' => 'Customer']);
        $adminRole = Role::create(['name' => 'Admin']);
        $customer = User::factory()->create(['role_id' => $customerRole->id]);
        $admin = User::factory()->create(['role_id' => $adminRole->id]);
        $category = Category::create(['name' => 'Coffee']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Cafe Latte',
            'price' => 23000,
            'is_available' => true,
        ]);

        Sanctum::actingAs($customer);
        $orderResponse = $this->postJson('/api/orders', [
            'customer_name' => $customer->name,
            'customer_phone' => '081234567890',
            'order_type' => 'dine_in',
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->assertSuccessful()->assertJsonPath('data.status', Order::STATUS_PENDING_PAYMENT);
        $order = Order::findOrFail($orderResponse->json('data.id'));
        $this->assertEquals(46000, $order->total);
        $this->assertNull($order->queue_code);

        $this->withHeader('Accept', 'application/json')->post('/api/payments', [
            'order_number' => $order->order_number,
            'customer_phone' => $order->customer_phone,
            'payment_method' => 'qris',
            'proof_image' => UploadedFile::fake()->image('proof.png'),
        ])->assertSuccessful()->assertJsonPath('data.payment_status', Payment::STATUS_PENDING);
        $payment = Payment::where('order_id', $order->id)->firstOrFail();
        Storage::disk('local')->assertExists($payment->proof_image);

        $url = "/api/admin/payments/{$payment->id}/status";
        $this->patchJson($url, ['payment_status' => 'verified'])->assertForbidden();
        Sanctum::actingAs($admin);
        $this->patchJson($url, ['payment_status' => 'verified'])
            ->assertOk()->assertJsonPath('order_status', Order::STATUS_PAID);
        $this->assertSame('A-001', $order->refresh()->queue_code);
        $this->assertSame(Payment::STATUS_VERIFIED, $payment->refresh()->payment_status);

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'completed'])
            ->assertUnprocessable()->assertJsonPath('current_status', Order::STATUS_PAID);
        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'preparing'])
            ->assertOk()->assertJsonPath('status', Order::STATUS_PREPARING);
    }
}
