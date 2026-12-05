<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sistemas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('tipo');
            $table->string('localizacao');
            $table->double('capacidade_kw');
            $table->date('instalado_em');
            $table->string('status');
            $table->timestamps();
        });

        Schema::create('manutencoes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sistema_id')->constrained('sistemas')->cascadeOnDelete();
            $table->string('tipo');
            $table->date('realizada_em');
            $table->string('descricao')->nullable();
            $table->timestamps();
        });

        Schema::create('analises', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sistema_id')->constrained('sistemas')->cascadeOnDelete();
            $table->date('data');
            $table->double('producao_kwh');
            $table->double('consumo_kwh');
            $table->timestamps();
        });

        Schema::create('avaliacoes', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->string('email');
            $table->text('mensagem');
            $table->unsignedTinyInteger('nota');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['avaliacoes', 'analises', 'manutencoes', 'sistemas'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
