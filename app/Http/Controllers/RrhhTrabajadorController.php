<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\RrhhArea;
use App\Models\RrhhTrabajador;
use App\Models\RrhhContrato;
use App\Models\RrhhHistorialLaboral;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RrhhTrabajadorController extends Controller
{
    private const MENSAJES_VALIDACION = [
        'string' => 'Ingresa texto en el campo :attribute.',
        'integer' => 'Ingresa un número entero en el campo :attribute.',
        'boolean' => 'El campo :attribute debe ser verdadero o falso.',
        'max.string' => 'El campo :attribute admite hasta :max caracteres.',
        'max.numeric' => 'El campo :attribute debe ser menor o igual a :max.',
        'min.numeric' => 'El campo :attribute debe ser mayor o igual a :min.',
        'in' => 'Selecciona una opción válida para :attribute.',
        'email' => 'Ingresa una dirección de correo válida.',
        'exists' => 'Selecciona un valor existente para :attribute.',
        'date_format' => 'Ingresa una fecha válida para :attribute.',
        'fecha_nacimiento.before_or_equal' => 'La fecha de nacimiento no puede ser posterior a hoy.',
        'fecha_ingreso.after_or_equal' => 'La fecha de ingreso debe ser igual o posterior a la fecha de nacimiento.',
        'fecha_inicio.after_or_equal' => 'La fecha de inicio contractual debe ser igual o posterior a la fecha de ingreso.',
        'fecha_termino.after_or_equal' => 'La fecha de término contractual debe ser igual o posterior a la fecha de inicio contractual.',
        'fecha_desvinculacion.after_or_equal' => 'La fecha de desvinculación debe ser igual o posterior a la fecha de inicio contractual.',
    ];

    private const NOMBRES_CAMPOS = [
        'usuario_id' => 'usuario SAVIA',
        'apellido_paterno' => 'primer apellido',
        'apellido_materno' => 'segundo apellido',
        'fecha_nacimiento' => 'fecha de nacimiento',
        'fecha_ingreso' => 'fecha de ingreso',
        'fecha_inicio' => 'fecha de inicio contractual',
        'fecha_termino' => 'fecha de término contractual',
        'fecha_desvinculacion' => 'fecha de desvinculación',
        'email' => 'correo institucional',
        'telefono' => 'teléfono institucional',
        'formacion' => 'profesión o formación',
        'observacion' => 'observación interna',
        'tipo_contrato' => 'modalidad de contrato',
        'tipo_jornada' => 'jornada laboral',
        'detalle_part_time' => 'detalle de jornada parcial',
        'otra_jornada' => 'especificación de jornada',
        'area' => 'área de desempeño',
        'numero_dependientes' => 'número de personas a cargo',
        'estado_vinculo' => 'estado contractual',
        'situacion_administrativa' => 'situación administrativa',
    ];

    /*
    |--------------------------------------------------------------------------
    | Autorizar acceso
    |--------------------------------------------------------------------------
    */

    private function autorizar(): void
    {
        Gate::authorize('rrhh-gestionar-trabajadores');
    }

    /*
    |--------------------------------------------------------------------------
    | Normalizar RUT
    |--------------------------------------------------------------------------
    */

    private function normalizarRut(string $rut): string
    {
        return strtoupper(
            preg_replace('/[^0-9kK]/', '', $rut)
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Validar dígito verificador del RUT
    |--------------------------------------------------------------------------
    */

    private function rutValido(string $rut): bool
    {
        $rut = $this->normalizarRut($rut);

        if (!preg_match('/^[1-9][0-9]{5,7}[0-9K]$/', $rut)) {
            return false;
        }

        $numero = substr($rut, 0, -1);
        $dv = substr($rut, -1);

        $suma = 0;
        $multiplicador = 2;

        for ($i = strlen($numero) - 1; $i >= 0; $i--) {

            $suma += (int) $numero[$i] * $multiplicador;

            $multiplicador = $multiplicador === 7
                ? 2
                : $multiplicador + 1;
        }

        $resultado = 11 - ($suma % 11);

        $dvCalculado = match ($resultado) {
            11 => '0',
            10 => 'K',
            default => (string) $resultado,
        };

        return $dv === $dvCalculado;
    }

    /*
    |--------------------------------------------------------------------------
    | Validaciones de datos personales
    |--------------------------------------------------------------------------
    */

    private function correoRegistrado(string $email, ?int $id, ?int $usuarioId): bool
    {
        return RrhhTrabajador::withTrashed()
            ->when($id, fn ($query) => $query->whereKeyNot($id))
            ->whereRaw('LOWER(TRIM(email)) = ?', [$email])
            ->exists()
            || User::query()
                ->when($usuarioId, fn ($query) => $query->whereKeyNot($usuarioId))
                ->whereRaw('LOWER(TRIM(email)) = ?', [$email])
                ->exists();
    }

    public function verificarCorreo(Request $request): JsonResponse
    {
        $this->autorizar();
        $datos = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'trabajador_id' => ['nullable', 'integer', 'exists:rrhh_trabajadores,id'],
            'usuario_id' => ['nullable', 'integer', 'exists:users,id'],
        ], self::MENSAJES_VALIDACION);

        return response()->json(['disponible' => ! $this->correoRegistrado(
            mb_strtolower(trim($datos['email'])),
            $datos['trabajador_id'] ?? null,
            $datos['usuario_id'] ?? null,
        )]);
    }

    private function validarTrabajador(
        Request $request,
        ?int $id = null
    ): array {

        if (is_string($request->input('email'))) {
            $email = mb_strtolower(trim($request->input('email')));
            $request->merge(['email' => $email === '' ? null : $email]);
        }

        if (is_string($request->input('rut'))) {
            $rut = trim($request->input('rut'));
            if ($rut !== '' && ! preg_match('/^(?:[1-9]\d{5,7}|[1-9]\d?(?:\.\d{3}){2})-?[\dKk]$/D', $rut)) {
                throw ValidationException::withMessages([
                    'rut' => 'Ingresa el RUT completo con su dígito verificador. Ejemplo: 12.345.678-5.',
                ]);
            }
            $request->merge(['rut' => $rut === '' ? null : $this->normalizarRut($rut)]);
        }

        $uniqueRut = Rule::unique(
            'rrhh_trabajadores',
            'rut'
        );

        $uniqueUsuario = Rule::unique(
            'rrhh_trabajadores',
            'usuario_id'
        );

        if ($id !== null) {
            $uniqueRut->ignore($id);
            $uniqueUsuario->ignore($id);
        }

        $datos = $request->validate([

            'usuario_id' => [
                'nullable',
                'integer',
                'exists:users,id',
                $uniqueUsuario,
            ],

            'rut' => [
                'nullable',
                'string',
                'max:15',
                'regex:/^[1-9][0-9]{5,7}[0-9K]$/',
                $uniqueRut,
            ],

            'nombres' => [
                'nullable',
                'string',
                'max:150',
            ],

            'apellido_paterno' => [
                'nullable',
                'string',
                'max:80',
            ],

            'apellido_materno' => [
                'nullable',
                'string',
                'max:80',
            ],

            'fecha_nacimiento' => [
                'nullable',
                'date_format:Y-m-d',
                'before_or_equal:today',
            ],

            'email' => [
                'nullable',
                'email',
                'max:255',
            ],

            'telefono' => [
                'nullable',
                'string',
                'max:30',
            ],

            'formacion' => [
                'nullable',
                'string',
                'max:255',
            ],

            'observacion' => [
                'nullable',
                'string',
                'max:10000',
            ],

            'fecha_ingreso' => [
                'nullable',
                'date_format:Y-m-d',
                Rule::when($request->filled('fecha_nacimiento'), 'after_or_equal:fecha_nacimiento'),
            ],

        ], [
            ...self::MENSAJES_VALIDACION,
            'rut.regex' => 'Ingresa el RUT completo, incluido el dígito verificador. Ejemplo: 12.345.678-5.',
            'rut.unique' => 'Ya existe un trabajador con este RUT.',
            'usuario_id.unique' => 'Este usuario ya tiene una ficha laboral.',
        ], self::NOMBRES_CAMPOS);

        $usuarioId = $datos['usuario_id'] ?? null;
        if ($id !== null && ! array_key_exists('usuario_id', $datos)) {
            $usuarioId = RrhhTrabajador::findOrFail($id)->usuario_id;
        }
        if (isset($datos['email']) && $this->correoRegistrado($datos['email'], $id, $usuarioId)) {
            throw ValidationException::withMessages(['email' => 'Este correo ya está registrado en SAVIA.']);
        }

        if (isset($datos['rut']) && ! $this->rutValido($datos['rut'])) {

            throw ValidationException::withMessages([
                'rut' => 'El dígito verificador no coincide con el número del RUT. Revisa los números y el último carácter.',
            ]);
        }

        // Comprobar que el usuario vinculado corresponda
        // efectivamente al trabajador registrado.

        if (isset($datos['usuario_id'], $datos['rut'])) {

            $usuario = User::findOrFail(
                $datos['usuario_id']
            );

            if (
                empty($usuario->rut) ||
                $this->normalizarRut($usuario->rut)
                !== $datos['rut']
            ) {
                throw ValidationException::withMessages([
                    'usuario_id' =>
                    'El RUT del usuario no coincide con el trabajador.',
                ]);
            }
        }

        return $datos;
    }

    /*
    |--------------------------------------------------------------------------
    | Validar información contractual inicial
    |--------------------------------------------------------------------------
    */

    private function validarContrato(Request $request, ?string $areaAnterior = null, ?string $dependenciaAnterior = null): array
    {
        $datos = $request->validate([

            'tipo_contrato' => [
                'nullable',
                Rule::in([
                    'indefinido',
                    'plazo_fijo',
                    'honorarios',
                    'codigo_trabajo',
                ]),
            ],

            'tipo_jornada' => [
                'nullable',
                Rule::in([
                    'full_time',
                    'part_time',
                ]),
            ],

            'detalle_part_time' => [
                'nullable',
                Rule::in([
                    'a_llamada',
                    '30_hrs',
                    '20_hrs',
                    'otro',
                ]),
            ],

            'otra_jornada' => [
                'nullable',
                'string',
                'max:150',
            ],

            'area' => [
                'nullable',
                'string',
                'max:150',
            ],

            'cargo' => [
                'nullable',
                'string',
                'max:255',
            ],

            'jefatura_directa' => [
                'nullable',
                'string',
                'max:255',
            ],

            'dependencia' => [
                'nullable',
                'string',
                'max:255',
            ],

            'cargo_jefe_inmediato' => [
                'nullable',
                'string',
                'max:255',
            ],

            'numero_dependientes' => ['nullable', 'integer', 'min:0', 'max:65535'],

            'estado_vinculo' => [
                'nullable',
                'string',
                'max:80',
            ],

            'situacion_administrativa' => [
                'nullable',
                'string',
                'max:100',
            ],

            'fecha_inicio' => [
                'nullable',
                'date_format:Y-m-d',
                Rule::when($request->filled('fecha_ingreso'), 'after_or_equal:fecha_ingreso'),
            ],

            'fecha_termino' => [
                'nullable',
                'date_format:Y-m-d',
                Rule::when($request->filled('fecha_inicio'), 'after_or_equal:fecha_inicio'),
            ],

            'fecha_desvinculacion' => [
                'nullable',
                'date_format:Y-m-d',
                Rule::when($request->filled('fecha_inicio'), 'after_or_equal:fecha_inicio'),
            ],

        ], self::MENSAJES_VALIDACION, self::NOMBRES_CAMPOS);

        $area = isset($datos['area'])
            ? RrhhArea::query()->where('activo', true)->where('nombre', $datos['area'])->first()
            : null;

        if (isset($datos['area']) && ! $area && $datos['area'] !== $areaAnterior) {
            throw ValidationException::withMessages(['area' => 'Selecciona un área de desempeño activa.']);
        }

        if (isset($datos['dependencia'])) {
            $dependencia = $area?->dependencias()
                ->where('activo', true)
                ->where('nombre', $datos['dependencia'])
                ->first();

            if (! $dependencia && ($datos['dependencia'] !== $dependenciaAnterior || ($datos['area'] ?? null) !== $areaAnterior)) {
                throw ValidationException::withMessages(['dependencia' => 'Selecciona una dependencia activa del área de desempeño.']);
            }

            $datos['dependencia'] = $dependencia?->nombre ?? $datos['dependencia'];
        }

        $datos['area'] = $area?->nombre ?? ($datos['area'] ?? null);

        // Los contratos indefinidos no tienen
        // una fecha de término contractual programada.

        if (($datos['tipo_contrato'] ?? null) === 'indefinido') {
            $datos['fecha_termino'] = null;
        }

        // Honorarios no utiliza la clasificación
        // de jornada del contrato laboral.

        if (($datos['tipo_contrato'] ?? null) === 'honorarios') {

            $datos['tipo_jornada'] = null;
            $datos['detalle_part_time'] = null;
            $datos['otra_jornada'] = null;
        }

        if (($datos['tipo_jornada'] ?? null) !== 'part_time') {
            $datos['detalle_part_time'] = null;
            $datos['otra_jornada'] = null;
        }

        if (($datos['detalle_part_time'] ?? null) !== 'otro') {
            $datos['otra_jornada'] = null;
        }

        $datos['jornada_contractual'] =
            $this->obtenerJornada($datos);

        return $datos;
    }

    /*
    |--------------------------------------------------------------------------
    | Generar descripción de jornada
    |--------------------------------------------------------------------------
    */

    private function obtenerJornada(array $datos): ?string
    {
        if (($datos['tipo_jornada'] ?? null) === 'full_time') {
            return 'Full time';
        }

        if (($datos['tipo_jornada'] ?? null) === 'part_time') {

            $detalle = match ($datos['detalle_part_time'] ?? null) {
                'a_llamada' => 'A llamada',
                '30_hrs' => '30 horas',
                '20_hrs' => '20 horas',
                'otro' => $datos['otra_jornada'] ?? '',
                default => '',
            };

            return $detalle
                ? 'Part time - ' . $detalle
                : 'Part time';
        }

        return null;
    }

    /*
    |--------------------------------------------------------------------------
    | Listar trabajadores
    |--------------------------------------------------------------------------
    */

    public function index(Request $request)
    {
        $this->autorizar();

        $request->validate([
            'buscar' => ['nullable', 'string', 'max:150'],
            'activo' => ['nullable', 'boolean'],
        ], self::MENSAJES_VALIDACION, self::NOMBRES_CAMPOS);

        $buscar = trim(
            (string) $request->input('buscar', '')
        );

        $camposContrato = static fn ($query) => $query->select($query->qualifyColumns([
            'id', 'trabajador_id', 'tipo_contrato', 'area', 'cargo', 'jefatura_directa',
            'jornada_contractual', 'estado_vinculo', 'situacion_administrativa', 'fecha_inicio', 'fecha_termino',
            'tipo_jornada', 'detalle_part_time', 'otra_jornada', 'numero_dependientes', 'fecha_desvinculacion',
        ]));

        $query = RrhhTrabajador::query()
            ->select(['id', 'usuario_id', 'rut', 'nombres', 'apellido_paterno', 'apellido_materno', 'fecha_ingreso', 'formacion', 'dependencia', 'activo'])
            ->addSelect(['fecha_nacimiento', 'email', 'telefono', 'cargo_jefe_inmediato', 'fecha_desvinculacion'])
            ->with(['ultimoContrato' => $camposContrato, 'ultimoContratoSinFecha' => $camposContrato])
            ->withCount(['contratos', 'documentos']);

        if ($buscar !== '') {

            $query->where(function ($q) use ($buscar) {

                $q->where('nombres', 'like', "%{$buscar}%")
                    ->orWhere(
                        'apellido_paterno',
                        'like',
                        "%{$buscar}%"
                    )
                    ->orWhere(
                        'apellido_materno',
                        'like',
                        "%{$buscar}%"
                    )
                    ->orWhere(
                        'rut',
                        'like',
                        "%{$buscar}%"
                    );
            });
        }

        if ($request->filled('activo')) {

            $query->where(
                'activo',
                $request->boolean('activo')
            );
        }

        $trabajadores = $query
            ->orderBy('apellido_paterno')
            ->orderBy('apellido_materno')
            ->orderBy('nombres')
            ->orderBy('id')
            ->paginate(50);

        $areasConDependencias = RrhhArea::query()
            ->where('activo', true)
            ->whereHas('dependencias', fn ($query) => $query->where('activo', true))
            ->pluck('nombre')
            ->all();

        $trabajadores->through(function (RrhhTrabajador $trabajador) use ($areasConDependencias): RrhhTrabajador {
            $contrato = $trabajador->ultimoContrato ?? $trabajador->ultimoContratoSinFecha;
            $trabajador->setAttribute('avance_ficha', $this->avanceFicha($trabajador, $contrato, $areasConDependencias));
            $trabajador->makeHidden(['fecha_nacimiento', 'email', 'telefono', 'cargo_jefe_inmediato', 'fecha_desvinculacion']);

            foreach ([$trabajador->ultimoContrato, $trabajador->ultimoContratoSinFecha] as $contratoListado) {
                $contratoListado?->makeHidden(['tipo_jornada', 'detalle_part_time', 'otra_jornada', 'numero_dependientes', 'fecha_desvinculacion']);
            }

            return $trabajador;
        });

        return response()->json($trabajadores);
    }

    private function avanceFicha(RrhhTrabajador $trabajador, ?RrhhContrato $contrato, array $areasConDependencias): array
    {
        $campos = [
            'Nombres' => $trabajador->nombres,
            'Primer apellido' => $trabajador->apellido_paterno,
            'RUT' => $trabajador->rut,
            'Fecha de nacimiento' => $trabajador->fecha_nacimiento,
            'Correo institucional' => $trabajador->email,
            'Teléfono institucional' => $trabajador->telefono,
            'Profesión' => $trabajador->formacion,
            'Área de desempeño' => $contrato?->area,
            'Cargo' => $contrato?->cargo,
            'Jefatura directa' => $contrato?->jefatura_directa,
            'Cargo del jefe inmediato' => $trabajador->cargo_jefe_inmediato,
            'Personas a cargo' => $contrato?->numero_dependientes,
            'Tipo de contrato' => $contrato?->tipo_contrato,
            'Estado contractual' => $contrato?->estado_vinculo,
            'Situación actual' => $contrato?->situacion_administrativa,
            'Fecha de ingreso' => $trabajador->fecha_ingreso,
            'Inicio contractual' => $contrato?->fecha_inicio,
        ];

        if (in_array($contrato?->area, $areasConDependencias, true)) {
            $campos['Dependencia'] = $trabajador->dependencia;
        }

        if (in_array($contrato?->tipo_contrato, ['codigo_trabajo', 'indefinido', 'plazo_fijo'], true)) {
            $campos['Modalidad de contrato'] = $contrato->tipo_contrato === 'codigo_trabajo' ? null : $contrato->tipo_contrato;
            $campos['Jornada'] = $contrato->tipo_jornada;

            if ($contrato->tipo_jornada === 'part_time') {
                $campos['Detalle de jornada parcial'] = $contrato->detalle_part_time;
                if ($contrato->detalle_part_time === 'otro') {
                    $campos['Especificación de jornada'] = $contrato->otra_jornada;
                }
            }
        }

        if (in_array($contrato?->tipo_contrato, ['plazo_fijo', 'honorarios'], true)) {
            $campos['Término contractual'] = $contrato->fecha_termino;
        }
        if ($contrato?->estado_vinculo === 'terminado') {
            $campos['Fecha de desvinculación'] = $contrato->fecha_desvinculacion ?? $trabajador->fecha_desvinculacion;
        }

        $pendientes = array_keys(array_filter($campos, static fn ($valor): bool => blank($valor)));
        $total = count($campos);
        $completados = $total - count($pendientes);

        return [
            'porcentaje' => (int) round($completados * 100 / $total),
            'completados' => $completados,
            'total' => $total,
            'pendientes' => $pendientes,
        ];
    }
    /*
    |--------------------------------------------------------------------------
    | Consultar ficha individual
    |--------------------------------------------------------------------------
    */

    public function show(int $id)
    {
        $this->autorizar();

        $trabajador = RrhhTrabajador::with([

            'usuario:id,name,email',

            'contratos' => fn($query) =>
            $query->orderByDesc('fecha_inicio')
                ->orderByDesc('id'),

            'historialLaboral' => fn($query) =>
            $query->orderByDesc('fecha_efectiva')
                ->orderByDesc('id'),

        ])->findOrFail($id);

        return response()->json([
            'trabajador' => $trabajador,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Registrar trabajador
    |--------------------------------------------------------------------------
    */

    public function areas(): JsonResponse
    {
        $this->autorizar();

        $areas = RrhhArea::query()
            ->where('activo', true)
            ->orderBy('nombre')
            ->with(['dependencias' => fn ($query) => $query->where('activo', true)->orderBy('nombre')])
            ->get()
            ->map(fn (RrhhArea $area): array => [
                'nombre' => $area->nombre,
                'dependencias' => $area->dependencias->pluck('nombre')->all(),
            ]);

        return response()->json($areas);
    }

    private function guardarTrabajador(RrhhTrabajador $trabajador): void
    {
        try {
            $trabajador->save();
        } catch (UniqueConstraintViolationException $error) {
            if (str_contains($error->getMessage(), 'rrhh_trabajadores_email_unique')
                || str_contains($error->getMessage(), 'rrhh_trabajadores.email')) {
                throw ValidationException::withMessages(['email' => 'Este correo ya está registrado en SAVIA.']);
            }
            throw $error;
        }
    }

    public function store(Request $request)
    {
        $this->autorizar();

        $datosTrabajador =
            $this->validarTrabajador($request);

        $datosContrato =
            $this->validarContrato($request);

        $trabajador = DB::transaction(function () use (
            $datosTrabajador,
            $datosContrato
        ) {

            // 1. Crear ficha personal.

            $trabajador = new RrhhTrabajador([
                ...$datosTrabajador,
                'dependencia' => $datosContrato['dependencia'] ?? null,
                'cargo_jefe_inmediato' => $datosContrato['cargo_jefe_inmediato'] ?? null,
                'activo' => true,
            ]);

            $this->guardarTrabajador($trabajador);

            // 2. Crear contrato inicial.

            $camposContrato = Arr::except($datosContrato, ['dependencia', 'cargo_jefe_inmediato']);
            $contrato = array_filter($camposContrato, static fn ($valor): bool => $valor !== null)
                ? $trabajador->contratos()->create($camposContrato)
                : null;

            // 3. Registrar primer movimiento laboral.

            $trabajador->historialLaboral()->create([

                'contrato_id' => $contrato?->id,

                'registrado_por' => auth()->id(),

                'tipo_movimiento' =>
                RrhhHistorialLaboral::INGRESO,

                'fecha_efectiva' =>
                $trabajador->fecha_ingreso ?? now()->toDateString(),

                'antes' => null,

                'despues' => [
                    'tipo_contrato' => $contrato?->tipo_contrato,
                    'tipo_jornada' => $contrato?->tipo_jornada,
                    'cargo' => $contrato?->cargo,
                    'area' => $contrato?->area,
                    'jefatura_directa' => $contrato?->jefatura_directa,
                    'dependencia' => $trabajador->dependencia,
                    'cargo_jefe_inmediato' => $trabajador->cargo_jefe_inmediato,
                    'fecha_inicio' => $contrato?->fecha_inicio?->toDateString(),
                ],

                'motivo' =>
                'Registro inicial de la ficha laboral en SAVIA PRZ.',

            ]);

            return $trabajador->load([
                'contratos',
                'historialLaboral',
            ]);
        });

        return response()->json([

            'ok' => true,

            'message' =>
            'Trabajador registrado correctamente.',

            'trabajador' => $trabajador,

        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | Actualizar datos personales
    |--------------------------------------------------------------------------
    */

    public function update(Request $request, int $id)
    {
        $this->autorizar();

        if ($request->boolean('editar_ficha_completa')) {
            return $this->actualizarFichaCompleta($request, $id);
        }

        $trabajador = RrhhTrabajador::findOrFail($id);

        $datos = $this->validarTrabajador(
            $request,
            $trabajador->id
        );

        // Las fechas de ingreso se modificarán mediante
        // una operación laboral específica.

        unset($datos['fecha_ingreso']);

        DB::transaction(function () use ($trabajador, $datos) {

            $trabajador = RrhhTrabajador::query()
                ->lockForUpdate()
                ->findOrFail($trabajador->id);

            $trabajador->fill($datos);

            if (!$trabajador->isDirty()) {
                return;
            }

            $cambios = $trabajador->getDirty();

            $antes = [];

            foreach ($cambios as $campo => $valor) {
                $antes[$campo] =
                    $trabajador->getRawOriginal($campo);
            }

            $this->guardarTrabajador($trabajador);

            $trabajador->historialLaboral()->create([

                'contrato_id' => null,

                'registrado_por' => auth()->id(),

                'tipo_movimiento' =>
                RrhhHistorialLaboral::ACTUALIZACION_FICHA,

                'fecha_efectiva' => now()->toDateString(),

                'antes' => $antes,

                'despues' => $cambios,

                'motivo' =>
                'Actualización de datos personales.',

            ]);
        });

        return response()->json([

            'ok' => true,

            'message' =>
            'Ficha actualizada correctamente.',

            'trabajador' => $trabajador->fresh(),

        ]);
    }

    private function actualizarFichaCompleta(Request $request, int $id): JsonResponse
    {
        $trabajador = DB::transaction(function () use ($request, $id): RrhhTrabajador {
            $trabajador = RrhhTrabajador::query()->lockForUpdate()->findOrFail($id);
            $contrato = $trabajador->contratos()->orderByDesc('fecha_inicio')->orderByDesc('id')->first();
            $datos = $this->validarTrabajador($request, $id);
            $datosContrato = $this->validarContrato($request, $contrato?->area, $trabajador->dependencia);

            $trabajador->fill([
                ...$datos,
                ...Arr::only($datosContrato, ['dependencia', 'cargo_jefe_inmediato']),
            ]);
            $camposContrato = Arr::except($datosContrato, ['dependencia', 'cargo_jefe_inmediato']);
            $contrato ??= $trabajador->contratos()->make();
            $contrato->fill($camposContrato);

            $cambios = $trabajador->getDirty();
            $cambiosContrato = $contrato->exists
                ? $contrato->getDirty()
                : array_filter(Arr::only($contrato->getDirty(), array_keys($camposContrato)), static fn ($valor): bool => $valor !== null);
            if ($cambios || $cambiosContrato) {
                $antes = Arr::only($trabajador->getRawOriginal(), array_keys($cambios));
                $antes['contrato'] = Arr::only($contrato->getRawOriginal(), array_keys($cambiosContrato));
                $this->guardarTrabajador($trabajador);
                if ($cambiosContrato) {
                    $contrato->save();
                }
                $trabajador->historialLaboral()->create([
                    'contrato_id' => $contrato->getKey(),
                    'registrado_por' => auth()->id(),
                    'tipo_movimiento' => RrhhHistorialLaboral::ACTUALIZACION_FICHA,
                    'fecha_efectiva' => now()->toDateString(),
                    'antes' => $antes,
                    'despues' => [...$cambios, 'contrato' => $cambiosContrato],
                    'motivo' => 'Actualización de la ficha laboral.',
                ]);
            }

            return $trabajador;
        });

        return response()->json(['ok' => true, 'trabajador' => $trabajador]);
    }

    /*
    |--------------------------------------------------------------------------
    | Obtener contratos
    |--------------------------------------------------------------------------
    */

    public function contratos(int $id)
    {
        $this->autorizar();

        $trabajador = RrhhTrabajador::findOrFail($id);

        return response()->json([

            'contratos' => $trabajador
                ->contratos()
                ->orderByDesc('fecha_inicio')
                ->orderByDesc('id')
                ->get(),

        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Obtener historial laboral
    |--------------------------------------------------------------------------
    */

    public function historial(int $id)
    {
        $this->autorizar();

        $trabajador = RrhhTrabajador::findOrFail($id);

        return response()->json([

            'historial' => $trabajador
                ->historialLaboral()
                ->with('registradoPor:id,nombre')
                ->orderByDesc('fecha_efectiva')
                ->orderByDesc('id')
                ->get(),

        ]);
    }
}
