<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SalesOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'customer_id',
        'status',
        'subtotal',
        'tax',
        'total',
        'notes',
    ];

    protected $casts = [
        'subtotal' => 'float',
        'tax'      => 'float',
        'total'    => 'float',
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function items()
    {
        return $this->hasMany(SalesOrderItem::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    // ── Helpers ────────────────────────────────

    public static function generateOrderNumber(): string
    {
        $date   = now()->format('Ymd');
        $latest = static::whereDate('created_at', now())->count() + 1;
        return 'SO-' . $date . '-' . str_pad($latest, 3, '0', STR_PAD_LEFT);
    }
}
