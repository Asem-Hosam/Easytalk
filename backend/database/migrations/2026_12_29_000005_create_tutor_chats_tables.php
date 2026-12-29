<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tutor_chat_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('client_uid', 64);
            $table->string('title', 160)->default('Free Conversation');
            $table->unsignedTinyInteger('scenario_id')->default(3);
            $table->unsignedTinyInteger('lang_index')->default(1);
            $table->timestamps();

            $table->unique(['user_id', 'client_uid']);
        });

        Schema::create('tutor_chat_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('tutor_chat_sessions')->cascadeOnDelete();
            $table->string('client_msg_id', 64)->nullable();
            $table->boolean('is_user')->default(false);
            $table->longText('text');
            $table->longText('translation')->nullable();
            $table->text('feedback')->nullable();
            $table->text('correction')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tutor_chat_messages');
        Schema::dropIfExists('tutor_chat_sessions');
    }
};
