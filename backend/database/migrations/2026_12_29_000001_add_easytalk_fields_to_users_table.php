<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('avatar_url', 512)->default('https://api.dicebear.com/11.x/notionists/svg?seed=EasyTalk&backgroundColor=c7d2fe');
            $table->unsignedTinyInteger('learning_lang')->default(1);
            $table->unsignedTinyInteger('native_lang')->default(1);
            $table->json('courses')->nullable();
            $table->string('proficiency_level', 32)->default('Beginner');
            $table->string('learning_goal', 64)->default('Everyday conversations');
            $table->unsignedInteger('xp')->default(0)->index();
            $table->unsignedInteger('streak')->default(0);
            $table->date('last_active_date')->nullable();
            $table->string('api_token', 80)->nullable()->unique();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'avatar_url',
                'learning_lang',
                'native_lang',
                'courses',
                'proficiency_level',
                'learning_goal',
                'xp',
                'streak',
                'last_active_date',
                'api_token',
            ]);
        });
    }
};
