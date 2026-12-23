<?php

namespace Tests\Feature;

use App\Models\RrhhDocumento;
use App\Models\RrhhTrabajador;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class RrhhDocumentoGestionTest extends TestCase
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
                '2026_11_26_154822_create_rrhh_tipos_documentos_table',
                '2026_11_26_154831_create_rrhh_documentos_table',
                '2026_11_26_154839_create_rrhh_documentos_auditoria_table',
                '2026_12_04_000000_add_acceso_menu_completo_to_users_table',
            ]
        )])->assertSuccessful();
    }

    public function test_contracts_and_annexes_can_be_managed_in_their_respective_categories(): void
    {
        Storage::fake('rrhh_privado');
        $user = User::factory()->create(['activo' => true, 'acceso_menu_completo' => true]);
        $worker = RrhhTrabajador::create(['rut' => '111111111', 'nombres' => 'Persona', 'apellido_paterno' => 'Prueba']);
        $base = '/rrhh-documentos/'.$worker->id;

        $response = $this->actingAs($user)->post($base, [
            'tipo_documento_codigo' => 'contratos',
            'archivos' => [UploadedFile::fake()->create('contrato.pdf', 3, 'application/pdf')],
            'observaciones' => 'SAVIA_CONTRATO:{"modalidad":"general","fecha":"2026-12-22"}',
        ], ['Accept' => 'application/json'])->assertCreated();

        $document = RrhhDocumento::findOrFail($response->json('documentos.0.id'));
        $url = $base.'/'.$document->id;
        $path = $document->ruta_archivo;
        Storage::disk('rrhh_privado')->assertExists($path);

        $this->patchJson($url.'/renombrar', ['nombre' => 'PRZ_PRUEBA_CONTRATO.pdf'])->assertOk();
        $this->assertSame('PRZ_PRUEBA_CONTRATO.pdf', $document->fresh()->nombre_original);
        $this->patchJson($url.'/renombrar', ['nombre' => 'contrato.exe'])->assertUnprocessable();
        $this->patchJson($url.'/renombrar', ['nombre' => '../contrato.pdf'])->assertUnprocessable();
        $this->patchJson($url.'/renombrar', ['nombre' => 'carpeta\\contrato.pdf'])->assertUnprocessable();

        $this->patchJson($url.'/mover', ['tipo_documento_codigo' => 'sin_clasificar'])->assertOk();
        $document->refresh();
        $this->assertSame('sin_clasificar', $document->tipoDocumento->codigo);
        $this->assertStringContainsString('/sin_clasificar/', $document->ruta_archivo);
        Storage::disk('rrhh_privado')->assertExists($document->ruta_archivo);
        Storage::disk('rrhh_privado')->assertMissing($path);
        $this->get($url.'/download')->assertOk()->assertDownload('PRZ_PRUEBA_CONTRATO.pdf');

        $this->patchJson($url.'/mover', ['tipo_documento_codigo' => 'liquidaciones'])->assertUnprocessable();
        $this->patchJson($url.'/mover', ['tipo_documento_codigo' => 'liquidaciones', 'anio' => 2026, 'mes' => 12])->assertOk();
        $document->refresh();
        $this->assertStringContainsString('/liquidaciones/2026/12/', $document->ruta_archivo);
        Storage::disk('rrhh_privado')->assertExists($document->ruta_archivo);

        $this->deleteJson($url)->assertOk();
        $this->assertSoftDeleted($document);
        $this->getJson($base)->assertOk()->assertJsonCount(0, 'documentos');
        $this->assertDatabaseHas('rrhh_documentos_auditoria', ['documento_id' => $document->id, 'accion' => 'RENOMBRE']);
        $this->assertDatabaseHas('rrhh_documentos_auditoria', ['documento_id' => $document->id, 'accion' => 'TRASLADO']);

        $metadata = 'SAVIA_ANEXO:{"modalidad":"ct","fecha":"2026-12-23","nombre_origen":"anexo.pdf"}';

        $response = $this->actingAs($user)->post($base, [
            'tipo_documento_codigo' => 'anexos',
            'archivos' => [UploadedFile::fake()->create('PRZ_PRUEBA_ANEXO_20261223_01.pdf', 3, 'application/pdf')],
            'observaciones' => $metadata,
        ], ['Accept' => 'application/json'])->assertCreated();

        $document = RrhhDocumento::findOrFail($response->json('documentos.0.id'));
        $this->assertSame($metadata, $document->observaciones);
        $this->assertSame('anexos', $document->tipoDocumento->codigo);
        $this->assertStringContainsString('/anexos/', $document->ruta_archivo);
        Storage::disk('rrhh_privado')->assertExists($document->ruta_archivo);
        $this->getJson($base)->assertOk()->assertJsonPath('documentos.0.tipo_documento.codigo', 'anexos');
        $this->get($base.'/'.$document->id.'/download')->assertOk()->assertDownload('PRZ_PRUEBA_ANEXO_20261223_01.pdf');

        $cv = $this->post($base, [
            'tipo_documento_codigo' => 'curriculum',
            'archivos' => [UploadedFile::fake()->create('curriculum.docx', 3, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')],
            'observaciones' => 'SAVIA_CV:{"nombre_origen":"curriculum.docx"}',
        ], ['Accept' => 'application/json'])->assertCreated();

        $document = RrhhDocumento::findOrFail($cv->json('documentos.0.id'));
        $this->assertSame('curriculum', $document->tipoDocumento->codigo);
        $this->assertNull($document->anio);
        $this->assertNull($document->mes);
        Storage::disk('rrhh_privado')->assertExists($document->ruta_archivo);

        $this->post($base, [
            'tipo_documento_codigo' => 'curriculum',
            'archivos' => [UploadedFile::fake()->create('foto.jpg', 3, 'image/jpeg')],
        ], ['Accept' => 'application/json'])->assertUnprocessable();
    }
}
