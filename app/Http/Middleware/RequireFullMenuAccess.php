<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireFullMenuAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $restricted = $request->routeIs('compras.*', 'filament.admin.resources.*', 'filament.ingresos.pages.*', 'filament.ingresos.resources.*', 'filament.exports.*', 'filament.imports.*')
            || ($request->routeIs('filament.admin.pages.*') && ! $request->routeIs('filament.admin.pages.dashboard'))
            || $request->is('rrhh/*', 'rrhh-documentos/*', 'exportar-registros');

        if ($restricted) {
            abort_unless($request->user()?->canAccessFullMenu(), 403);
        }

        return $next($request);
    }
}
