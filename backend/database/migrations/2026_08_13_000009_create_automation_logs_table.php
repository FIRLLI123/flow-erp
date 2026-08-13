<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateAutomationLogsTable extends Migration
{
    public function up()
    {
        Schema::create('automation_logs', function (Blueprint $table) {
            $table->id();
            $table->string('event');
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action');
            $table->string('reference')->nullable(); // e.g. PR-20260813-001
            $table->string('triggered_by')->default('n8n');
            $table->json('payload')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down()
    {
        Schema::dropIfExists('automation_logs');
    }
}
