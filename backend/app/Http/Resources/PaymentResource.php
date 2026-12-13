<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'payment_method' => $this->payment_method,
            'amount' => $this->amount,
            'payment_status' => $this->payment_status,
            'proof_image' => $this->proof_image,
            'verified_at' => $this->verified_at,
            'created_at' => $this->created_at,
        ];
    }
}
