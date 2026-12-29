<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class RrhhCorreoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->assertSame('sqlite', config('database.default'));
        $this->assertSame(':memory:', config('database.connections.sqlite.database'));

        // Las migraciones históricas de otros módulos utilizan sintaxis exclusiva de MySQL.
        $this->artisan('migrate', ['--path' => array_map(
            fn (string $migration): string => 'database/migrations/'.$migration.'.php',
            [
                '0001_01_01_000000_create_users_table',
                '2026_09_10_164305_create_departamentos_table',
                '2026_09_10_164412_create_cargos_table',
                '2026_09_10_164509_add_datos_organizacionales_to_users_table',
                '2026_11_26_154814_create_rrhh_trabajadores_table',
                '2026_11_26_185301_add_formacion_to_rrhh_trabajadores_table',
                '2026_11_26_190525_create_rrhh_contratos_table',
                '2026_11_26_190753_create_rrhh_historial_laboral_table',
                '2026_11_27_181622_add_dependencia_and_cargo_jefe_inmediato_to_rrhh_trabajadores_table',
                '2026_12_17_000000_allow_partial_rrhh_workers',
                '2026_12_24_000000_unique_rrhh_trabajadores_email',
                '2026_12_04_000000_add_acceso_menu_completo_to_users_table',
            ]
        )])->assertSuccessful();
    }

    public function test_optional_email_and_uniqueness_in_worker_registration(): void
    {
        $user = User::factory()->create(['activo' => true, 'acceso_menu_completo' => true]);
        $this->actingAs($user);
        $url = '/rrhh/trabajadores';
        $this->postJson($url, ['email' => ''])->assertCreated();
        $this->postJson($url, ['email' => null])->assertCreated();
        $this->postJson($url, ['email' => 'invalido'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $email = 'prueba@example.test';
        $id = $this->postJson($url, ['email' => ' PRUEBA@example.test '])->assertCreated()->json('trabajador.id');
        $this->postJson($url, ['email' => $email])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson($url.'/verificar-correo', ['email' => $email])->assertJsonPath('disponible', false);
        $this->postJson($url.'/verificar-correo', ['email' => $email, 'trabajador_id' => $id])->assertJsonPath('disponible', true);
        $this->putJson($url.'/'.$id, ['email' => $email])->assertOk();
        $this->postJson($url, ['email' => $user->email])->assertUnprocessable()->assertJsonValidationErrors('email');
        $linked = $this->postJson($url, ['email' => $user->email, 'usuario_id' => $user->id])->assertCreated();
        $this->putJson($url.'/'.$linked->json('trabajador.id'), ['email' => $user->email])->assertOk();
    }
}
