<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('acceso_menu_completo')->default(false);
        });

        DB::table('users')->whereIn(DB::raw('LOWER(email)'), [
            'jlduran@prz.cl',
            'emanuel.beltran@prz.cl',
            'admin@prz.cl',
        ])->update(['acceso_menu_completo' => true]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('acceso_menu_completo');
        });
    }
};
