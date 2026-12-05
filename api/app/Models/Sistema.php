<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Sistema extends Model
{
    public const TIPOS = ['Solar', 'Eólica'];

    public const STATUS = ['Ativo', 'Inativo', 'Manutenção'];

    protected $table = 'sistemas';

    protected $fillable = ['tipo', 'localizacao', 'capacidade_kw', 'instalado_em', 'status'];

    protected function casts(): array
    {
        return ['capacidade_kw' => 'float', 'instalado_em' => 'date:Y-m-d'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function manutencoes(): HasMany
    {
        return $this->hasMany(Manutencao::class);
    }

    public function analises(): HasMany
    {
        return $this->hasMany(Analise::class);
    }
}
