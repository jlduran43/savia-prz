<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
  Schema::create('recepciones_bienes_servicios', function(Blueprint $table) {
   $table->id(); $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
   $table->string('titulo', 150); $table->string('estado', 20)->default('borrador');
   $table->longText('datos')->nullable(); $table->unsignedBigInteger('revision')->default(0); $table->timestamps();
  });
 }
 public function down(): void { Schema::dropIfExists('recepciones_bienes_servicios'); }
};
