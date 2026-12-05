<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Manutencao extends Model
{
    public const TIPOS = ['Preventiva', 'Corretiva', 'Emergencial'];

    protected $table = 'manutencoes';

    protected $fillable = ['tipo', 'realizada_em', 'descricao'];

    protected function casts(): array
    {
        return ['realizada_em' => 'date:Y-m-d'];
    }
}
