<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'sku',
        'name',
        'description',
        'price',
        'stock',
        'minimum_stock',
        'status',
    ];

    protected $casts = [
        'price'         => 'float',
        'stock'         => 'integer',
        'minimum_stock' => 'integer',
    ];

    // ──────────────────────────────────────
    // Relationships
    // ──────────────────────────────────────

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }

    // ──────────────────────────────────────
    // Accessors
    // ──────────────────────────────────────

    /**
     * stock <= minimum_stock → LOW STOCK
     */
    public function getStockStatusAttribute(): string
    {
        return $this->stock <= $this->minimum_stock ? 'LOW_STOCK' : 'HEALTHY';
    }

    public function getIsLowStockAttribute(): bool
    {
        return $this->stock <= $this->minimum_stock;
    }
}
