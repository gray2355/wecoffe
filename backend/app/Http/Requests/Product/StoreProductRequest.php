<?php

namespace App\Http\Requests\Product;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('recommendation_tags'))) {
            $decoded = json_decode($this->input('recommendation_tags'), true);
            if (is_array($decoded)) {
                $this->merge(['recommendation_tags' => $decoded]);
            }
        }
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'decimal:0,2', 'min:0'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'recommendation_tags' => ['sometimes', 'array', 'max:12'],
            'recommendation_tags.*' => ['string', 'distinct', 'in:kuat,creamy,manis,matcha,cokelat,buah,gurih,mengenyangkan,ringan,menyegarkan,pahit,renyah'],
            'is_available' => ['sometimes', 'boolean'],
        ];
    }
}
