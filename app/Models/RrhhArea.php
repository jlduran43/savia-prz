<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RrhhArea extends Model
{
    protected $table = 'rrhh_areas';

    public $timestamps = false;

    protected $fillable = ['nombre', 'activo'];

    protected $casts = ['activo' => 'boolean'];

    public function dependencias(): HasMany
    {
        return $this->hasMany(RrhhDependencia::class, 'area_id');
    }
}
