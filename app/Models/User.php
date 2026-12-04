<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Relations\HasOne;

class User extends Authenticatable implements FilamentUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'apellido_paterno',
        'apellido_materno',
        'rut',
        'email',
        'password',
        'departamento_id',
        'cargo_id',
        'jefe_id',
        'rol',
        'activo',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'acceso_menu_completo' => 'boolean',
        ];
    }

    public function departamento()
    {
        return $this->belongsTo(Departamento::class, 'departamento_id');
    }

    public function cargo()
    {
        return $this->belongsTo(Cargo::class);
    }

    public function jefe()
    {
        return $this->belongsTo(User::class, 'jefe_id');
    }

    public function subordinados()
    {
        return $this->hasMany(User::class, 'jefe_id');
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return true;
    }

    public function canAccessFullMenu(): bool
    {
        return (bool) $this->acceso_menu_completo;
    }

    // Carpetas creadas por el usuario
    public function carpetasCreadas()
    {
        return $this->hasMany(
            DocumentoCarpeta::class,
            'creado_por'
        );
    }

    // Documentos subidos por el usuario
    public function documentosSubidos()
    {
        return $this->hasMany(
            Documento::class,
            'subido_por'
        );
    }

    public function documentosCompartidos()
    {
        return $this->belongsToMany(
            Documento::class,
            'documento_usuario',
            'user_id',
            'documento_id'
        )->withTimestamps();
    }

    protected static function booted(): void
    {
        static::saving(function (User $user): void {
            if (
                filled($user->apellido_paterno) &&
                filled($user->apellido_materno)
            ) {
                $user->apellido = trim(
                    $user->apellido_paterno . ' ' .
                        $user->apellido_materno
                );
            }
        });
    }

    public function trabajador(): HasOne
    {
        return $this->hasOne(
            RrhhTrabajador::class,
            'usuario_id'
        );
    }
}
