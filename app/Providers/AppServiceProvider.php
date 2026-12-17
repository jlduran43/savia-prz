<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Filament\Support\Assets\Css;
use Filament\Support\Facades\FilamentAsset;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        FilamentAsset::register([
            Css::make('savia-responsive', asset('css/savia-responsive.css')),
            Css::make(
                'login-prz',
                resource_path('css/filament/login-prz.css')
            ),
        ]);

        Gate::define('rrhh-documentacion', fn (User $user): bool => $user->can('rrhh-gestionar-trabajadores'));

        // Permiso temporal para pruebas de RRHH
        Gate::define('rrhh-gestionar-trabajadores', function (User $user) {
            return (bool) $user->activo;
        });
    }
}
