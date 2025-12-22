<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureSellerIsVerified
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        // If user is seller and not verified, block the action
        if ($user->role === 'seller' && !$user->is_verified) {
            return response()->json([
                'message' => 'Votre compte vendeur n\'est pas vérifié. Veuillez télécharger votre CIN pour activer votre compte vendeur.'
            ], 403);
        }

        return $next($request);
    }
}
