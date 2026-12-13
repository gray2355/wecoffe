<?php

namespace App\Http\Requests\Order;

use App\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => [
                'nullable',
                Rule::in([
                    Order::STATUS_PENDING_PAYMENT,
                    Order::STATUS_PAID,
                    Order::STATUS_PREPARING,
                    Order::STATUS_READY,
                    Order::STATUS_COMPLETED,
                    Order::STATUS_CANCELLED,
                ]),
            ],
            'order_type' => [
                'nullable',
                'in:dine_in,takeaway',
            ],
            'search' => [
                'nullable',
                'string',
                'max:255',
            ],
        ];
    }
}
