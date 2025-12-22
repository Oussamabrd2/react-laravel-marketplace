<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\User;
use Illuminate\Http\Request;

class ConversationController extends Controller
{
    /**
     * Get all conversations for the authenticated user.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $conversations = Conversation::with(['buyer', 'seller'])
            ->where('buyer_id', $user->id)
            ->orWhere('seller_id', $user->id)
            ->latest()
            ->get()
            ->map(function ($conversation) use ($user) {
                $otherUser = $conversation->buyer_id === $user->id
                    ? $conversation->seller
                    : $conversation->buyer;

                $lastMessage = $conversation->messages()
                    ->latest()
                    ->first();

                return [
                    'id' => $conversation->id,
                    'buyer_id' => $conversation->buyer_id,
                    'seller_id' => $conversation->seller_id,
                    'created_at' => $conversation->created_at,
                    'updated_at' => $conversation->updated_at,
                    'other_user' => $otherUser,
                    'last_message' => $lastMessage ? [
                        'id' => $lastMessage->id,
                        'content' => $lastMessage->content,
                        'created_at' => $lastMessage->created_at,
                        'sender_is_me' => $lastMessage->sender_id === $user->id,
                    ] : null,
                ];
            });

        return response()->json([
            'conversations' => $conversations,
        ]);
    }

    /**
     * Create or get an existing conversation between buyer & seller.
     * The authenticated user must be the buyer.
     */
    public function store(Request $request)
    {
        $request->validate([
            'seller_id' => 'required|exists:users,id',
        ]);

        $user = $request->user();
        $sellerId = (int) $request->input('seller_id');

        // Buyer cannot start conversation with themselves
        if ($sellerId === $user->id) {
            return response()->json([
                'message' => 'You cannot start a conversation with yourself.',
            ], 422);
        }

        // Ensure seller exists and is actually a seller
        $seller = User::where('id', $sellerId)->firstOrFail();
        if (!$seller->isSeller()) {
            return response()->json([
                'message' => 'Selected user is not a seller.',
            ], 422);
        }

        // Find existing conversation or create new one
        $conversation = Conversation::firstOrCreate([
            'buyer_id' => $user->id,
            'seller_id' => $sellerId,
        ]);

        return response()->json([
            'message' => 'Conversation ready',
            'conversation' => $conversation->load(['buyer', 'seller']),
        ], 201);
    }
}
