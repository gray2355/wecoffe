<?php

namespace App\Http\Requests\Payment;

use Illuminate\Foundation\Http\FormRequest;

class StorePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'proof_image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'order_number' => ['required', 'string'],
            'customer_phone' => ['required', 'string', 'max:20'],
            'payment_method' => [
                'required',
                'in:qris,bank_transfer',
            ],
        ];
    }
}
