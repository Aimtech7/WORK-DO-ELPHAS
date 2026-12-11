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
        Schema::table('customers', function (Blueprint $table) {
            if (!Schema::hasColumn('customers', 'max_rewards_count')) {
                $table->unsignedInteger('max_rewards_count')->default(0)->after('status');
            }
            if (!Schema::hasColumn('customers', 'reward_count')) {
                $table->unsignedInteger('reward_count')->default(0)->after('max_rewards_count');
            }
            if (!Schema::hasColumn('customers', 'loyalty_points_balance')) {
                $table->decimal('loyalty_points_balance', 10, 2)->default(0)->after('reward_count');
            }
        });

        Schema::table('sales', function (Blueprint $table) {
            if (!Schema::hasColumn('sales', 'loyalty_points_earned')) {
                $table->decimal('loyalty_points_earned', 10, 2)->default(0)->after('change_amount');
            }
            if (!Schema::hasColumn('sales', 'loyalty_points_redeemed')) {
                $table->decimal('loyalty_points_redeemed', 10, 2)->default(0)->after('loyalty_points_earned');
            }
            if (!Schema::hasColumn('sales', 'loyalty_discount_amount')) {
                $table->decimal('loyalty_discount_amount', 10, 2)->default(0)->after('loyalty_points_redeemed');
            }
            if (!Schema::hasColumn('sales', 'loyalty_rule_id')) {
                $table->foreignId('loyalty_rule_id')->nullable()->after('loyalty_discount_amount')->constrained('loyalty_rules')->nullOnDelete();
            }
        });

        if (!Schema::hasTable('loyalty_point_transactions')) {
            Schema::create('loyalty_point_transactions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
                $table->foreignId('customer_id')->constrained('customers')->onDelete('cascade');
                $table->foreignId('sale_id')->nullable()->constrained('sales')->nullOnDelete();
                $table->foreignId('loyalty_rule_id')->nullable()->constrained('loyalty_rules')->nullOnDelete();
                $table->enum('type', ['earned', 'redeemed', 'refunded', 'manual_adjustment']);
                $table->decimal('points', 10, 2);
                $table->decimal('balance_after', 10, 2);
                $table->string('notes')->nullable();
                $table->timestamps();

                $table->index(['created_by', 'customer_id']);
                $table->index(['customer_id', 'created_at']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('loyalty_point_transactions');

        Schema::table('sales', function (Blueprint $table) {
            if (Schema::hasColumn('sales', 'loyalty_rule_id')) {
                $table->dropForeign(['loyalty_rule_id']);
                $table->dropColumn('loyalty_rule_id');
            }
            $columnsToDrop = [];
            foreach (['loyalty_points_earned', 'loyalty_points_redeemed', 'loyalty_discount_amount'] as $col) {
                if (Schema::hasColumn('sales', $col)) {
                    $columnsToDrop[] = $col;
                }
            }
            if (!empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });

        Schema::table('customers', function (Blueprint $table) {
            $columnsToDrop = [];
            foreach (['max_rewards_count', 'reward_count', 'loyalty_points_balance'] as $col) {
                if (Schema::hasColumn('customers', $col)) {
                    $columnsToDrop[] = $col;
                }
            }
            if (!empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};
