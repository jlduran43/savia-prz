<?php

namespace App\Filament\Resources\RrhhAreas;

use App\Filament\Resources\RrhhAreas\Pages\ManageRrhhAreas;
use App\Models\RrhhArea;
use Filament\Actions\Action;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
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
                EditAction::make()
                    ->modalSubmitAction(fn (Action $action): Action => $action
                        ->label('Guardar cambios')
                        ->color('success')
                        ->extraAttributes([
                            'style' => 'background-color: #157347 !important; color: white !important;',
                        ]))
                    ->databaseTransaction(),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageRrhhAreas::route('/')];
    }
}
