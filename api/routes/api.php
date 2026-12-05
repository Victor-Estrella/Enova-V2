<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SistemaController;
use App\Models\Avaliacao;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:20,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('avaliacoes', fn (Request $request) => response()->json(Avaliacao::create($request->validate([
        'nome' => ['required', 'string', 'max:100'],
        'email' => ['required', 'email', 'max:255'],
        'mensagem' => ['required', 'string', 'max:500'],
        'nota' => ['required', 'integer', 'between:1,5'],
    ])), 201));
});

Route::get('avaliacoes', fn () => Avaliacao::latest()->latest('id')->take(6)->get());

Route::middleware('auth:sanctum')->group(function () {
    Route::get('me', fn (Request $request) => $request->user());
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('painel', [SistemaController::class, 'painel']);
    Route::apiResource('sistemas', SistemaController::class)->parameters(['sistemas' => 'id']);
    Route::post('sistemas/{id}/manutencoes', [SistemaController::class, 'storeManutencao']);
    Route::post('sistemas/{id}/analises', [SistemaController::class, 'storeAnalise']);
});
