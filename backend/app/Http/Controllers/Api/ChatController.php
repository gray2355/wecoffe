<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Chat\ChatRequest;
use App\Services\ChatService;
use Illuminate\Http\JsonResponse;

class ChatController extends Controller
{
    public function __invoke(ChatRequest $request, ChatService $chatService): JsonResponse
    {
        return response()->json($chatService->reply($request->validated()['messages']));
    }
}
