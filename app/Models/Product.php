<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'category',
        'price',
        'image',
        'user_id',
    ];

    /**
     * Utilisateur propriétaire du produit.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
