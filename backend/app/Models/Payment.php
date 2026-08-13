<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'sales_order_id',
        'transaction_number',
        'payment_method',
        'amount',
        'status',
        'paid_at',
    ];

    protected $casts = [
        'amount'  => 'float',
        'paid_at' => 'datetime',
    ];

    public function salesOrder()
    {
        return $this->belongsTo(SalesOrder::class);
    }

    public static function generateTransactionNumber(): string
    {
        $date   = now()->format('Ymd');
        $latest = static::whereDate('created_at', now())->count() + 1;
        return 'PAY-' . $date . '-' . str_pad($latest, 4, '0', STR_PAD_LEFT);
    }
}
