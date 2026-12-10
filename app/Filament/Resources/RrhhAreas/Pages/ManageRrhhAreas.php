<?php

namespace App\Filament\Resources\RrhhAreas\Pages;

use App\Filament\Resources\RrhhAreas\RrhhAreaResource;
use App\Models\RrhhArea;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ManageRecords;

class ManageRrhhAreas extends ManageRecords
{
    protected static string $resource = RrhhAreaResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('agregarDependencia')
                ->label('Agregar dependencia')
                ->extraAttributes(['class' => 'btn-verde-pdf'])
                ->modalHeading('Agregar dependencia')
                ->modalSubmitActionLabel('Guardar dependencia')
                ->modalSubmitAction(fn (Action $action): Action => $action
                    ->extraAttributes(['class' => 'btn-verde-pdf']))
                ->successNotificationTitle('Dependencia registrada en el área')
                ->schema([
                    Select::make('area_id')
                        ->label('Área de desempeño')
                        ->options(fn () => RrhhArea::query()->where('activo', true)->orderBy('nombre')->pluck('nombre', 'id'))
                        ->searchable()
                        ->required(),
                    TextInput::make('nombre')
                        ->label('Nombre de la dependencia')
                        ->trim()
                        ->required()
                        ->maxLength(255),
                ])
                ->databaseTransaction()
                ->action(function (array $data, Action $action): void {
                    $area = RrhhArea::query()
                        ->where('activo', true)
                        ->lockForUpdate()
                        ->findOrFail($data['area_id']);

                    abort_unless(RrhhAreaResource::canEdit($area), 403);

                    $dependencia = $area->dependencias()->firstOrCreate(
                        ['nombre' => $data['nombre']],
                        ['activo' => true],
                    );

                    if (! $dependencia->wasRecentlyCreated) {
                        Notification::make()
                            ->title('Esta dependencia ya existe en el área')
                            ->body($dependencia->activo ? null : 'Puedes activarla desde Editar en la fila del área.')
                            ->warning()
                            ->send();

                        $action->halt();
                    }
                }),
            CreateAction::make()
                ->label('Crear área de desempeño')
                ->extraAttributes(['class' => 'btn-verde-pdf'])
                ->modalSubmitAction(fn (Action $action): Action => $action
                    ->label('Crear')
                    ->color('success')
                    ->extraAttributes([
                        'style' => 'background-color: #15803d !important; color: white !important;',
                    ]))
                ->createAnother(false)
                ->databaseTransaction(),
        ];
    }
}
