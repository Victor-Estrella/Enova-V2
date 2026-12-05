<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Analise extends Model
{
    protected $table = 'analises';

    protected $fillable = ['data', 'producao_kwh', 'consumo_kwh'];

    protected $appends = ['eficiencia', 'resumo'];

    protected function casts(): array
    {
        return ['data' => 'date:Y-m-d', 'producao_kwh' => 'float', 'consumo_kwh' => 'float'];
    }

    /** Produção sobre consumo, em %. Calculada aqui para nunca divergir dos dados. */
    public function getEficienciaAttribute(): float
    {
        return self::calcular($this->producao_kwh, $this->consumo_kwh);
    }

    public static function calcular(float $producao, float $consumo): float
    {
        return $consumo > 0 ? round($producao / $consumo * 100, 1) : 0.0;
    }

    public function getResumoAttribute(): string
    {
        return match (true) {
            $this->eficiencia < 50 => 'Eficiência baixa: verifique o sistema.',
            $this->eficiencia < 80 => 'Eficiência moderada: pode ser otimizada.',
            default => 'Eficiência alta: sistema operando bem.',
        };
    }
}
