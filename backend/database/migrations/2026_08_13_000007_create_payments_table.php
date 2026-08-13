<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreatePaymentsTable extends Migration
{
    public function up()
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sales_order_id')->constrained()->cascadeOnDelete();
            $table->string('transaction_number')->unique();
            $table->enum('payment_method', ['QRIS', 'BANK_TRANSFER', 'VIRTUAL_ACCOUNT'])->default('QRIS');
            $table->decimal('amount', 15, 2);
            $table->enum('status', ['PENDING', 'PAID', 'FAILED'])->default('PAID');
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('payments');
    }
}
