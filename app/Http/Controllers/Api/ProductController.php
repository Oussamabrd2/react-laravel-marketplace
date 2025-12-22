<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    /**
     * Display a listing of products.
     */
    public function index()
    {
        $products = Product::with('user')->latest()->get();
        return response()->json($products);
    }

    /**
     * Store a newly created product (seller only).
     */
    public function store(Request $request)
    {
        if (!$request->user()->isSeller()) {
            return response()->json([
                'message' => 'Seuls les vendeurs peuvent créer des produits.',
            ], 403);
        }

        $donneesValidees = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string|max:2000',
            'category'    => 'nullable|string|max:255',
            'price'       => 'required|numeric|min:0',
            'image'       => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $data = [
            'title'       => $donneesValidees['title'],
            'description' => $donneesValidees['description'],
            'category'    => $donneesValidees['category'] ?? null,
            'price'       => $donneesValidees['price'],
            'user_id'     => $request->user()->id,
        ];

        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
            $data['image'] = $imagePath;
        }

        $product = Product::create($data);

        return response()->json([
            'message' => 'Produit créé avec succès.',
            'product' => $product->load('user'),
        ], 201);
    }

    /**
     * Display the specified product.
     */
    public function show(Product $product)
    {
        return response()->json($product->load('user'));
    }

    /**
     * Update the specified product (seller only, own products).
     */
    public function update(Request $request, Product $product)
    {
        if (!$request->user()->isSeller()) {
            return response()->json([
                'message' => 'Seuls les vendeurs peuvent mettre à jour des produits.',
            ], 403);
        }

        if ($product->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Vous ne pouvez mettre à jour que vos propres produits.',
            ], 403);
        }

        $donneesValidees = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string|max:2000',
            'category'    => 'nullable|string|max:255',
            'price'       => 'required|numeric|min:0',
            'image'       => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $data = [
            'title'       => $donneesValidees['title'],
            'description' => $donneesValidees['description'],
            'category'    => $donneesValidees['category'] ?? null,
            'price'       => $donneesValidees['price'],
        ];

        if ($request->hasFile('image')) {
            // Suppression de l’ancienne image
            if ($product->image) {
                Storage::disk('public')->delete($product->image);
            }
            $imagePath = $request->file('image')->store('products', 'public');
            $data['image'] = $imagePath;
        }

        $product->update($data);

        return response()->json([
            'message' => 'Produit mis à jour avec succès.',
            'product' => $product->load('user'),
        ]);
    }

    /**
     * Remove the specified product (seller only, own products).
     */
    public function destroy(Request $request, Product $product)
    {
        if (!$request->user()->isSeller()) {
            return response()->json([
                'message' => 'Seuls les vendeurs peuvent supprimer des produits',
            ], 403);
        }

        if ($product->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Vous ne pouvez supprimer que vos propres produits',
            ], 403);
        }

        // Delete image if exists
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }

        $product->delete();

        return response()->json([
            'message' => 'Produit supprimé avec succès',
        ]);
    }

    /**
     * Get seller's products.
     */
    public function myProducts(Request $request)
    {
        if (!$request->user()->isSeller()) {
            return response()->json([
                'message' => 'Only sellers can view their products',
            ], 403);
        }

        $products = Product::where('user_id', $request->user()->id)
            ->with('user')
            ->latest()
            ->get();

        return response()->json($products);
    }
}
