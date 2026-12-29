<?php







use Illuminate\Support\Facades\Route;







use App\Exports\RegistroIngresosExport;







use Maatwebsite\Excel\Facades\Excel;







use App\Http\Controllers\MicrosoftController;







use App\Models\Documento;







use Illuminate\Support\Facades\Storage;







use App\Support\DocumentoAcceso;







use PhpOffice\PhpWord\IOFactory as WordIOFactory;







use PhpOffice\PhpSpreadsheet\IOFactory as ExcelIOFactory;







use PhpOffice\PhpSpreadsheet\Writer\Html as ExcelHtmlWriter;







use App\Http\Controllers\DrivePrzController;







use App\Http\Controllers\DrivePrzSharingController;







use App\Http\Controllers\DrivePrzNotificacionController;







use App\Http\Controllers\DrivePrzSharedController;







use App\Http\Controllers\DrivePrzEnlaceController;







use App\Http\Controllers\DrivePrzConfiguracionController;







use App\Http\Controllers\DrivePrzRenameController;







use App\Http\Controllers\DrivePrzSharedTrashController;

use App\Http\Controllers\DrivePrzClipboardController;
use App\Http\Controllers\RecepcionBorradorController;
use App\Http\Controllers\RrhhDirectorioController;
use App\Http\Controllers\RecepcionBienesServiciosController;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\RrhhDocumentoController;
use App\Http\Controllers\DrivePrzEstructuraController;
use App\Http\Controllers\RrhhTrabajadorController;





Route::get('/admin/compras/formulario-contenido', function () {



    return view(



        'filament.pages.formulario-requerimiento-compra-contenido'



    );
})



    ->middleware('auth')



    ->name('compras.formulario.contenido');







Route::get('/exportar-registros', function () {



    $nombreArchivo = 'registro_ingresos.xlsx';



    Excel::store(



        new RegistroIngresosExport(),



        $nombreArchivo,



        'local'



    );



    $rutaArchivo = storage_path(



        'app/private/' . $nombreArchivo



    );



    return response()->download(



        $rutaArchivo,



        $nombreArchivo



    );
});







Route::get('/microsoft/login', [



    MicrosoftController::class,



    'redirect'



])->name('microsoft.login');







Route::get('/microsoft/callback', [



    MicrosoftController::class,



    'callback'



])->name('microsoft.callback');







Route::get('/microsoft/test', [



    MicrosoftController::class,



    'test'



])->name('microsoft.test');







Route::get('/prueba-session/guardar', function () {



    session(['prueba_session' => 'FUNCIONA']);



    return 'Sesión guardada. Ahora entra a /prueba-session/leer';
});







Route::get('/prueba-session/leer', function () {



    return [



        'valor' => session('prueba_session'),



        'session_id' => session()->getId(),



    ];
});







Route::get('/microsoft/subir-excel', [



    MicrosoftController::class,



    'subirExcel'



])->name('microsoft.subir.excel');







Route::get('/documentos/{documento}/descargar', function (Documento $documento) {







    // Verificar que el usuario tenga permiso



    DocumentoAcceso::verificar($documento);



    $disco = Storage::disk('documentos_privados');



    if (!$disco->exists($documento->ruta_archivo)) {



        abort(404, 'El archivo no existe en el servidor.');
    }



    return $disco->download(



        $documento->ruta_archivo,



        $documento->nombre_original



    );
})



    ->middleware('auth')



    ->name('documentos.descargar');







