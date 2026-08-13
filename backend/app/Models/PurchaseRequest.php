<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'request_number',
        'status',
        'reason',
    ];

    public function items()
    {
        return $this->hasMany(PurchaseRequestItem::class);
    }

    public static function generateRequestNumber(): string
    {
        $date   = now()->format('Ymd');
        $latest = static::whereDate('created_at', now())->count() + 1;
        return 'PR-' . $date . '-' . str_pad($latest, 3, '0', STR_PAD_LEFT);
    }
}
