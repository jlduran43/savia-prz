<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rrhh_areas', function (Blueprint $table): void {
            $table->id();
            $table->string('nombre', 150)->unique();
            $table->boolean('activo')->default(true);
        });

        Schema::create('rrhh_dependencias', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('area_id')->constrained('rrhh_areas')->restrictOnDelete();
            $table->string('nombre', 255);
            $table->boolean('activo')->default(true);
            $table->unique(['area_id', 'nombre']);
        });

        DB::table('rrhh_areas')->insert(array_map(
            fn (string $nombre): array => ['nombre' => $nombre],
            ['PRZ general', 'Administración', 'Operaciones', 'Museo', 'Marketing', 'Otra'],
        ));
    }

    public function down(): void
    {
        Schema::dropIfExists('rrhh_dependencias');
        Schema::dropIfExists('rrhh_areas');
    }
};
