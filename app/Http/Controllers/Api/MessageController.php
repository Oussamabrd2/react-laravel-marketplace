<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    /**
     * Get all messages for a given conversation.
     */
    public function index(Request $request, $conversationId)
    {
        $conversation = Conversation::with(['buyer', 'seller'])
            ->findOrFail($conversationId);

        // Only participants can view messages
        if (! $this->userIsParticipant($request->user()->id, $conversation)) {
            return response()->json([
                'message' => 'You are not allowed to view this conversation.',
            ], 403);
        }

        $messages = $conversation->messages()
            ->with('sender')
            ->orderBy('created_at')
            ->get();

        return response()->json([
            'conversation' => $conversation,
            'messages' => $messages,
        ]);
    }

    /**
     * Store a new message in a conversation.
     */
    public function store(Request $request)
    {
        $request->validate([
            'conversation_id' => 'required|exists:conversations,id',
            'content' => 'required|string',
        ]);

        $conversation = Conversation::findOrFail($request->conversation_id);

        // Only participants can send messages
        if (! $this->userIsParticipant($request->user()->id, $conversation)) {
            return response()->json([
                'message' => 'You are not allowed to send messages in this conversation.',
            ], 403);
        }

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $request->user()->id,
            'content' => $request->input('content'),
        ]);

        return response()->json([
            'message' => 'Message sent successfully',
            'data' => $message->load('sender'),
        ], 201);
    }

    /**
     * Check if a user is part of the conversation.
     */
    private function userIsParticipant(int $userId, Conversation $conversation): bool
    {
        return in_array($userId, [$conversation->buyer_id, $conversation->seller_id], true);
    }
}
