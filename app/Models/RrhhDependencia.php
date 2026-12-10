<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RrhhDependencia extends Model
{
    protected $table = 'rrhh_dependencias';

    public $timestamps = false;

    protected $fillable = ['nombre', 'activo'];

    protected $casts = ['activo' => 'boolean'];
}
