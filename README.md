# Enova v2

Versão melhorada do projeto acadêmico Enova (FIAP, 2024).

- `web/`: React + Vite + TypeScript + Tailwind
- `api/`: Laravel + SQLite (autenticação com Sanctum)

## Rodar

API (primeira vez: `composer install`, copiar `.env.example` para `.env`, `php artisan key:generate`):

    cd api
    php artisan migrate --seed
    php artisan serve

Front:

    cd web
    npm install
    npm run dev

Abra http://localhost:5180. A conta de demonstração está em `api/database/seeders/DatabaseSeeder.php`.
Os dados do seeder são fictícios.
