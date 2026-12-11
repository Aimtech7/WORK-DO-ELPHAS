<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (Schema::hasTable('pos_carts')) {
            Schema::table('pos_carts', function (Blueprint $table) {
                $table->enum('status', ['active', 'completed', 'abandoned', 'hold'])->default('active')->change();
                if (!Schema::hasColumn('pos_carts', 'hold_name')) {
                    $table->string('hold_name')->nullable()->after('customer_id');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('pos_carts')) {
            Schema::table('pos_carts', function (Blueprint $table) {
                if (Schema::hasColumn('pos_carts', 'hold_name')) {
                    $table->dropColumn('hold_name');
                }
                $table->enum('status', ['active', 'completed', 'abandoned'])->default('active')->change();
            });
        }
    }
};

