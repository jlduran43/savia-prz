<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $workers = DB::table('rrhh_trabajadores');
        $duplicates = (clone $workers)->whereRaw("TRIM(email) <> ''")
            ->selectRaw('LOWER(TRIM(email)) as correo')
            ->groupByRaw('LOWER(TRIM(email))')->havingRaw('COUNT(*) > 1')->exists();

        if ($duplicates) {
            throw new RuntimeException('Hay correos repetidos en RRHH. Revisa las fichas antes de crear el índice único.');
        }

        (clone $workers)->whereRaw("TRIM(email) = ''")->update(['email' => null]);
        $workers->whereNotNull('email')->update(['email' => DB::raw('LOWER(TRIM(email))')]);
        Schema::table('rrhh_trabajadores', function (Blueprint $table): void {
            $table->unique('email');
        });
    }

    public function down(): void
    {
        Schema::table('rrhh_trabajadores', function (Blueprint $table): void {
            $table->dropUnique(['email']);
        });
    }
};