Route::get('/documentos/{documento}/ver', function (Documento $documento) {







    // 1. Verificar permisos



    DocumentoAcceso::verificar($documento);







    // 2. Acceder al almacenamiento privado



    $disco = Storage::disk('documentos_privados');



    if (!$disco->exists($documento->ruta_archivo)) {



        abort(404, 'El documento no existe.');
    }



    $ruta = $disco->path($documento->ruta_archivo);



    $extension = strtolower(



        $documento->extension



            ?: pathinfo($documento->nombre_original, PATHINFO_EXTENSION)



    );







    // 3. Mantener vista previa original de PDF e imágenes



    $tiposPermitidos = [



        'application/pdf',



        'image/jpeg',



        'image/png',



    ];



    $mime = $disco->mimeType($documento->ruta_archivo);



    if (



        in_array($extension, ['pdf', 'jpg', 'jpeg', 'png'], true)



        && in_array($mime, $tiposPermitidos, true)



    ) {



        return response()->file($ruta, [



            'Content-Type' => $mime,



            'Content-Disposition' => 'inline',



            'X-Content-Type-Options' => 'nosniff',



            'Content-Security-Policy' =>



            "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'",



        ]);
    }







    // 4. Vista previa Word y Excel



    if (!in_array($extension, ['doc', 'docx', 'xls', 'xlsx'], true)) {



        abort(415, 'Este tipo de archivo no admite vista previa.');
    }







    // Archivo HTML temporal fuera del directorio público



    $temporal = tempnam(sys_get_temp_dir(), 'savia_preview\_');



    if ($temporal === false) {



        abort(500, 'No fue posible preparar la vista previa.');
    }



    try {



        if (in_array($extension, ['doc', 'docx'], true)) {







            // Leer Word



            $lector = $extension === 'doc'



                ? 'MsDoc'



                : 'Word2007';



            $word = WordIOFactory::load($ruta, $lector);







            // Convertir Word a HTML



            $writer = WordIOFactory::createWriter($word, 'HTML');



            $writer->save($temporal);
        } else {







            // Leer Excel



            $reader = ExcelIOFactory::createReaderForFile($ruta);



            $excel = $reader->load($ruta);



            try {







                // Convertir todas las hojas a HTML



                $writer = new ExcelHtmlWriter($excel);



                $writer->writeAllSheets();







                // Evitar recalcular fórmulas durante la vista previa



                $writer->setPreCalculateFormulas(false);



                $writer->save($temporal);
            } finally {



                $excel->disconnectWorksheets();
            }
        }



        $html = file_get_contents($temporal);



        if ($html === false) {



            throw new RuntimeException(



                'No fue posible leer la vista previa.'



            );
        }
    } catch (\Throwable $e) {



        report($e);



        abort(



            422,



            'No fue posible generar la vista previa de este documento.'



        );
    } finally {



        if (file_exists($temporal)) {



            unlink($temporal);
        }
    }







    // 5. Mostrar HTML sin descargar archivo original



    return response($html, 200, [



        'Content-Type' => 'text/html; charset=UTF-8',



        'Content-Disposition' => 'inline',



        'X-Content-Type-Options' => 'nosniff',



        'Cache-Control' => 'private, no-store',



        'Content-Security-Policy' =>



        "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; object-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",



    ]);
})



    ->middleware('auth')



    ->name('documentos.ver');







Route::get('/documentos/{documento}/office-original', function (Documento $documento) {



    DocumentoAcceso::verificar($documento);



    $extension = strtolower(



        pathinfo($documento->nombre_original ?? '', PATHINFO_EXTENSION)



    );



    abort_unless(



        in_array($extension, ['doc', 'docx', 'xls', 'xlsx'], true),



        415



    );



    $disco = Storage::disk('documentos_privados');



    abort_unless(



        $disco->exists($documento->ruta_archivo),



        404



    );



    $mime = match ($extension) {



        'doc' => 'application/msword',



        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',



        'xls' => 'application/vnd.ms-excel',



        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };



    $response = response()->file(



        $disco->path($documento->ruta_archivo),



        [



            'Content-Type' => $mime,



            'Cache-Control' => 'private, no-store',



            'X-Content-Type-Options' => 'nosniff',



        ]



    );



    $response->setContentDisposition(



        'inline',



        $documento->nombre_original,



        'documento.' . $extension



    );



    return $response;
})



    ->middleware(['auth', 'signed', 'throttle:20,1'])



    ->name('documentos.office-original');







// DRIVE PRZ V5 - EXPLORADOR DE ARCHIVOS







