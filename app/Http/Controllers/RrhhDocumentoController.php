<?php

namespace App\Http\Controllers;

use App\Models\RrhhTrabajador;
use App\Models\RrhhTipoDocumento;
use App\Models\RrhhDocumento;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RrhhDocumentoController extends Controller
{
    private const CATEGORIAS = [
        'sin_clasificar' => ['Sin clasificar', false],
        'contratos' => ['Contratos', false],
        'anexos' => ['Anexos y pactos', false],
        'curriculum' => ['Currículum vitae', false],
        'cedula_identidad' => ['Cédula de identidad', false],
        'licencia_conducir' => ['Licencia de conducir', false],
        'liquidaciones' => ['Liquidaciones', true],
        'comprobantes_pago' => ['Comprobantes de pago', true],
        'asistencia' => ['Asistencia', true],
        'horas_extraordinarias' => ['Horas extraordinarias', false],
        'permisos' => ['Permisos administrativos', false],
        'vacaciones' => ['Vacaciones', false],
        'licencias' => ['Licencias médicas', false],
        'amonestaciones' => ['Amonestaciones', false],
        'finiquitos' => ['Finiquitos', false],
        'certificados' => ['Certificados', false],
        'honorarios' => ['Boletas de honorarios', true],
        'informes' => ['Informes de actividades', false],
        'otros' => ['Otros documentos', false],
    ];

    private function autorizar(): void
    {
        Gate::authorize('rrhh-documentacion');
    }

    private function trabajador(int $id): RrhhTrabajador
    {
        return RrhhTrabajador::findOrFail($id);
    }

    private function documento(
        int $trabajadorId,
        int $documentoId
    ): RrhhDocumento {
        return RrhhDocumento::query()
            ->where('trabajador_id', $trabajadorId)
            ->findOrFail($documentoId);
    }

    private function auditar(
        RrhhDocumento $documento,
        string $accion,
        array $detalle = []
    ): void {
        DB::table('rrhh_documentos_auditoria')->insert([
            'documento_id' => $documento->id,
            'usuario_id' => auth()->id(),
            'accion' => $accion,
            'detalle' => json_encode([
                'trabajador_id' => $documento->trabajador_id,
                'tipo_documento_id' => $documento->tipo_documento_id,
                ...$detalle,
            ]),
            'created_at' => now(),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Obtener trabajadores registrados
    |--------------------------------------------------------------------------
    */

    public function trabajadores()
    {
        $this->autorizar();

        return response()->json([
            'trabajadores' => RrhhTrabajador::query()
                ->orderBy('apellido_paterno')
                ->orderBy('apellido_materno')
                ->orderBy('nombres')
                ->get([
                    'id',
                    'usuario_id',
                    'nombres',
                    'apellido_paterno',
                    'apellido_materno',
                    'activo',
                ]),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Obtener categorías y cantidad de documentos
    |--------------------------------------------------------------------------
    */

    public function tipos(int $trabajadorId)
    {
        $this->autorizar();
        $this->trabajador($trabajadorId);

        $tipos = RrhhTipoDocumento::query()
            ->where('activo', true)
            ->withCount([
                'documentos' => function ($query) use ($trabajadorId) {
                    $query->where(
                        'trabajador_id',
                        $trabajadorId
                    );
                },
            ])
            ->orderBy('orden')
            ->get();

        return response()->json([
            'tipos' => $tipos,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Listar documentos de un trabajador
    |--------------------------------------------------------------------------
    */

    public function index(
        Request $request,
        int $trabajadorId
    ) {
        $this->autorizar();
        $this->trabajador($trabajadorId);

        $data = $request->validate([
            'tipo_documento_id' => ['nullable', 'integer'],
            'anio' => ['nullable', 'integer', 'between:1900,9999'],
            'mes' => ['nullable', 'integer', 'between:1,12'],
        ]);

        $documentos = RrhhDocumento::query()
            ->where('trabajador_id', $trabajadorId)
            ->with('tipoDocumento:id,nombre,codigo')
            ->when(
                isset($data['tipo_documento_id']),
                fn ($q) => $q->where(
                    'tipo_documento_id',
                    $data['tipo_documento_id']
                )
            )
            ->when(
                isset($data['anio']),
                fn ($q) => $q->where('anio', $data['anio'])
            )
            ->when(
                isset($data['mes']),
                fn ($q) => $q->where('mes', $data['mes'])
            )
            ->orderByDesc('anio')
            ->orderByDesc('mes')
            ->latest()
            ->get();

        return response()->json([
            'documentos' => $documentos,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Subir documentos
    |--------------------------------------------------------------------------
    */

    public function store(
        Request $request,
        int $trabajadorId
    ) {
        $this->autorizar();

        $trabajador = $this->trabajador($trabajadorId);

        $data = $request->validate([
            'tipo_documento_id' => [
                'required_without:tipo_documento_codigo',
                'nullable',
                'integer',
                'exists:rrhh_tipos_documentos,id',
            ],
            'tipo_documento_codigo' => [
                'required_without:tipo_documento_id',
                'nullable',
                'in:contratos,anexos,curriculum',
                'prohibits:tipo_documento_id',
            ],

            'archivos' => [
                'required',
                'array',
                'min:1',
                'max:10',
            ],

            'archivos.*' => [
                'required',
                'file',
                'max:20480',
                'mimes:pdf,jpg,jpeg,png,doc,docx,xls,xlsx',
            ],

            'anio' => [
                'nullable',
                'integer',
                'between:1900,9999',
            ],

            'mes' => [
                'nullable',
                'integer',
                'between:1,12',
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:2000',
            ],
        ]);

        if (isset($data['tipo_documento_codigo'])) {
            $codigo = $data['tipo_documento_codigo'];
            [$nombre, $requierePeriodo] = self::CATEGORIAS[$codigo];
            $tipo = RrhhTipoDocumento::firstOrCreate(
                ['codigo' => $codigo],
                ['nombre' => $nombre, 'requiere_periodo' => $requierePeriodo, 'activo' => true, 'orden' => match ($codigo) {
                    'contratos' => 1,
                    'anexos' => 2,
                    'curriculum' => 3,
                }],
            );
            if (! $tipo->activo || $tipo->requiere_periodo !== $requierePeriodo) {
                $tipo->update(['activo' => true, 'requiere_periodo' => $requierePeriodo]);
            }
        } else {
            $tipo = RrhhTipoDocumento::query()
                ->where('activo', true)
                ->findOrFail($data['tipo_documento_id']);
        }

        if ($tipo->codigo === 'curriculum') {
            $request->validate(['archivos.*' => ['mimes:pdf,doc,docx']], [
                'archivos.*.mimes' => 'Selecciona un currículum en formato PDF o Word.',
            ]);
        }

        $anio = $data['anio'] ?? null;
        $mes = $data['mes'] ?? null;

        if ($tipo->requiere_periodo && (!$anio || !$mes)) {
            throw ValidationException::withMessages([
                'anio' => 'Debes seleccionar un año y un mes.',
            ]);
        }

        if ($mes && !$anio) {
            throw ValidationException::withMessages([
                'anio' => 'Debes seleccionar un año.',
            ]);
        }

        $directorio = "trabajadores/{$trabajador->id}/{$tipo->codigo}";

        if ($anio) {
            $directorio .= "/{$anio}";
        }

        if ($mes) {
            $directorio .= '/' . str_pad(
                (string) $mes,
                2,
                '0',
                STR_PAD_LEFT
            );
        }

        $rutasGuardadas = [];

        try {
            $documentos = DB::transaction(function () use (
                $request,
                $data,
                $trabajador,
                $tipo,
                $anio,
                $mes,
                $directorio,
                &$rutasGuardadas
            ) {
                $resultado = [];

                foreach ($request->file('archivos') as $archivo) {

                    $extension = $archivo->extension();

                    $nombreAlmacenado =
                        Str::uuid()->toString() . '.' . $extension;

                    $ruta = $archivo->storeAs(
                        $directorio,
                        $nombreAlmacenado,
                        'rrhh_privado'
                    );

                    if (!$ruta) {
                        throw new \RuntimeException(
                            'No fue posible almacenar el archivo.'
                        );
                    }

                    $rutasGuardadas[] = $ruta;

                    $documento = RrhhDocumento::create([
                        'trabajador_id' => $trabajador->id,
                        'tipo_documento_id' => $tipo->id,

                        'nombre_original' => Str::limit(
                            basename(str_replace(
                                '\\',
                                '/',
                                $archivo->getClientOriginalName()
                            )),
                            255,
                            ''
                        ),

                        'nombre_almacenado' => $nombreAlmacenado,
                        'ruta_archivo' => $ruta,
                        'mime_type' => $archivo->getMimeType(),
                        'tamano' => $archivo->getSize(),

                        'anio' => $anio,
                        'mes' => $mes,

                        'observaciones' =>
                            $data['observaciones'] ?? null,

                        'subido_por' => auth()->id(),
                    ]);

                    $this->auditar($documento, 'SUBIDA');

                    $resultado[] = $documento;
                }

                return $resultado;
            });

            return response()->json([
                'ok' => true,
                'message' => 'Documentos guardados correctamente.',
                'documentos' => $documentos,
            ], 201);

        } catch (\Throwable $e) {

            foreach ($rutasGuardadas as $ruta) {
                try {
                    Storage::disk('rrhh_privado')->delete($ruta);
                } catch (\Throwable $cleanupError) {
                    report($cleanupError);
                }
            }

            report($e);

            return response()->json([
                'message' => 'No fue posible guardar los documentos.',
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Previsualizar documento
    |--------------------------------------------------------------------------
    */

    public function preview(
        int $trabajadorId,
        int $documentoId
    ) {
        $this->autorizar();
        $this->trabajador($trabajadorId);

        $documento = $this->documento(
            $trabajadorId,
            $documentoId
        );

        $disk = Storage::disk('rrhh_privado');

        abort_unless(
            $disk->exists($documento->ruta_archivo),
            404
        );

        $permitidos = [
            'application/pdf',
            'image/jpeg',
            'image/png',
        ];

        abort_unless(
            in_array($documento->mime_type, $permitidos, true),
            415,
            'Este documento solo permite descarga.'
        );

        $this->auditar($documento, 'VISUALIZACION');

        $headers = [
            'Content-Type' => $documento->mime_type,
            'Content-Disposition' => 'inline',
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ];

        if ($documento->mime_type !== 'application/pdf') {
            return $disk->response($documento->ruta_archivo, $documento->nombre_original, $headers);
        }

        return response()->file($disk->path($documento->ruta_archivo), $headers);
    }

    /*
    |--------------------------------------------------------------------------
    | Descargar documento
    |--------------------------------------------------------------------------
    */

    public function download(
        int $trabajadorId,
        int $documentoId
    ) {
        $this->autorizar();
        $this->trabajador($trabajadorId);

        $documento = $this->documento(
            $trabajadorId,
            $documentoId
        );

        $disk = Storage::disk('rrhh_privado');

        abort_unless(
            $disk->exists($documento->ruta_archivo),
            404
        );

        $this->auditar($documento, 'DESCARGA');

        return $disk->download(
            $documento->ruta_archivo,
            $documento->nombre_original,
            [
                'Cache-Control' => 'private, no-store',
                'X-Content-Type-Options' => 'nosniff',
            ]
        );
    }

    public function rename(Request $request, int $trabajadorId, int $documentoId): \Illuminate\Http\JsonResponse
    {
        $this->autorizar();
        $this->trabajador($trabajadorId);
        $data = $request->validate(['nombre' => ['required', 'string', 'max:255']]);
        $nombre = trim($data['nombre']);

        if ($nombre === '' || preg_match('~[\\x00-\\x1f\\x7f/\\\\\\\\:*?"<>|]~u', $nombre)) {
            throw ValidationException::withMessages(['nombre' => 'Ingresa un nombre de archivo válido.']);
        }

        DB::transaction(function () use ($trabajadorId, $documentoId, $nombre): void {
            $documento = RrhhDocumento::query()->where('trabajador_id', $trabajadorId)
                ->lockForUpdate()->findOrFail($documentoId);
            $extension = pathinfo($documento->nombre_original, PATHINFO_EXTENSION);
            if (strcasecmp($extension, pathinfo($nombre, PATHINFO_EXTENSION)) !== 0) {
                throw ValidationException::withMessages(['nombre' => 'Conserva la extensión del archivo original.']);
            }

            if ($nombre !== $documento->nombre_original) {
                if (RrhhDocumento::query()->where('trabajador_id', $trabajadorId)
                    ->whereKeyNot($documento->id)->whereRaw('LOWER(nombre_original) = ?', [Str::lower($nombre)])->exists()) {
                    throw ValidationException::withMessages(['nombre' => 'Nombre ya utilizado por otro archivo.']);
                }
                $anterior = $documento->nombre_original;
                $documento->update(['nombre_original' => $nombre]);
                $this->auditar($documento, 'RENOMBRE', ['nombre_anterior' => $anterior, 'nombre_nuevo' => $nombre]);
            }
        });

        return response()->json(['ok' => true, 'message' => 'Nombre actualizado.']);
    }

    public function move(Request $request, int $trabajadorId, int $documentoId): \Illuminate\Http\JsonResponse
    {
        $this->autorizar();
        $this->trabajador($trabajadorId);
        $data = $request->validate([
            'tipo_documento_id' => ['required_without:tipo_documento_codigo', 'nullable', 'integer', 'exists:rrhh_tipos_documentos,id'],
            'tipo_documento_codigo' => ['required_without:tipo_documento_id', 'nullable', 'prohibits:tipo_documento_id', Rule::in(array_keys(self::CATEGORIAS))],
            'anio' => ['nullable', 'integer', 'between:1900,9999'],
            'mes' => ['nullable', 'integer', 'between:1,12'],
        ]);

        $disk = Storage::disk('rrhh_privado');
        $rutaAnterior = null;
        $rutaNueva = null;

        try {
            DB::transaction(function () use ($data, $trabajadorId, $documentoId, $disk, &$rutaAnterior, &$rutaNueva): void {
                $documento = RrhhDocumento::query()->where('trabajador_id', $trabajadorId)
                    ->lockForUpdate()->findOrFail($documentoId);

                if (isset($data['tipo_documento_codigo'])) {
                    $codigo = $data['tipo_documento_codigo'];
                    [$nombre, $requierePeriodo] = self::CATEGORIAS[$codigo];
                    $tipo = RrhhTipoDocumento::firstOrCreate(['codigo' => $codigo], [
                        'nombre' => $nombre, 'requiere_periodo' => $requierePeriodo, 'activo' => true,
                    ]);
                } else {
                    $tipo = RrhhTipoDocumento::findOrFail($data['tipo_documento_id']);
                }

                if (! $tipo->activo) {
                    throw ValidationException::withMessages(['tipo_documento_id' => 'La categoría seleccionada no está activa.']);
                }

                $anio = $data['anio'] ?? $documento->anio;
                $mes = $data['mes'] ?? $documento->mes;
                if (($tipo->requiere_periodo && (! $anio || ! $mes)) || ($mes && ! $anio)) {
                    throw ValidationException::withMessages(['anio' => 'Selecciona el año y mes del documento.']);
                }

                if ((int) $documento->tipo_documento_id === $tipo->id && $anio == $documento->anio && $mes == $documento->mes) {
                    return;
                }

                $directorio = "trabajadores/{$trabajadorId}/{$tipo->codigo}";
                if ($anio) {
                    $directorio .= "/{$anio}";
                }
                if ($mes) {
                    $directorio .= '/'.str_pad((string) $mes, 2, '0', STR_PAD_LEFT);
                }

                $nombreAlmacenado = Str::uuid()->toString().'.'.pathinfo($documento->nombre_almacenado, PATHINFO_EXTENSION);
                $rutaAnterior = $documento->ruta_archivo;
                $rutaNueva = $directorio.'/'.$nombreAlmacenado;
                if (! $disk->copy($rutaAnterior, $rutaNueva)) {
                    throw new \RuntimeException('No se pudo trasladar el archivo.');
                }

                $tipoAnterior = $documento->tipo_documento_id;
                $documento->update([
                    'tipo_documento_id' => $tipo->id, 'ruta_archivo' => $rutaNueva,
                    'nombre_almacenado' => $nombreAlmacenado, 'anio' => $anio, 'mes' => $mes,
                ]);
                $this->auditar($documento, 'TRASLADO', ['tipo_anterior_id' => $tipoAnterior]);
            });
        } catch (\Throwable $error) {
            if ($rutaNueva) {
                try {
                    $disk->delete($rutaNueva);
                } catch (\Throwable $cleanupError) {
                    report($cleanupError);
                }
            }
            throw $error;
        }

        // Si falla la limpieza, conservar la copia anterior evita perder el archivo.
        if ($rutaAnterior) {
            try {
                if (! $disk->delete($rutaAnterior)) {
                    report(new \RuntimeException('No se pudo limpiar la ubicación anterior de un documento RRHH.'));
                }
            } catch (\Throwable $cleanupError) {
                report($cleanupError);
            }
        }

        return response()->json(['ok' => true, 'message' => 'Documento movido correctamente.']);
    }

    /*
    |--------------------------------------------------------------------------
    | Mover documento a papelera
    |--------------------------------------------------------------------------
    */

    public function destroy(
        int $trabajadorId,
        int $documentoId
    ) {
        $this->autorizar();
        $this->trabajador($trabajadorId);

        $documento = $this->documento(
            $trabajadorId,
            $documentoId
        );

        DB::transaction(function () use ($documento) {
            $documento->delete();

            $this->auditar($documento, 'ELIMINACION');
        });

        return response()->json([
            'ok' => true,
            'message' => 'Documento movido a papelera.',
        ]);
    }
}
