<?php

namespace App\Filament\Resources\RrhhAreas\Pages;

use App\Filament\Resources\RrhhAreas\RrhhAreaResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageRrhhAreas extends ManageRecords
{
    protected static string $resource = RrhhAreaResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()->databaseTransaction()];
    }
}
