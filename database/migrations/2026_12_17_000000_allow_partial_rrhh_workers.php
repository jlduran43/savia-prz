<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rrhh_trabajadores', function (Blueprint $table): void {
            $table->string('rut', 15)->nullable()->change();
            $table->string('nombres', 150)->nullable()->change();
            $table->string('apellido_paterno', 80)->nullable()->change();
        });
        Schema::table('rrhh_contratos', function (Blueprint $table): void {
            $table->unsignedSmallInteger('numero_dependientes')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('rrhh_trabajadores', function (Blueprint $table): void {
            $table->string('rut', 15)->nullable(false)->change();
            $table->string('nombres', 150)->nullable(false)->change();
            $table->string('apellido_paterno', 80)->nullable(false)->change();
        });
        Schema::table('rrhh_contratos', function (Blueprint $table): void {
            $table->dropColumn('numero_dependientes');
        });
    }
};
