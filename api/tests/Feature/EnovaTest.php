<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EnovaTest extends TestCase
{
    use RefreshDatabase;

    private array $sistema = ['tipo' => 'Solar', 'localizacao' => 'Teste', 'capacidade_kw' => 10, 'instalado_em' => '2020-01-01', 'status' => 'Ativo'];

    public function test_cadastro_e_login(): void
    {
        $conta = ['name' => 'Teste', 'email' => 't@enova.test', 'password' => 'senha-de-teste'];
        $this->postJson('/api/register', $conta)->assertCreated()->assertJsonStructure(['token'])->assertJsonMissingPath('user.password');
        $this->postJson('/api/login', $conta)->assertOk();
        $this->postJson('/api/login', ['email' => $conta['email'], 'password' => 'errada'])->assertUnprocessable();
    }

    public function test_rotas_protegidas_exigem_token(): void
    {
        $this->getJson('/api/sistemas')->assertUnauthorized();
    }

    public function test_usuario_nao_acessa_sistema_alheio(): void
    {
        $alheio = User::factory()->create()->sistemas()->create($this->sistema);
        Sanctum::actingAs(User::factory()->create());

        $this->getJson("/api/sistemas/{$alheio->id}")->assertNotFound();
        $this->deleteJson("/api/sistemas/{$alheio->id}")->assertNotFound();
        $this->postJson("/api/sistemas/{$alheio->id}/analises", [])->assertNotFound();
    }

    public function test_painel_calcula_eficiencia_e_alerta(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $id = $this->postJson('/api/sistemas', $this->sistema)->assertCreated()->json('id');
        $this->postJson("/api/sistemas/$id/analises", ['data' => '2025-01-01', 'producao_kwh' => 80, 'consumo_kwh' => 100])
            ->assertCreated()->assertJsonPath('eficiencia', 80);

        $this->getJson('/api/painel')->assertOk()->assertJsonPath('sistemas', 1)->assertJsonPath('alertas.0.nivel', 'atrasada');
    }
}
