<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\MessageController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::post('/logout', [AuthController::class, 'logout']);

    // Profile routes
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::post('/profile/image', [ProfileController::class, 'uploadImage']);
    // Seller CIN upload
    Route::post('/seller/cin', [ProfileController::class, 'uploadCIN']);

    // Product routes
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{product}', [ProductController::class, 'show']);
    // Protect product modifications: only verified sellers can create/update/delete
    Route::post('/products', [ProductController::class, 'store'])->middleware(\App\Http\Middleware\EnsureSellerIsVerified::class);
    Route::put('/products/{product}', [ProductController::class, 'update'])->middleware(\App\Http\Middleware\EnsureSellerIsVerified::class);
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->middleware(\App\Http\Middleware\EnsureSellerIsVerified::class);
    
    // Seller routes - Get seller's own products
    Route::get('/seller/products', [ProductController::class, 'myProducts'])->middleware(\App\Http\Middleware\EnsureSellerIsVerified::class);

    // Chat / Conversations routes
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation}/messages', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store']);
});
