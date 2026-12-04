<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasFactory;

    protected $table = 'articles';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'judul',
        'ringkasan_tips',
        'kategori_artikel',
        'target_risiko',
        'target_faktor',
        'sumber_media',
        'is_realtime',
        'url_artikel',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_realtime' => 'boolean',
        ];
    }
}