Route::middleware(['auth'])



    ->prefix('drive-prz-v5')



    ->name('drive-prz-v5.')



    ->group(function () {







        // Pantalla



        Route::get('/', [



            DrivePrzController::class,



            'screen'



        ])->name('screen');







        // Listar carpetas y documentos



        Route::get('/data', [



            DrivePrzController::class,



            'listing'



        ])->name('data');







        // Crear carpeta



        Route::post('/folders', [



            DrivePrzController::class,



            'makeFolder'



        ])->name('folders');







        // Personalizar color de una carpeta



        Route::patch('/folders/{id}/color', [



            DrivePrzController::class,



            'updateFolderColor'



        ])->whereNumber('id')->name('folders.color');







        // Crear carpetas por meses



        Route::post('/months', [



            DrivePrzController::class,



            'months'



        ])->name('months');







        // Crear varias carpetas



        Route::post('/bulk', [



            DrivePrzController::class,



            'bulk'



        ])->name('bulk');







        // Crear carpeta si no existe



        Route::post('/ensure-folder', [



            DrivePrzController::class,



            'ensureFolder'



        ])->name('ensure-folder');



        // Copiar y pegar archivos y carpetas

        Route::post('/clipboard/paste', [

            DrivePrzClipboardController::class,

            'paste'

        ])->name('clipboard.paste');







        // Subir documentos



        Route::post('/files', [



            DrivePrzController::class,



            'upload'



        ])->name('files.upload');







        // Renombrar carpetas o documentos



        Route::patch('/{kind}/{id}', [



            DrivePrzController::class,



            'rename'



        ])->whereIn('kind', ['folders', 'files'])



            ->name('rename');







        // Eliminar carpetas o documentos



        Route::delete('/{kind}/{id}', [



            DrivePrzController::class,



            'delete'



        ])->whereIn('kind', ['folders', 'files'])



            ->name('delete');







        // Consultar elementos de la papelera



        Route::get('/trash', [



            DrivePrzController::class,



            'trash'



        ])->name('trash');







        // Restaurar archivos o carpetas



        Route::post('/trash/{kind}/{id}/restore', [



            DrivePrzController::class,



            'restore'



        ])->whereIn('kind', ['folders', 'files'])



            ->name('restore');





        Route::post(

            '/notificaciones/leer-todas',

            [DrivePrzNotificacionController::class, 'marcarTodasLeidas']

        );





        // Eliminar definitivamente



        Route::delete('/trash/{kind}/{id}', [



            DrivePrzController::class,



            'forceDelete'



        ])->whereIn('kind', ['folders', 'files'])



            ->name('force-delete');



        Route::get('/shared', [DrivePrzSharedController::class, 'listing'])->name('shared.list');



        Route::get('/shared/files/{id}/preview', [DrivePrzSharedController::class, 'preview'])->whereNumber('id')->name('shared.preview');



        Route::get('/shared/files/{id}/download', [DrivePrzSharedController::class, 'download'])->whereNumber('id')->name('shared.download');







        // Renombrar archivo compartido



        Route::patch(



            '/shared/files/{id}',



            [DrivePrzSharedController::class, 'rename']



        )->whereNumber('id')->name('shared.rename');







        // Mover archivo compartido



        Route::post(



            '/shared/files/{id}/move',



            [DrivePrzSharedController::class, 'move']



        )->whereNumber('id')->name('shared.move');







        // Copiar archivo compartido



        Route::post(



            '/shared/files/{id}/copy',



            [DrivePrzSharedController::class, 'copy']



        )->whereNumber('id')->name('shared.copy');







        // Obtener carpetas destino autorizadas



        Route::get(



            '/shared/destinations',



            [DrivePrzSharedController::class, 'destinations']



        )->name('shared.destinations');







        // Ocultar un elemento compartido solo para el usuario destinatario.



        Route::post(

            '/shared/{kind}/{id}/hide',



            [\App\Http\Controllers\DrivePrzOcultarCompartidoController::class, 'ocultar']



        )->where('kind', 'files|folders')



            ->whereNumber('id')



            ->name('shared.hide');







        // Enviar archivo compartido a la papelera del propietario.







        // Requiere el permiso expreso "eliminar" en el backend.



        Route::post(

            '/shared/files/{id}/trash',



            [DrivePrzSharedTrashController::class, 'moveToTrash']



        )->whereNumber('id')



            ->name('shared.files.trash');







        // Mover carpetas o documentos



        Route::post('/{kind}/{id}/move', [



            DrivePrzController::class,



            'move'



        ])->whereIn('kind', ['folders', 'files'])



            ->name('move');







        // Carpetas disponibles como destino



        Route::get('/destinations', [



            DrivePrzController::class,



            'destinations'



        ])->name('destinations');







        // Descargar documento



        Route::get('/files/{id}/download', [



            DrivePrzController::class,



            'download'



        ])->name('download');







        // Vista previa




        // Censurador PDF: solo documentos propios (controlador valida permisos).
        Route::get('/files/{id}/censurador', [
            \App\Http\Controllers\DrivePrzCensuradorController::class,
            'screen'
        ])->whereNumber('id')->name('files.censurador');

        Route::post('/files/{id}/censurar', [
            \App\Http\Controllers\DrivePrzCensuradorController::class,
            'save'
        ])->whereNumber('id')->name('files.censurar');

        // Historial de versiones anteriores del PDF (solo propietario).
        Route::get('/files/{id}/versiones', [
            \App\Http\Controllers\DrivePrzCensuradorController::class,
            'versions'
        ])->whereNumber('id')->name('files.versiones');

        Route::post('/files/{id}/versiones/{version}/restaurar', [
            \App\Http\Controllers\DrivePrzCensuradorController::class,
            'restore'
        ])->whereNumber('id')->whereNumber('version')->name('files.versiones.restaurar');


        Route::get('/files/{id}/versiones/{versionId}/preview', [
            \App\Http\Controllers\DrivePrzCensuradorController::class,
            'previewVersion'
        ])
            ->whereNumber('id')
            ->whereNumber('versionId')
            ->name('files.versiones.preview');
        Route::get('/files/{id}/preview', [



            DrivePrzController::class,



            'preview'



        ])->name('preview');



        Route::post('/logout', function (



            \Illuminate\Http\Request $request



        ) {



            \Illuminate\Support\Facades\Auth::logout();



            $request->session()->invalidate();



            $request->session()->regenerateToken();



            return response()->json([



                'ok' => true,



                'message' => 'Sesión cerrada correctamente.'



            ]);
        })->name('logout');



        Route::get('/sharing/users', [DrivePrzSharingController::class, 'users'])->name('sharing.users');



        Route::get('/{kind}/{id}/sharing', [DrivePrzSharingController::class, 'show'])->whereIn('kind', ['files', 'folders'])->whereNumber('id')->name('sharing.show');



        Route::post('/{kind}/{id}/sharing/people', [DrivePrzSharingController::class, 'store'])->whereIn('kind', ['files', 'folders'])->whereNumber('id')->name('sharing.store');



        Route::put('/{kind}/{id}/sharing/people/{userId}', [DrivePrzSharingController::class, 'update'])->whereIn('kind', ['files', 'folders'])->whereNumber('id')->whereNumber('userId')->name('sharing.update');



        Route::delete('/{kind}/{id}/sharing/people/{userId}', [DrivePrzSharingController::class, 'destroy'])->whereIn('kind', ['files', 'folders'])->whereNumber('id')->whereNumber('userId')->name('sharing.destroy');



        Route::put('/{kind}/{id}/sharing/everyone', [DrivePrzSharingController::class, 'general'])->whereIn('kind', ['files', 'folders'])->whereNumber('id')->name('sharing.general');







        // Notificaciones internas de Drive PRZ (usuario autenticado).



        Route::prefix('notificaciones')



            ->name('notificaciones.')



            ->group(function () {



                Route::get('/', [DrivePrzNotificacionController::class, 'index'])



                    ->name('index');



                Route::post('/{id}/leer', [DrivePrzNotificacionController::class, 'marcarLeida'])



                    ->whereNumber('id')



                    ->name('leer');
            });







        // Renombrar archivos y carpetas



        Route::patch('/{tipo}/{id}/rename', [



            DrivePrzRenameController::class,



            'rename'



        ])



            ->whereIn('tipo', ['files', 'folders'])



            ->whereNumber('id')



            ->name('renombrar');
    });







