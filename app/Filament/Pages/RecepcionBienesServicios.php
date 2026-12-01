<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;
use UnitEnum;

class RecepcionBienesServicios extends Page
{
    protected static ?string $navigationLabel = 'Recepción de Bienes y/o Servicios';

    protected static ?string $title = 'Recepción de Bienes y/o Servicios';

    protected static string | UnitEnum | null $navigationGroup = 'Compras';

    protected static ?int $navigationSort = 30;

    protected static ?string $slug = 'recepcion-bienes-servicios';

    protected string $view = 'filament.pages.recepcion-bienes-servicios';
}