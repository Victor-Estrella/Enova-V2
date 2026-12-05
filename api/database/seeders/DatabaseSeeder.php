<?php

namespace Database\Seeders;

use App\Models\Avaliacao;
use App\Models\User;
use Illuminate\Database\Seeder;

/** Dados fictícios para nenhuma tela abrir vazia. Conta de demonstração, só para uso local. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrCreate(['email' => 'demo@enova.test'], ['name' => 'Conta Demo', 'password' => 'demo-enova-123']);

        if ($user->sistemas()->exists()) {
            return;
        }

        $sistemas = [
            ['Solar', 'Telhado Sede - São Paulo', 75, '2024-03-10', 'Ativo', 20],
            ['Eólica', 'Parque Litoral - Natal', 250, '2023-08-22', 'Ativo', 130],
            ['Solar', 'Galpão Logístico - Campinas', 120, '2024-01-15', 'Manutenção', 240],
        ];

        foreach ($sistemas as $i => [$tipo, $local, $kw, $instalado, $status, $dias]) {
            $sistema = $user->sistemas()->create([
                'tipo' => $tipo, 'localizacao' => $local, 'capacidade_kw' => $kw, 'instalado_em' => $instalado, 'status' => $status,
            ]);
            $sistema->manutencoes()->create(['tipo' => 'Preventiva', 'realizada_em' => today()->subDays($dias), 'descricao' => 'Revisão geral']);

            for ($m = 11; $m >= 0; $m--) {
                $base = $kw * 110;
                $sistema->analises()->create([
                    'data' => today()->startOfMonth()->subMonths($m),
                    'producao_kwh' => round($base * (1 + 0.18 * sin(($m + $i * 3) / 2)), 1),
                    'consumo_kwh' => round($base * (1.08 + 0.06 * cos($m / 3)), 1),
                ]);
            }
        }

        Avaliacao::insert([
            ['nome' => 'Marina', 'email' => 'm@enova.test', 'mensagem' => 'Vi a queda de produção no gráfico antes da conta de luz chegar.', 'nota' => 5, 'created_at' => now(), 'updated_at' => now()],
            ['nome' => 'Rafael', 'email' => 'r@enova.test', 'mensagem' => 'O alerta de manutenção atrasada evitou que o galpão parasse.', 'nota' => 5, 'created_at' => now(), 'updated_at' => now()],
            ['nome' => 'Júlia', 'email' => 'j@enova.test', 'mensagem' => 'Simples de usar. Cadastrei os três sistemas em poucos minutos.', 'nota' => 4, 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