Route::middleware(['auth'])



    ->get('/drive-prz', function () {



        return response()->file(



            resource_path('drive-prz/index.html')



        );
    })



    ->name('drive-prz.index');







Route::middleware('auth')->get('/drive-prz-v5/usuario-actual', function () {



    $usuario = auth()->user();



    $nombre = trim(



        ($usuario->nombre ?? $usuario->name ?? '') . ' ' .



            ($usuario->apellido ?? '')



    );



    return response()->json([



        'id' => $usuario->id,



        'nombre' => $nombre,



        'email' => $usuario->email,



        'rol' => $usuario->rol,



        'iniciales' => collect(preg_split('/\s+/u', $nombre))



            ->filter()



            ->take(2)



            ->map(fn($parte) => mb_strtoupper(mb_substr($parte, 0, 1)))



            ->implode(''),



    ]);
});







// Administración de enlaces: requiere login







Route::middleware('auth')->group(function () {



    Route::post('/drive-prz-v5/enlaces/{id}', [



        DrivePrzEnlaceController::class,



        'generar'



    ])->name('drive-prz.enlaces.generar');



    Route::get('/drive-prz-v5/enlaces/{id}', [



        DrivePrzEnlaceController::class,



        'estado'



    ])->name('drive-prz.enlaces.estado');
});







