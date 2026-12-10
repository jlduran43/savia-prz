<?php

namespace App\Filament\Resources\RrhhAreas;

use App\Filament\Resources\RrhhAreas\Pages\ManageRrhhAreas;
use App\Models\RrhhArea;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Infolists\Components\IconEntry;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class RrhhAreaResource extends Resource
{
    protected static ?string $model = RrhhArea::class;

    protected static ?string $slug = 'areas-de-desempeno';

    protected static ?string $modelLabel = 'área de desempeño';

    protected static ?string $pluralModelLabel = 'áreas de desempeño';

    protected static ?string $navigationLabel = 'Áreas y dependencias';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('nombre')->required()->maxLength(150)->unique(),
            Toggle::make('activo')->label('Área activa')->default(true),
            Repeater::make('dependencias')
                ->relationship()
                ->schema([
                    TextInput::make('nombre')->required()->maxLength(255)->distinct(),
                    Toggle::make('activo')->label('Dependencia activa')->default(true),
                ])
                ->columns(2)
                ->columnSpanFull()
                ->defaultItems(0)
                ->deleteAction(fn (Action $action): Action => $action
                    ->label('Quitar fila')
                    ->icon(Heroicon::XMark)
                    ->visible(fn (array $arguments): bool => isset($arguments['item'])
                        && ! str_starts_with((string) $arguments['item'], 'record-')))
                ->reorderable(false)
                ->addActionLabel('Agregar dependencia'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('nombre')->searchable()->sortable(),
                TextColumn::make('dependencias_count')->label('Dependencias')->counts('dependencias'),
                IconColumn::make('activo')->boolean(),
            ])
            ->defaultSort('nombre')
            ->recordActions([
                ViewAction::make()
                    ->label('Ver')
                    ->modalHeading(fn (RrhhArea $record): string => $record->nombre)
                    ->schema([
                        IconEntry::make('activo')->label('Área activa')->boolean(),
                        RepeatableEntry::make('dependencias')
                            ->placeholder('Sin dependencias registradas')
                            ->schema([
                                TextEntry::make('nombre'),
                                IconEntry::make('activo')->label('Dependencia activa')->boolean(),
                            ])
                            ->columns(2),
                    ]),
                EditAction::make()
                    ->label('Editar')
                    ->color('success')
                    ->modalSubmitAction(fn (Action $action): Action => $action
                        ->label('Guardar cambios')
                        ->color('success')
                        ->extraAttributes([
                            'style' => 'background-color: #157347 !important; color: white !important;',
                        ]))
                    ->databaseTransaction(),
                Action::make('cambiarEstado')
                    ->authorize(fn (RrhhArea $record): bool => static::canEdit($record))
                    ->label(fn (RrhhArea $record): string => $record->activo ? 'Eliminar' : 'Activar')
                    ->icon(fn (RrhhArea $record): Heroicon => $record->activo ? Heroicon::OutlinedTrash : Heroicon::OutlinedCheckCircle)
                    ->color(fn (RrhhArea $record): string => $record->activo ? 'danger' : 'success')
                    ->requiresConfirmation()
                    ->modalIcon(Heroicon::OutlinedExclamationTriangle)
                    ->modalIconColor('danger')
                    ->modalHeading(fn (RrhhArea $record): string => $record->activo ? '¿Desactivar área?' : '¿Activar área?')
                    ->modalDescription(fn (RrhhArea $record): string => $record->activo
                        ? "El área {$record->nombre} dejará de estar disponible al registrar trabajadores. Se conservarán sus dependencias y las fichas existentes."
                        : "El área {$record->nombre} volverá a estar disponible al registrar trabajadores.")
                    ->modalSubmitActionLabel(fn (RrhhArea $record): string => $record->activo ? 'Sí, desactivar' : 'Sí, activar')
                    ->modalCancelActionLabel('Cancelar')
                    ->successNotificationTitle(fn (RrhhArea $record): string => $record->activo ? 'Área activada correctamente' : 'Área desactivada correctamente')
                    ->action(function (RrhhArea $record, Action $action): void {
                        $record->update(['activo' => ! $record->activo]);
                        $action->success();
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageRrhhAreas::route('/')];
    }
}
