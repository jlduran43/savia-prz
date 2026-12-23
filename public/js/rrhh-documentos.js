window.RrhhDocumentos = (() => {

    const API = '/rrhh-documentos';

    function csrfToken() {
        const meta = document.querySelector(
            'meta[name="csrf-token"]'
        );

        const cookie = document.cookie
            .split('; ')
            .find(c => c.startsWith('XSRF-TOKEN='));

        const headers = {};

        if (meta?.content) {
            headers['X-CSRF-TOKEN'] = meta.content;
        } else if (cookie) {
            headers['X-XSRF-TOKEN'] = decodeURIComponent(
                cookie.substring('XSRF-TOKEN='.length)
            );
        }

        return headers;
    }

    async function request(url, options = {}) {

        const response = await fetch(url, {
            ...options,
            credentials: 'same-origin',
            cache: 'no-store',

            headers: {
                'Accept': 'application/json',
                ...csrfToken(),
                ...(options.headers || {})
            }
        });

        if (response.redirected || response.status === 401 || response.status === 419) {
            throw new Error('La sesión venció. Vuelve a iniciar sesión en SAVIA.');
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            if (response.status === 403) {
                throw Object.assign(new Error('Tu cuenta no tiene permiso para acceder a la documentación de RRHH.'), {status: 403});
            }
            const error = Object.values(data.errors || {})
                .flat()[0];

            throw new Error(
                error ||
                data.message ||
                `Error HTTP ${response.status}`
            );
        }

        return data;
    }

    function validarId(id) {
        if (!/^[1-9]\d*$/.test(String(id))) {
            throw new Error('Identificador inválido.');
        }

        return String(id);
    }

    async function trabajadores() {
        const data = await request(`${API}/trabajadores`);
        return data.trabajadores;
    }

    async function tipos(trabajadorId) {
        const id = validarId(trabajadorId);

        const data = await request(
            `${API}/${id}/tipos`
        );

        return data.tipos;
    }

    async function listar(
        trabajadorId,
        tipoId = null,
        anio = null,
        mes = null
    ) {

        const id = validarId(trabajadorId);
        const params = new URLSearchParams();

        if (tipoId) {
            params.set('tipo_documento_id', tipoId);
        }

        if (anio) {
            params.set('anio', anio);
        }

        if (mes) {
            params.set('mes', mes);
        }

        const data = await request(
            `${API}/${id}?${params.toString()}`
        );

        return data.documentos;
    }

    async function subir({
        trabajadorId,
        tipoId,
        tipoCodigo = null,
        archivos,
        anio = null,
        mes = null,
        observaciones = '',
        onProgress = null
    }) {

        const id = validarId(trabajadorId);
        const lista = Array.from(archivos || []);

        if (!lista.length) {
            throw new Error('Selecciona al menos un archivo.');
        }

        // Validar todos los tamaños antes de comenzar.
        for (const archivo of lista) {
            if (archivo.size > 20 * 1024 * 1024) {
                throw new Error(
                    `${archivo.name} supera los 20 MB.`
                );
            }
        }

        const guardados = [];

        // Una petición por archivo para evitar
        // cargas demasiado grandes en HostGator.
        for (let i = 0; i < lista.length; i++) {

            const formData = new FormData();

            if (tipoCodigo) {
                formData.append('tipo_documento_codigo', tipoCodigo);
            } else {
                formData.append('tipo_documento_id', validarId(tipoId));
            }

            formData.append('archivos[]', lista[i]);

            if (anio) {
                formData.append('anio', anio);
            }

            if (mes) {
                formData.append('mes', mes);
            }

            formData.append(
                'observaciones',
                observaciones
            );

            try {
                const data = await request(
                    `${API}/${id}`,
                    {
                        method: 'POST',
                        body: formData
                    }
                );

                if (!Array.isArray(data.documentos) || !data.documentos.length) {
                    throw new Error('SAVIA no confirmó el guardado de este archivo.');
                }
                guardados.push(...data.documentos);

                if (typeof onProgress === 'function') {
                    onProgress(i + 1, lista.length);
                }

            } catch (error) {
                throw new Error(
                    `Se guardaron ${guardados.length} archivos. ` +
                    `Error en ${lista[i].name}: ${error.message}`
                );
            }
        }

        return guardados;
    }

    function visualizar(trabajadorId, documentoId) {

        const trabajador = validarId(trabajadorId);
        const documento = validarId(documentoId);

        window.open(
            `${API}/${trabajador}/${documento}/preview`,
            '_blank',
            'noopener,noreferrer'
        );
    }

    function descargar(trabajadorId, documentoId) {

        const trabajador = validarId(trabajadorId);
        const documento = validarId(documentoId);

        window.location.assign(
            `${API}/${trabajador}/${documento}/download`
        );
    }

    async function generarPdfCedula(trabajadorId, anverso, reverso) {
        const trabajador = validarId(trabajadorId);
        const decoded = await Promise.all([anverso, reverso].map(async face => {
            let imageBlob = face;
            if (!(face instanceof Blob)) {
                const response = await fetch(`${API}/${trabajador}/${validarId(face)}/preview`, {
                    credentials: 'same-origin',
                    cache: 'no-store',
                });
                if (!response.ok) throw new Error('No se pudo abrir una de las caras guardadas de la cédula.');
                imageBlob = await response.blob();
            }
            const image = new Image();
            const url = URL.createObjectURL(imageBlob);
            try {
                image.src = url;
                await image.decode();
                const canvas = document.createElement('canvas');
                const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext('2d', {alpha: false});
                context.fillStyle = '#fff';
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                const jpeg = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.94));
                if (!jpeg) throw new Error('No se pudo convertir una de las imágenes de la cédula.');
                return {width: canvas.width, height: canvas.height, jpeg};
            } finally {
                URL.revokeObjectURL(url);
            }
        }));

        // A4 de una página con dos imágenes JPEG incrustadas.
        const encoder = new TextEncoder();
        const parts = [];
        const offsets = [0];
        let size = 0;
        const append = part => {
            const data = typeof part === 'string' ? encoder.encode(part) : part;
            parts.push(data);
            size += data.size ?? data.byteLength;
        };
        const object = (...content) => {
            const number = offsets.length;
            offsets.push(size);
            append(`${number} 0 obj\n`);
            content.forEach(append);
            append('\nendobj\n');
        };

        append('%PDF-1.4\n');
        object('<< /Type /Catalog /Pages 2 0 R >>');
        object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
        object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Front 4 0 R /Back 5 0 R >> >> /Contents 6 0 R >>');
        for (const {width, height, jpeg} of decoded) {
            object(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`, jpeg, '\nendstream');
        }
        const commands = decoded.map(({width, height}, index) => {
            const scale = Math.min(500 / width, 360 / height);
            const w = width * scale;
            const h = height * scale;
            const x = (595 - w) / 2;
            const y = (index === 0 ? 620 : 220) - h / 2;
            return `q ${w.toFixed(3)} 0 0 ${h.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)} cm /${index === 0 ? 'Front' : 'Back'} Do Q\n`;
        }).join('');
        object(`<< /Length ${encoder.encode(commands).byteLength} >>\nstream\n${commands}endstream`);
        const xref = size;
        append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
        for (const offset of offsets.slice(1)) append(`${String(offset).padStart(10, '0')} 00000 n \n`);
        append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
        return new File(parts, 'cedula-anverso-reverso.pdf', {type: 'application/pdf'});
    }

    async function eliminar(trabajadorId, documentoId) {

        const trabajador = validarId(trabajadorId);
        const documento = validarId(documentoId);

        return request(
            `${API}/${trabajador}/${documento}`,
            {
                method: 'DELETE'
            }
        );
    }

    async function renombrar(trabajadorId, documentoId, nombre) {
        return request(`${API}/${validarId(trabajadorId)}/${validarId(documentoId)}/renombrar`, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({nombre})
        });
    }

    async function mover(trabajadorId, documentoId, destino) {
        return request(`${API}/${validarId(trabajadorId)}/${validarId(documentoId)}/mover`, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(destino)
        });
    }

    return {
        trabajadores,
        tipos,
        listar,
        subir,
        visualizar,
        descargar,
        generarPdfCedula,
        renombrar,
        mover,
        eliminar
    };

})();
