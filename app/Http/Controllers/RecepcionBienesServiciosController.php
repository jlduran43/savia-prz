<?php

namespace App\Http\Controllers;

class RecepcionBienesserviciosController extends Controller
{
    public function contenido()
    {
        return response()->file(
            resource_path('compras/recepcion-bienes-servicios/index.html'),
            [
                'Content-Type' => 'text/html; charset=UTF-8',
                'Cache-Control' => 'no-store',
            ]
        );
    }
}