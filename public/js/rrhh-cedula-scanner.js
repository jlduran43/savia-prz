window.RrhhCedulaScanner = (() => {
    const ratio = 85.6 / 53.98;
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    function guide(width, height) {
        const w = Math.min(width * .82, height * .65 * ratio);
        const h = w / ratio;
        return {x: (width - w) / 2, y: (height - h) / 2, w, h};
    }

    function fitLine(points) {
        if (points.length < 7) return null;
        const mean = points.reduce((sum, p) => ({x: sum.x + p.x, y: sum.y + p.y}), {x: 0, y: 0});
        mean.x /= points.length;
        mean.y /= points.length;
        const variance = points.reduce((sum, p) => sum + (p.x - mean.x) ** 2, 0);
        const slope = points.reduce((sum, p) => sum + (p.x - mean.x) * (p.y - mean.y), 0) / variance;
        const offset = mean.y - slope * mean.x;
        const error = points.reduce((sum, p) => sum + Math.abs(p.y - slope * p.x - offset), 0) / points.length;
        return Math.abs(slope) < .48 && error < 3.5 ? {slope, offset, support: points.length, error} : null;
    }

    function grayscale(image) {
        const {width, height, data} = image;
        const gray = new Uint8Array(width * height);
        for (let i = 0; i < gray.length; i++) {
            gray[i] = .299 * data[i * 4] + .587 * data[i * 4 + 1] + .114 * data[i * 4 + 2];
        }
        return gray;
    }

    function inspect(image, g = guide(image.width, image.height), gray = grayscale(image), still = false) {
        const {width, height} = image;
        const pixel = (x, y) => gray[y * width + x];
        let light = 0, dark = 0, bright = 0, sharp = 0, count = 0;
        for (let y = Math.ceil(g.y + g.h * .15); y < g.y + g.h * .85; y += 2) {
            for (let x = Math.ceil(g.x + g.w * .15); x < g.x + g.w * .85; x += 2) {
                const value = pixel(x, y);
                light += value;
                dark += value < 45;
                bright += value > 248;
                sharp += (pixel(x - 1, y) + pixel(x + 1, y) + pixel(x, y - 1) + pixel(x, y + 1) - 4 * value) ** 2;
                count++;
            }
        }
        if (!count) return {message: 'No se pudo analizar la imagen.'};
        const lighting = light / count < 65 || dark / count > .55 ? 'La foto tiene poca luz.' : bright / count > .5 ? 'Revisa si hay reflejos.' : '';
        if (lighting && !still) return {message: lighting};

        function border(horizontal, position, start, length, radius) {
            const points = [];
            for (let i = 0; i < 13; i++) {
                const along = Math.round(start + length * (.13 + .74 * i / 12));
                let best = still ? 17 : 23, location = null;
                for (let across = Math.max(3, Math.round(position - radius)); across <= Math.min((horizontal ? height : width) - 4, position + radius); across++) {
                    const sample = (offset) => horizontal ? pixel(along, across + offset) : pixel(across + offset, along);
                    const contrast = Math.abs((sample(2) + sample(3) - sample(-2) - sample(-3)) / 2);
                    const score = contrast - 18 * Math.abs(across - position) / radius;
                    if (score > best) {
                        best = score;
                        location = across;
                    }
                }
                if (location !== null) points.push({x: along, y: location});
            }
            return fitLine(points);
        }

        const top = border(true, g.y, g.x, g.w, g.h * .19);
        const bottom = border(true, g.y + g.h, g.x, g.w, g.h * .19);
        const left = border(false, g.x, g.y, g.h, g.w * .13);
        const right = border(false, g.x + g.w, g.y, g.h, g.w * .13);
        if (!top || !bottom || !left || !right) return {message: 'Alinea las cuatro esquinas sobre un fondo contrastante.'};
        const intersection = (h, v) => {
            const x = (v.slope * h.offset + v.offset) / (1 - v.slope * h.slope);
            return {x, y: h.slope * x + h.offset};
        };
        const corners = [intersection(top, left), intersection(top, right), intersection(bottom, right), intersection(bottom, left)];
        const w = (distance(corners[0], corners[1]) + distance(corners[3], corners[2])) / 2;
        const h = (distance(corners[0], corners[3]) + distance(corners[1], corners[2])) / 2;
        if (corners.some(p => p.x < 2 || p.y < 2 || p.x >= width - 2 || p.y >= height - 2) || w / h < 1.25 || w / h > 2.05 || w < g.w * .7 || h < g.h * .7) {
            return {message: 'Acerca la cédula y mantén sus bordes dentro del marco.'};
        }
        if (sharp / count < 90 && !still) return {corners, message: 'Mantén la cámara quieta para enfocar.'};
        const lines = [top, bottom, left, right];
        const score = lines.reduce((total, line) => total + line.support - line.error * 2, 0)
            - 45 * Math.abs(w / h - ratio) + 10 * w * h / (width * height);
        return {corners, ready: true, score, warning: lighting || (sharp / count < 90 ? 'Comprueba que el texto esté enfocado.' : ''), message: 'Encuadre correcto. Mantén la cámara quieta.'};
    }

    function inspectPhoto(image) {
        const {width, height} = image;
        const gray = grayscale(image);
        const centered = inspect(image, guide(width, height), gray, true);
        let best = centered;
        const maxWidth = Math.min(width * .94, height * .94 * ratio);

        // A photo taken in the native camera has no alignment guide. Search multiple
        // plausible card sizes and positions and keep the strongest complete outline.
        for (const scale of [1, .85, .70, .55]) {
            const w = maxWidth * scale, h = w / ratio;
            if (w < 70 || h < 44) continue;
            const columns = Math.max(4, Math.ceil((width - w) / (w * .1)));
            const rows = Math.max(4, Math.ceil((height - h) / (h * .15)));
            for (let column = 0; column <= columns; column++) {
                for (let row = 0; row <= rows; row++) {
                    const horizontal = column / columns, vertical = row / rows;
                    const candidate = {x: (width - w) * horizontal, y: (height - h) * vertical, w, h};
                    const result = inspect(image, candidate, gray, true);
                    if (result.ready && (!best.ready || result.score > best.score)) best = result;
                }
            }
        }
        return best.ready && best.score >= 30 ? best : {ready: false};
    }

    function inspectOrientations(image) {
        const direct = inspectPhoto(image);
        const {width, height, data} = image;
        const rotatedData = new Uint8ClampedArray(data.length);
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const from = (y * width + x) * 4;
                const to = (x * height + height - 1 - y) * 4;
                rotatedData.set(data.subarray(from, from + 4), to);
            }
        }
        const rotated = inspectPhoto({width: height, height: width, data: rotatedData});
        if (rotated.ready && (!direct.ready || rotated.score > direct.score + 2)) {
            return {...rotated, corners: rotated.corners.map(p => ({x: p.y, y: height - 1 - p.x}))};
        }
        return direct;
    }

    function rectify(source, corners) {
        const output = document.createElement('canvas');
        output.width = 1280;
        output.height = Math.round(output.width / ratio);
        const ctx = output.getContext('2d');
        const input = source.getContext('2d').getImageData(0, 0, source.width, source.height);
        const image = ctx.createImageData(output.width, output.height);
        const [a, b, c, d] = corners;
        const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x;
        const dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y;
        const determinant = dx1 * dy2 - dx2 * dy1;
        if (Math.abs(determinant) < 1) throw Error('No se pudo ajustar la perspectiva.');
        const g = (dx3 * dy2 - dx2 * dy3) / determinant;
        const h = (dx1 * dy3 - dx3 * dy1) / determinant;
        for (let y = 0; y < output.height; y++) {
            const v = y / (output.height - 1);
            for (let x = 0; x < output.width; x++) {
                const u = x / (output.width - 1), divisor = 1 + g * u + h * v;
                const sx = Math.max(0, Math.min(source.width - 1, Math.round((a.x + (b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v) / divisor)));
                const sy = Math.max(0, Math.min(source.height - 1, Math.round((a.y + (b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v) / divisor)));
                const from = (sy * source.width + sx) * 4, to = (y * output.width + x) * 4;
                image.data[to] = input.data[from];
                image.data[to + 1] = input.data[from + 1];
                image.data[to + 2] = input.data[from + 2];
                image.data[to + 3] = 255;
            }
        }
        ctx.putImageData(image, 0, 0);
        return output;
    }

    async function open(side, onPhoto, onFallback, signal) {
        if (signal?.aborted || document.querySelector('.przScannerDialog[open]')) return;
        const dialog = document.createElement('dialog');
        dialog.className = 'przScannerDialog';
        dialog.innerHTML = `<header><strong>Escanear ${side === 'anverso' ? 'anverso' : 'reverso'}</strong><button type="button" aria-label="Cerrar cámara" data-scan-close>×</button></header><div class="przScannerView"><video playsinline muted autoplay></video><canvas aria-hidden="true"></canvas></div><p data-scan-help>Coloca la cédula sobre una superficie plana. Alinea las cuatro esquinas y mantén la cámara quieta. La foto se tomará automáticamente.</p><p role="status" aria-live="polite" data-scan-status>Abriendo cámara trasera…</p><progress data-scan-progress max="5" value="0" aria-label="Estabilidad para captura automática"></progress><footer data-scan-actions hidden><button type="button" data-scan-retry>Reintentar escaneo</button><button type="button" data-scan-fallback>Captura manual sin escaneo</button></footer>`;
        document.body.append(dialog);
        const video = dialog.querySelector('video'), overlay = dialog.querySelector('canvas');
        const status = dialog.querySelector('[data-scan-status]'), progress = dialog.querySelector('[data-scan-progress]');
        const actions = dialog.querySelector('[data-scan-actions]');
        const sample = document.createElement('canvas'), context = sample.getContext('2d', {willReadFrequently: true});
        let stream, timer, closed = false, busy = false, last, stable = 0, lastFrame = -1;
        function close() {
            if (closed) return;
            closed = true;
            clearInterval(timer);
            stream?.getTracks().forEach(track => track.stop());
            video.srcObject = null;
            signal?.removeEventListener('abort', close);
            dialog.close();
            dialog.remove();
        }
        dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
        dialog.querySelector('[data-scan-close]').onclick = close;
        dialog.querySelector('[data-scan-retry]').onclick = () => { close(); open(side, onPhoto, onFallback, signal); };
        dialog.querySelector('[data-scan-fallback]').onclick = () => { close(); onFallback(); };
        signal?.addEventListener('abort', close, {once: true});
        dialog.showModal();

        function cameraError(message) {
            if (closed) return;
            clearInterval(timer);
            stream?.getTracks().forEach(track => track.stop());
            video.srcObject = null;
            status.textContent = message;
            progress.hidden = true;
            actions.hidden = false;
        }

        async function take(corners) {
            if (closed || busy || !video.videoWidth) return;
            busy = true;
            status.textContent = 'Encuadre correcto. Capturando automáticamente…';
            try {
                const source = document.createElement('canvas');
                source.width = Math.min(video.videoWidth, 1920);
                source.height = Math.round(source.width * video.videoHeight / video.videoWidth);
                source.getContext('2d').drawImage(video, 0, 0, source.width, source.height);
                const output = corners ? rectify(source, corners.map(p => ({x: p.x * source.width / sample.width, y: p.y * source.height / sample.height}))) : source;
                const blob = await new Promise(resolve => output.toBlob(resolve, 'image/jpeg', .95));
                if (!blob) throw Error('No se pudo preparar la imagen.');
                if (closed) return;
                close();
                onPhoto(new File([blob], `${side}.jpg`, {type: 'image/jpeg'}), Boolean(corners));
            } catch (error) {
                busy = false;
                stable = 0;
                last = null;
                progress.value = 0;
                status.textContent = error.message;
            }
        }

        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                cameraError('El escaneo necesita acceso a la cámara desde una conexión HTTPS.');
                return;
            }
            const dimensions = {width: {ideal: 1920}, height: {ideal: 1080}};
            try {
                stream = await navigator.mediaDevices.getUserMedia({audio: false, video: {...dimensions, facingMode: {exact: 'environment'}}});
            } catch (error) {
                if (closed) return;
                if (!['OverconstrainedError', 'NotFoundError'].includes(error.name)) throw error;
                stream = await navigator.mediaDevices.getUserMedia({audio: false, video: {...dimensions, facingMode: {ideal: 'environment'}}});
            }
            if (closed) { stream.getTracks().forEach(track => track.stop()); return; }
            const track = stream.getVideoTracks()[0];
            if (track?.getCapabilities?.().focusMode?.includes('continuous')) {
                track.applyConstraints({...track.getConstraints(), advanced: [{focusMode: 'continuous'}]}).catch(() => {});
            }
            track?.addEventListener('ended', () => cameraError('Se interrumpió el acceso a la cámara. Vuelve a intentar el escaneo.'), {once: true});
            video.srcObject = stream;
            await video.play();
            if (closed) return;
            timer = setInterval(() => {
                if (busy || closed || video.readyState < 2 || !video.videoWidth || video.currentTime === lastFrame) return;
                lastFrame = video.currentTime;
                const sampleHeight = Math.round(320 * video.videoHeight / video.videoWidth);
                if (sample.width !== 320 || sample.height !== sampleHeight) {
                    sample.width = overlay.width = 320;
                    sample.height = overlay.height = sampleHeight;
                    dialog.querySelector('.przScannerView').style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
                    last = null;
                    stable = 0;
                }
                context.drawImage(video, 0, 0, sample.width, sample.height);
                const result = inspect(context.getImageData(0, 0, sample.width, sample.height));
                const draw = overlay.getContext('2d'), g = guide(sample.width, sample.height);
                draw.clearRect(0, 0, overlay.width, overlay.height);
                draw.strokeStyle = result.ready ? '#4ade80' : '#fff';
                draw.lineWidth = 2;
                draw.setLineDash(result.corners ? [] : [6, 4]);
                if (result.corners) {
                    draw.beginPath();
                    result.corners.forEach((p, i) => i ? draw.lineTo(p.x, p.y) : draw.moveTo(p.x, p.y));
                    draw.closePath();
                    draw.stroke();
                } else draw.strokeRect(g.x, g.y, g.w, g.h);
                const steady = result.ready && last?.ready && result.corners.every((p, i) => distance(p, last.corners[i]) < 4);
                stable = steady ? stable + 1 : result.ready ? 1 : 0;
                progress.value = stable;
                if (status.textContent !== result.message) status.textContent = result.message;
                last = result;
                if (stable >= 5) take(result.corners);
            }, 200);
        } catch (error) {
            cameraError(error.name === 'NotAllowedError'
                ? 'Permite el acceso a la cámara en el navegador y vuelve a intentar el escaneo.'
                : 'No se pudo abrir la cámara. Comprueba que esté disponible y vuelve a intentarlo.');
        }
    }

    async function analyzePhoto(file) {
        const url = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = url;
            await image.decode();
            const source = document.createElement('canvas');
            const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
            source.width = Math.max(1, Math.round(image.naturalWidth * scale));
            source.height = Math.max(1, Math.round(image.naturalHeight * scale));
            source.getContext('2d').drawImage(image, 0, 0, source.width, source.height);

            const sample = document.createElement('canvas');
            const sampleScale = Math.min(320 / source.width, 640 / source.height);
            sample.width = Math.max(1, Math.round(source.width * sampleScale));
            sample.height = Math.max(1, Math.round(source.height * sampleScale));
            const context = sample.getContext('2d', {willReadFrequently: true});
            context.drawImage(source, 0, 0, sample.width, sample.height);
            const result = inspectOrientations(context.getImageData(0, 0, sample.width, sample.height));
            let output = source;
            if (result.ready) {
                const center = result.corners.reduce((sum, p) => ({x: sum.x + p.x / 4, y: sum.y + p.y / 4}), {x: 0, y: 0});
                const padded = result.corners.map(p => ({
                    x: (center.x + (p.x - center.x) * 1.035) * source.width / sample.width,
                    y: (center.y + (p.y - center.y) * 1.035) * source.height / sample.height,
                }));
                output = rectify(source, padded);
            }
            const blob = await new Promise(resolve => output.toBlob(resolve, 'image/jpeg', .95));
            if (!blob) throw Error('No se pudo preparar la imagen.');
            return {
                file: new File([blob], 'cedula.jpg', {type: 'image/jpeg'}),
                corrected: Boolean(result.ready),
                message: result.ready ? 'Revisa que las cuatro esquinas y el texto estén completos antes de guardar. ' + (result.warning || '') : 'No se detectaron los cuatro bordes. Ajusta la foto o repite la captura sobre un fondo contrastante.',
            };
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    return {open, analyzePhoto};
})();
