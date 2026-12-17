<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>Mis recepciones</title>

    <style>
        body {
            font: 15px system-ui;
            color: #20352b;
            margin: 24px;
        }

        h1 {
            font-size: 24px;
        }

        form {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin: 24px 0;
        }

        input,
        button,
        a.btn {
            padding: 10px 14px;
            border-radius: 6px;
            border: 1px solid #ccc;
            font: inherit;
        }

        button,
        a.btn {
            background: #176b45;
            color: white;
            border: 0;
            text-decoration: none;
            cursor: pointer;
        }

        table {
            border-collapse: collapse;
            width: 100%;
        }

        td,
        th {
            padding: 15px 8px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        small {
            color: #666;
        }

        @media (max-width: 40rem) {
            body { margin: 16px; }
            form { display: grid; grid-template-columns: minmax(0, 1fr); }
            input { width: 100%; box-sizing: border-box; font-size: 16px; }
            table, tbody { display: block; }
            thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
            tbody tr { display: block; margin-bottom: 12px; padding: 12px; border: 1px solid #d8e4dd; border-radius: 10px; }
            td { display: block; padding: 6px 0; border: 0; overflow-wrap: anywhere; }
            td[data-label]::before { content: attr(data-label); display: block; font-size: 12px; color: #52675c; }
            a.btn { display: inline-flex; min-height: 44px; align-items: center; box-sizing: border-box; }
        }
    </style>
</head>

<body>

    <h1>Mis recepciones</h1>

    <p>
        Continúa un borrador o crea una nueva recepción.
    </p>

    {{-- CREAR NUEVA RECEPCIÓN --}}

    <form method="POST"
          action="{{ route('compras.recepciones.crear') }}">

        @csrf

        <input
            name="titulo"
            maxlength="150"
            required
            placeholder="Nombre de la recepción"
            value="{{ old('titulo') }}"
        >

        <button type="submit">
            Nueva recepción
        </button>

    </form>

    {{-- ERRORES DE VALIDACIÓN --}}

    @error('titulo')
        <p>{{ $message }}</p>
    @enderror

    {{-- LISTADO DE RECEPCIONES --}}

    <table>

        <thead>
            <tr>
                <th>Recepción</th>
                <th>Estado</th>
                <th>Última modificación</th>
                <th></th>
            </tr>
        </thead>

        <tbody>

            @forelse($recepciones as $r)

                <tr>

                    <td data-label="Recepción">
                        {{ $r->titulo }}
                    </td>

                    <td data-label="Estado">
                        {{ ucfirst($r->estado) }}
                    </td>

                    <td data-label="Última modificación">
                        {{ $r->updated_at }}
                    </td>

                    <td>
                        <a
                            class="btn"
                            href="{{ route('compras.recepciones.editor', $r->id) }}"
                        >
                            Continuar
                        </a>
                    </td>

                </tr>

            @empty

                <tr>
                    <td colspan="4">
                        No tienes recepciones guardadas.
                    </td>
                </tr>

            @endforelse

        </tbody>

    </table>

</body>

</html>
