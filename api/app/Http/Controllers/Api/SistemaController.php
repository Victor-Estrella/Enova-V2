<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Analise;
use App\Models\Sistema;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SistemaController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->sistemas()->orderBy('localizacao')->get();
    }

    public function store(Request $request)
    {
        return response()->json($request->user()->sistemas()->create($this->validated($request)), 201);
    }

    public function show(Request $request, int $id)
    {
        return $this->owned($request, $id)->load([
            'manutencoes' => fn ($q) => $q->orderByDesc('realizada_em'),
            'analises' => fn ($q) => $q->orderBy('data'),
        ]);
    }

    public function update(Request $request, int $id)
    {
        $sistema = $this->owned($request, $id);
        $sistema->update($this->validated($request));

        return $sistema;
    }

    public function destroy(Request $request, int $id)
    {
        $this->owned($request, $id)->delete();

        return response()->noContent();
    }

    public function storeManutencao(Request $request, int $id)
    {
        $sistema = $this->owned($request, $id);
        $data = $request->validate([
            'tipo' => ['required', Rule::in(\App\Models\Manutencao::TIPOS)],
            'realizada_em' => ['required', 'date', 'before_or_equal:today'],
            'descricao' => ['nullable', 'string', 'max:255'],
        ]);

        return response()->json($sistema->manutencoes()->create($data), 201);
    }

    public function storeAnalise(Request $request, int $id)
    {
        $sistema = $this->owned($request, $id);
        $data = $request->validate([
            'data' => ['required', 'date', 'before_or_equal:today'],
            'producao_kwh' => ['required', 'numeric', 'gt:0'],
            'consumo_kwh' => ['required', 'numeric', 'gt:0'],
        ]);

        return response()->json($sistema->analises()->create($data), 201);
    }

    /** Números do painel, somando todos os sistemas do usuário. */
    public function painel(Request $request)
    {
        $sistemas = $request->user()->sistemas()->with(['analises', 'manutencoes'])->get();
        $analises = $sistemas->flatMap->analises;

        $meses = $analises->groupBy(fn ($a) => $a->data->format('Y-m'))
            ->sortKeys()
            ->map(fn ($grupo, $mes) => [
                'mes' => $mes,
                'producao_kwh' => round($grupo->sum('producao_kwh'), 1),
                'consumo_kwh' => round($grupo->sum('consumo_kwh'), 1),
            ])->values()->take(-12)->values();

        // sem manutenção nenhuma, o prazo conta a partir da instalação
        $alertas = $sistemas->map(function (Sistema $s) {
            $ultima = $s->manutencoes->max('realizada_em') ?? $s->instalado_em;
            $dias = (int) $ultima->diffInDays(today());

            return ['sistema_id' => $s->id, 'localizacao' => $s->localizacao, 'tipo' => $s->tipo, 'dias' => $dias,
                'nivel' => $dias > 180 ? 'atrasada' : ($dias > 90 ? 'proxima' : 'em_dia')];
        })->where('nivel', '!=', 'em_dia')->sortByDesc('dias')->values();

        return [
            'sistemas' => $sistemas->count(),
            'ativos' => $sistemas->where('status', 'Ativo')->count(),
            'capacidade_kw' => round($sistemas->sum('capacidade_kw'), 1),
            'eficiencia' => Analise::calcular($analises->sum('producao_kwh'), $analises->sum('consumo_kwh')),
            'meses' => $meses,
            'alertas' => $alertas,
        ];
    }

    /** Sistema de outro usuário responde 404, sem revelar que existe. */
    private function owned(Request $request, int $id): Sistema
    {
        return $request->user()->sistemas()->findOrFail($id);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'tipo' => ['required', Rule::in(Sistema::TIPOS)],
            'localizacao' => ['required', 'string', 'max:255'],
            'capacidade_kw' => ['required', 'numeric', 'gt:0'],
            'instalado_em' => ['required', 'date', 'before_or_equal:today'],
            'status' => ['required', Rule::in(Sistema::STATUS)],
        ]);
    }
}
