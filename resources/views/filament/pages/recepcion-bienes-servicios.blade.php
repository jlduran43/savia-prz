<x-filament-panels::page>

    <div style="
        width: 100%;
        height: calc(100dvh - 180px);
        min-height: 500px;
        overflow: hidden;
        border: 1px solid #d6e1de;
        border-radius: 12px;
        background: white;
    ">

        <iframe
            src="{{ route('compras.recepcion-bienes-servicios.contenido') }}"
            title="Recepción de Bienes y/o Servicios"
            allow="camera; clipboard-read; clipboard-write"
            style="
                width: 100%;
                height: 100%;
                border: 0;
                display: block;
            "
        ></iframe>

    </div>

</x-filament-panels::page>