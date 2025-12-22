<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    /**
     * Get authenticated user's profile.
     */
    public function show(Request $request)
    {
        $user = $request->user();
        
        // Load user's products if seller
        if ($user->isSeller()) {
            $user->load('products');
        }
        
        return response()->json([
            'user' => $user,
        ]);
    }

    /**
     * Update authenticated user's profile.
     */
    public function update(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users')->ignore($user->id),
            ],
            'password' => 'nullable|string|min:8|confirmed',
        ]);

        $data = [
            'name' => $request->name,
            'email' => $request->email,
        ];

        // Update password only if provided
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json([
            'message' => 'Profil mis à jour avec succès',
            'user' => $user->fresh(),
        ]);
    }

    /**
     * Upload or update profile image for authenticated user.
     */
    public function uploadImage(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:4096',
        ]);

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($user->profile_image) {
                Storage::disk('public')->delete($user->profile_image);
            }

            $path = $request->file('image')->store('profiles', 'public');
            $user->profile_image = $path;
            $user->save();

            return response()->json([
                'message' => 'Image de profil enregistrée avec succès',
                // Return public URL
                'url' => Storage::url($path),
                'user' => $user->fresh(),
            ]);
        }

        return response()->json(['message' => 'No image uploaded'], 400);
    }

    /**
     * Upload CIN for seller verification.
     * Stores CIN images under storage/app/public/cin
     */
    public function uploadCIN(Request $request)
    {
        $user = $request->user();

        // Only sellers should upload CIN
        if (!$user->isSeller()) {
            return response()->json(['message' => 'Vous n\'êtes pas autorisé à télécharger un CIN'], 403);
        }

        $request->validate([
            'cin' => 'required|image|mimes:jpeg,png,jpg|max:5120',
        ]);

        if ($request->hasFile('cin')) {
            // Delete previous CIN if exists
            if ($user->cin_image) {
                Storage::disk('public')->delete($user->cin_image);
            }

            $path = $request->file('cin')->store('cin', 'public');
            $user->cin_image = $path;

            // Keep is_verified false until admin validates
            $user->is_verified = false;
            $user->save();

            return response()->json([
                'message' => 'CIN téléchargé avec succès. Votre compte vendeur sera activé après vérification.',
                'url' => Storage::url($path),
                'user' => $user->fresh(),
            ]);
        }

        return response()->json(['message' => 'Aucun fichier CIN envoyé'], 400);
    }
}
