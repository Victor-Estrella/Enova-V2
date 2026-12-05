<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Avaliacao extends Model
{
    protected $table = 'avaliacoes';

    protected $fillable = ['nome', 'email', 'mensagem', 'nota'];

    protected $hidden = ['email'];
}
