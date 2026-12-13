<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,

            'customer' => $this->whenLoaded(
                'user',
                fn () => [
                    'id' => $this->user->id,
                    'name' => $this->user->name,
                    'email' => $this->user->email,
                ]
            ),

            'order_number' => $this->order_number,
            'customer_name' => $this->customer_name,
            'customer_phone' => $this->customer_phone,
            'order_type' => $this->order_type,
            'queue_code' => $this->queue_code,
            'subtotal' => $this->subtotal,
            'total' => $this->total,
            'notes' => $this->notes,
            'status' => $this->status,

            'items' => OrderItemResource::collection(
                $this->whenLoaded('items')
            ),

            'payment' => new PaymentResource(
                $this->whenLoaded('payment')
            ),

            'status_histories' => $this->whenLoaded(
                'statusHistories',
                fn () => $this->statusHistories->map(
                    fn ($history) => [
                        'id' => $history->id,
                        'status' => $history->status,
                        'description' => $history->description,
                        'created_at' => $history->created_at,
                    ]
                )
            ),

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
