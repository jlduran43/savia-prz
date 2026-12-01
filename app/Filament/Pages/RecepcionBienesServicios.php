<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;
use UnitEnum;
use Filament\Support\Enums\Width;

class RecepcionBienesServicios extends Page
{
    protected static ?string $navigationLabel = 'Recepción de Bienes y/o Servicios';

    protected static ?string $title = 'Recepción de Bienes y/o Servicios';

    protected static string | UnitEnum | null $navigationGroup = 'Compras';

    protected static string|\BackedEnum|null $navigationIcon = null;

    protected static ?int $navigationSort = 3;

    protected static ?string $slug = 'recepcion-bienes-servicios';

    protected string $view = 'filament.pages.recepcion-bienes-servicios';

    protected static bool $shouldRegisterNavigation = true;

    public function getHeading(): string
    {
        return '';
    }

    public function getMaxContentWidth(): Width
    {
        return Width::Full;
    }
}