// =======================================================







// DRIVE PRZ - ENLACES PÚBLICOS







// No requieren iniciar sesión







// =======================================================







// Abrir pantalla pública







Route::get('/drive-prz/publico/{token}', [



    DrivePrzEnlaceController::class,



    'publico'



])



    ->where('token', '[A-Za-z0-9]{64}')



    ->middleware('throttle:60,1')



    ->name('drive-prz.publico');







// Obtener contenido autorizado







Route::get('/drive-prz/publico/{token}/contenido', [



    DrivePrzEnlaceController::class,



    'contenido'



])



    ->where('token', '[A-Za-z0-9]{64}')



    ->middleware('throttle:120,1')



    ->name('drive-prz.publico.contenido');







// DRIVE PRZ - Páginas de PDF compartido







Route::get('/drive-prz/publico/{token}/pagina/{pagina}', [



    DrivePrzEnlaceController::class,



    'pagina'



])



    ->where('token', '[A-Za-z0-9]{64}')



    ->whereNumber('pagina')



    ->middleware('throttle:120,1')



    ->name('drive-prz.publico.pagina');







Route::middleware('auth')->group(function () {



    Route::get('/drive-prz-v5/configuracion', [DrivePrzConfiguracionController::class, 'mostrar'])



        ->name('drive-prz-v5.configuracion.mostrar');



    Route::put('/drive-prz-v5/configuracion', [DrivePrzConfiguracionController::class, 'guardar'])



        ->name('drive-prz-v5.configuracion.guardar');
});



Route::middleware(['auth'])

    ->get('/rrhh/directorio', [

        RrhhDirectorioController::class,

        'screen'

    ])

    ->name('rrhh.directorio');

Route::get('/rrhh/usuarios', function () {

    $usuarios = DB::table('users')
        ->leftJoin('cargos', 'users.cargo_id', '=', 'cargos.id')
        ->leftJoin('users as jefe', 'users.jefe_id', '=', 'jefe.id')
        ->select(
            'users.id',
            'users.name',
            'users.apellido',
            'users.apellido_paterno',
            'users.apellido_materno',
            'users.email',
            'users.rut',
            'users.cargo_id',
            'users.jefe_id',
            'cargos.nombre as cargo',
            'jefe.name as jefe_nombre',
            'jefe.apellido_paterno as jefe_apellido_paterno',
            'jefe.apellido_materno as jefe_apellido_materno'
        )
        ->where('users.activo', 1)
        ->orderBy('users.name')
        ->get()
        ->map(function ($usuario) {

            return [
                'id' => $usuario->id,
                'nombre' => $usuario->name,
                'apellido' => $usuario->apellido,
                'apellido_paterno' => $usuario->apellido_paterno,
                'apellido_materno' => $usuario->apellido_materno,
                'email' => $usuario->email,
                'rut' => $usuario->rut,
                'cargo_id' => $usuario->cargo_id,
                'cargo' => $usuario->cargo,

                // Jefatura directa
                'jefe_id' => $usuario->jefe_id,
                'jefatura' => trim(
                    ($usuario->jefe_nombre ?? '') . ' ' .
                        ($usuario->jefe_apellido_paterno ?? '') . ' ' .
                        ($usuario->jefe_apellido_materno ?? '')
                ),
            ];
        });

    return response()->json($usuarios);
})->middleware('auth');

