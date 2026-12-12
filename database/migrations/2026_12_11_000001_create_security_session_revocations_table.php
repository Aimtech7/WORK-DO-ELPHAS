<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('security_session_revocations', function (Blueprint $table) {
            $table->char('session_digest', 64)->primary();
            $table->unsignedBigInteger('user_id');
            $table->timestamp('revoked_at');
            $table->index(['user_id', 'revoked_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('security_session_revocations');
    }
};
