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
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('judul');
            $table->text('ringkasan_tips');
            $table->string('kategori_artikel');
            $table->string('target_risiko');
            $table->string('target_faktor');
            $table->string('sumber_media');
            $table->boolean('is_realtime')->default(false);
            $table->string('url_artikel')->unique();
            $table->timestamps();

            $table->index(['target_risiko', 'target_faktor'], 'articles_risiko_faktor_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};