Route::middleware(['auth'])
    ->prefix('drive-prz-v5')
    ->group(function () {

        Route::get(
            '/estructuras',
            [DrivePrzEstructuraController::class, 'index']
        );

        Route::post(
            '/estructuras',
            [DrivePrzEstructuraController::class, 'store']
        );

        Route::delete(
            '/estructuras/{id}',
            [DrivePrzEstructuraController::class, 'destroy']
        )->whereNumber('id');
    });

Route::middleware(['auth', 'can:rrhh-documentacion'])
    ->prefix('rrhh-documentos')
    ->group(function () {

        Route::get(
            '/trabajadores',
            [RrhhDocumentoController::class, 'trabajadores']
        );

        Route::get(
            '/{trabajadorId}/tipos',
            [RrhhDocumentoController::class, 'tipos']
        );

        Route::get(
            '/{trabajadorId}',
            [RrhhDocumentoController::class, 'index']
        );

        Route::post(
            '/{trabajadorId}',
            [RrhhDocumentoController::class, 'store']
        );

        Route::get(
            '/{trabajadorId}/{documentoId}/preview',
            [RrhhDocumentoController::class, 'preview']
        );

        Route::get(
            '/{trabajadorId}/{documentoId}/download',
            [RrhhDocumentoController::class, 'download']
        );

        Route::patch(
            '/{trabajadorId}/{documentoId}/renombrar',
            [RrhhDocumentoController::class, 'rename']
        )->whereNumber('trabajadorId')->whereNumber('documentoId');

        Route::patch(
            '/{trabajadorId}/{documentoId}/mover',
            [RrhhDocumentoController::class, 'move']
        )->whereNumber('trabajadorId')->whereNumber('documentoId');

        Route::delete(
            '/{trabajadorId}/{documentoId}',
            [RrhhDocumentoController::class, 'destroy']
        );
    });

/*
|--------------------------------------------------------------------------
| RRHH - Gestión de trabajadores
|--------------------------------------------------------------------------
*/

Route::middleware([
    'auth',
    'can:rrhh-gestionar-trabajadores',
])
    ->prefix('rrhh/trabajadores')
    ->name('rrhh.trabajadores.')
    ->group(function () {

        Route::get(
            '/',
            [RrhhTrabajadorController::class, 'index']
        )->name('index');

        Route::post(
            '/',
            [RrhhTrabajadorController::class, 'store']
        )->name('store');

        Route::post(
            '/verificar-correo',
            [RrhhTrabajadorController::class, 'verificarCorreo']
        )->name('verificar-correo');

        Route::get(
            '/areas',
            [RrhhTrabajadorController::class, 'areas']
        )->name('areas');

        Route::get(
            '/{id}',
            [RrhhTrabajadorController::class, 'show']
        )->whereNumber('id')->name('show');

        Route::put(
            '/{id}',
            [RrhhTrabajadorController::class, 'update']
        )->whereNumber('id')->name('update');

        Route::get(
            '/{id}/contratos',
            [RrhhTrabajadorController::class, 'contratos']
        )->whereNumber('id')->name('contratos');

        Route::get(
            '/{id}/historial',
            [RrhhTrabajadorController::class, 'historial']
        )->whereNumber('id')->name('historial');
    });


Route::middleware(['auth'])->group(function () {

    Route::get(
        '/compras/recepcion-bienes-servicios/contenido',
        [RecepcionBienesServiciosController::class, 'contenido']
    )->name('compras.recepcion-bienes-servicios.contenido');

});

Route::middleware('auth')->prefix('compras/recepciones-borradores')->name('compras.recepciones.')->group(function(){
 Route::get('/',[RecepcionBorradorController::class,'index'])->name('borradores');
 Route::post('/',[RecepcionBorradorController::class,'store'])->name('crear');
 Route::get('/{id}',[RecepcionBorradorController::class,'editor'])->whereNumber('id')->name('editor');
 Route::put('/{id}',[RecepcionBorradorController::class,'guardar'])->whereNumber('id')->name('guardar');
});
