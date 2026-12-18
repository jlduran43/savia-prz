(typeof window === 'undefined' ? self : window).RrhhCedulaScanner = (() => {
    const ratio = 85.6 / 53.98;
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    function guide(width, height) {
        const landscape = width > height;
        const w = Math.min(width * .90, height * (landscape ? .86 : .72) * ratio);
        const h = w / ratio;
        return {x: (width - w) / 2, y: (height - h) / 2, w, h};
    }

    function orientedGuide(width, height, vertical) {
        if (!vertical) return guide(width, height);
        const rotated = guide(height, width);
        return {x: rotated.y, y: height - rotated.x - rotated.w, w: rotated.h, h: rotated.w};
    }

    function previewRotation(width, height, landscape, angle) {
        if (!landscape || width >= height) return 0;
        return angle === 270 || angle === -90 ? -90 : 90;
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

    function inspect(image, g = guide(image.width, image.height), gray = grayscale(image)) {
        const {width, height} = image;
        const pixel = (x, y) => gray[y * width + x];
        function border(horizontal, position, start, length, radius) {
            const points = [];
            const stride = horizontal ? width : 1;
            for (let i = 0; i < 13; i++) {
                const along = Math.round(start + length * (.13 + .74 * i / 12));
                let best = 18, location = null;
                for (let across = Math.max(3, Math.round(position - radius)); across <= Math.min((horizontal ? height : width) - 4, position + radius); across++) {
                    const index = horizontal ? across * width + along : along * width + across;
                    const contrast = Math.abs((gray[index + 2 * stride] + gray[index + 3 * stride] - gray[index - 2 * stride] - gray[index - 3 * stride]) / 2);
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
        if (!top || !bottom || !left || !right) return null;
        const intersection = (h, v) => {
            const x = (v.slope * h.offset + v.offset) / (1 - v.slope * h.slope);
            return {x, y: h.slope * x + h.offset};
        };
        const corners = [intersection(top, left), intersection(top, right), intersection(bottom, right), intersection(bottom, left)];
        const w = (distance(corners[0], corners[1]) + distance(corners[3], corners[2])) / 2;
        const h = (distance(corners[0], corners[3]) + distance(corners[1], corners[2])) / 2;
        if (corners.some(p => p.x < 2 || p.y < 2 || p.x >= width - 2 || p.y >= height - 2) || w / h < 1.25 || w / h > 2.05 || w < g.w * .7 || h < g.h * .7) {
            return null;
        }
        const lines = [top, bottom, left, right];
        const score = lines.reduce((total, line) => total + line.support - line.error * 2, 0) - 45 * Math.abs(w / h - ratio) + 10 * w * h / (width * height);
        if (score < 30) return null;

        const minX = Math.min(...corners.map(p => p.x)), maxX = Math.max(...corners.map(p => p.x));
        const minY = Math.min(...corners.map(p => p.y)), maxY = Math.max(...corners.map(p => p.y));
        let light = 0, dark = 0, bright = 0, sharp = 0, count = 0;
        for (let y = Math.ceil(minY + (maxY - minY) * .15); y < maxY - (maxY - minY) * .15; y += 2) {
            for (let x = Math.ceil(minX + (maxX - minX) * .15); x < maxX - (maxX - minX) * .15; x += 2) {
                const value = pixel(x, y);
                light += value;
                dark += value < 45;
                bright += value > 248;
                sharp += (pixel(x - 1, y) + pixel(x + 1, y) + pixel(x, y - 1) + pixel(x, y + 1) - 4 * value) ** 2;
                count++;
            }
        }
        const quality = !count || light / count < 65 || dark / count > .55 ? 'La foto tiene poca luz.'
            : bright / count > .5 ? 'Evita reflejos sobre la cédula.'
            : sharp / count < 90 ? 'Mantén la cámara quieta para enfocar.' : '';
        return {corners, score, quality, size: w / guide(width, height).w};
    }

    function findCard(image, gray, centered) {
        const {width, height} = image;
        if (centered?.score >= 46) return centered;
        let best = centered;
        const maxWidth = Math.min(width * .94, height * .94 * ratio);
        for (const scale of [1, .80, .64, .50]) {
            const w = maxWidth * scale, h = w / ratio;
            if (w < 65 || h < 40) continue;
            const columns = Math.max(2, Math.ceil((width - w) / (w * .18)));
            const rows = Math.max(2, Math.ceil((height - h) / (h * .18)));
            for (let column = 0; column <= columns; column++) {
                for (let row = 0; row <= rows; row++) {
                    const candidate = {x: (width - w) * column / columns, y: (height - h) * row / rows, w, h};
                    const result = inspect(image, candidate, gray);
                    if (result && (!best || result.score > best.score)) best = result;
                }
            }
        }
        return best;
    }

    function guidance(card, width, height) {
        if (!card) return {message: 'Alinea las cuatro esquinas de la cédula sobre un fondo contrastante.'};
        const center = card.corners.reduce((sum, p) => ({x: sum.x + p.x / 4, y: sum.y + p.y / 4}), {x: 0, y: 0});
        const dx = (center.x - width / 2) / width, dy = (center.y - height / 2) / height;
        const result = {corners: card.corners, vertical: Boolean(card.vertical)};
        if (Math.abs(dx) > .14 || Math.abs(dy) > .14) {
            const horizontal = Math.abs(dx) > Math.abs(dy);
            const direction = horizontal ? (dx > 0 ? 'la derecha' : 'la izquierda') : (dy > 0 ? 'abajo' : 'arriba');
            return {...result, message: `Mueve la cámara hacia ${direction}.`, arrow: {'la derecha': '→', 'la izquierda': '←', abajo: '↓', arriba: '↑'}[direction]};
        }
        if (card.corners.some(p => p.x < width * .025 || p.x > width * .975 || p.y < height * .025 || p.y > height * .975)) {
            return {...result, message: 'Aleja un poco la cámara para incluir las cuatro esquinas.', arrow: '−'};
        }
        if (card.size < .68) return {...result, message: 'Acerca un poco la cámara a la cédula.', arrow: '+'};
        if (card.quality) return {...result, message: card.quality};
        return {...result, ready: true, message: 'Encuadre correcto. Mantén la cámara quieta.'};
    }

    function inspectFrame(image) {
        const {width, height} = image;
        const gray = grayscale(image);
        const directCenter = inspect(image, guide(width, height), gray);
        if (directCenter?.score >= 46) return guidance(directCenter, width, height);

        // Some mobile cameras retain their sensor orientation when the phone rotates.
        // Check the other orientation and map its corners back to the original frame.
        const rotatedGray = new Uint8Array(gray.length);
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) rotatedGray[x * height + height - 1 - y] = gray[y * width + x];
        }
        const rotatedImage = {width: height, height: width};
        const rotatedCenter = inspect(rotatedImage, guide(height, width), rotatedGray);
        const mapBack = card => ({...card, vertical: true, corners: card.corners.map(p => ({x: p.y, y: height - 1 - p.x}))});
        if (rotatedCenter?.score >= 46) return guidance(mapBack(rotatedCenter), width, height);

        const direct = findCard(image, gray, directCenter);
        if (direct?.score >= 46) return guidance(direct, width, height);
        const rotated = findCard(rotatedImage, rotatedGray, rotatedCenter);
        if (rotated && (!direct || rotated.score > direct.score)) {
            return guidance(mapBack(rotated), width, height);
        }
        return guidance(direct, width, height);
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

    async function open(side, onPhoto, signal) {
        if (signal?.aborted || document.querySelector('.przScannerDialog[open]')) return;
        const dialog = document.createElement('dialog');
        dialog.className = 'przScannerDialog';
        dialog.innerHTML = `<header><strong>Escanear ${side === 'anverso' ? 'anverso' : 'reverso'}</strong><button type="button" aria-label="Cerrar cámara" data-scan-close>×</button></header><div class="przScannerView"><video playsinline muted autoplay></video><canvas aria-hidden="true"></canvas><div class="przScannerPrompt" data-scan-prompt aria-hidden="true" hidden></div></div><div class="przScannerInfo"><p role="status" aria-live="polite" data-scan-status>Abriendo cámara trasera…</p><progress data-scan-progress max="5" value="0" aria-label="Estabilidad para captura automática"></progress><p data-scan-help>Alinea la cédula y mantén la cámara quieta. La captura es automática.</p><footer data-scan-actions hidden><button type="button" data-scan-retry>Reintentar escaneo</button></footer></div>`;
        document.body.append(dialog);
        const video = dialog.querySelector('video'), overlay = dialog.querySelector('canvas');
        const view = dialog.querySelector('.przScannerView');
        const status = dialog.querySelector('[data-scan-status]'), progress = dialog.querySelector('[data-scan-progress]');
        const prompt = dialog.querySelector('[data-scan-prompt]');
        const actions = dialog.querySelector('[data-scan-actions]');
        const sample = document.createElement('canvas'), context = sample.getContext('2d', {willReadFrequently: true});
        let stream, timer, worker, request, closed = false, busy = false, last, stable = 0, lastFrame = -1, settlingUntil = 0, orientationVersion = 0;
        const screenOrientation = window.screen?.orientation;
        const orientationAngle = () => screenOrientation?.angle ?? window.orientation ?? 0;
        const landscapeView = () => screenOrientation?.type?.startsWith('landscape') || window.matchMedia('(orientation: landscape)').matches;
        const orientationKey = () => `${orientationAngle()}:${landscapeView()}`;
        let previousOrientation = orientationKey();
        let rotation = 0, previousLayout = '';

        function syncPreview() {
            if (!video.videoWidth || !video.videoHeight) return;
            rotation = previewRotation(video.videoWidth, video.videoHeight, landscapeView(), orientationAngle());
            const layout = `${rotation}:${video.videoWidth}:${video.videoHeight}:${view.clientWidth}:${view.clientHeight}`;
            if (layout === previousLayout) return;
            previousLayout = layout;
            view.style.aspectRatio = rotation ? `${video.videoHeight} / ${video.videoWidth}` : `${video.videoWidth} / ${video.videoHeight}`;
            for (const element of [video, overlay]) {
                element.style.width = rotation ? `${view.clientHeight}px` : '';
                element.style.height = rotation ? `${view.clientWidth}px` : '';
                element.style.inset = rotation ? '50% auto auto 50%' : '';
                element.style.transform = rotation ? `translate(-50%, -50%) rotate(${rotation}deg)` : '';
            }
        }

        function orientPrompt(result) {
            if (!rotation || !['↑', '↓', '←', '→'].includes(result.arrow)) return result;
            const arrows = ['↑', '→', '↓', '←'];
            const index = (arrows.indexOf(result.arrow) + (rotation === 90 ? 1 : 3)) % 4;
            const directions = ['arriba', 'la derecha', 'abajo', 'la izquierda'];
            return {...result, arrow: arrows[index], message: `Mueve la cámara hacia ${directions[index]}.`};
        }
        function resetOrientation() {
            last = null;
            stable = 0;
            lastFrame = -1;
            progress.value = 0;
            orientationVersion++;
            settlingUntil = performance.now() + 300;
        }
        function checkOrientation() {
            const current = orientationKey();
            syncPreview();
            if (current === previousOrientation) return;
            previousOrientation = current;
            resetOrientation();
            if (video.paused && stream) video.play().catch(() => {});
        }
        function close(keepViewport = false) {
            if (closed) return;
            closed = true;
            clearInterval(timer);
            worker?.terminate();
            worker = request = null;
            stream?.getTracks().forEach(track => track.stop());
            video.srcObject = null;
            window.removeEventListener('resize', checkOrientation);
            if (screenOrientation?.removeEventListener) screenOrientation.removeEventListener('change', checkOrientation);
            else window.removeEventListener('orientationchange', checkOrientation);
            video.removeEventListener('resize', resetOrientation);
            signal?.removeEventListener('abort', close);
            dialog.close();
            dialog.remove();
            if (keepViewport !== true) window.przCaptureViewport?.(false);
        }
        dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
        dialog.querySelector('[data-scan-close]').onclick = close;
        dialog.querySelector('[data-scan-retry]').onclick = () => { close(); open(side, onPhoto, signal); };
        signal?.addEventListener('abort', close, {once: true});
        window.addEventListener('resize', checkOrientation);
        if (screenOrientation?.addEventListener) screenOrientation.addEventListener('change', checkOrientation);
        else window.addEventListener('orientationchange', checkOrientation);
        video.addEventListener('resize', resetOrientation);
        window.przCaptureViewport?.(true);
        dialog.showModal();

        function cameraError(message) {
            if (closed) return;
            clearInterval(timer);
            worker?.terminate();
            worker = request = null;
            stream?.getTracks().forEach(track => track.stop());
            video.srcObject = null;
            status.textContent = message;
            prompt.hidden = true;
            progress.hidden = true;
            actions.hidden = false;
        }

        function captureSource() {
            const source = document.createElement('canvas');
            source.width = Math.min(video.videoWidth, 1920);
            source.height = Math.round(source.width * video.videoHeight / video.videoWidth);
            source.getContext('2d').drawImage(video, 0, 0, source.width, source.height);
            return source;
        }

        async function take(corners, source) {
            if (closed || busy || !video.videoWidth) return;
            busy = true;
            status.textContent = 'Encuadre correcto. Capturando automáticamente…';
            try {
                source ??= captureSource();
                const output = rectify(source, corners.map(p => ({x: p.x * source.width / sample.width, y: p.y * source.height / sample.height})));
                const [blob, original] = await Promise.all([output, source].map(canvas => new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .95))));
                if (!blob) throw Error('No se pudo preparar la imagen.');
                if (closed) return;
                close(true);
                setTimeout(() => {
                    if (!document.querySelector('.przDocumentsModal.przCropModal:not([hidden]), .przScannerDialog[open]')) window.przCaptureViewport?.(false);
                }, 1000);
                onPhoto(new File([blob], `${side}.jpg`, {type: 'image/jpeg'}), original ? new File([original], `${side}_original.jpg`, {type: 'image/jpeg'}) : null);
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
            syncPreview();
            try {
                if (typeof Worker !== 'undefined') {
                    worker = new Worker('/js/rrhh-cedula-scanner.js?v=10');
                    worker.onmessage = event => {
                        const completed = request;
                        request = null;
                        if (!closed && !busy && completed?.version === orientationVersion && completed.width === video.videoWidth && completed.height === video.videoHeight) renderDetection(event.data, completed.source);
                    };
                    worker.onerror = () => {
                        worker?.terminate();
                        worker = request = null;
                    };
                }
            } catch {
                worker = null;
            }
            timer = setInterval(() => {
                if (busy || closed || request || performance.now() < settlingUntil || video.readyState < 2 || !video.videoWidth || !video.videoHeight || video.currentTime === lastFrame) return;
                lastFrame = video.currentTime;
                const sampleWidth = video.videoWidth > video.videoHeight ? 400 : 320;
                const sampleHeight = Math.round(sampleWidth * video.videoHeight / video.videoWidth);
                if (sample.width !== sampleWidth || sample.height !== sampleHeight) {
                    sample.width = overlay.width = sampleWidth;
                    sample.height = overlay.height = sampleHeight;
                    last = null;
                    stable = 0;
                    progress.value = 0;
                    orientationVersion++;
                }
                syncPreview();
                const source = stable >= 4 ? captureSource() : null;
                context.drawImage(source || video, 0, 0, sample.width, sample.height);
                const image = context.getImageData(0, 0, sample.width, sample.height);
                if (worker) {
                    request = {version: orientationVersion, source, width: video.videoWidth, height: video.videoHeight};
                    try {
                        worker.postMessage({width: image.width, height: image.height, data: image.data}, [image.data.buffer]);
                    } catch {
                        worker.terminate();
                        worker = request = null;
                    }
                } else renderDetection(inspectFrame(image), source);
            }, 200);

            function renderDetection(detection, source) {
                const result = orientPrompt(detection);
                const draw = overlay.getContext('2d'), g = orientedGuide(sample.width, sample.height, Boolean(rotation || result.vertical));
                draw.clearRect(0, 0, overlay.width, overlay.height);
                draw.strokeStyle = 'rgba(255,255,255,.8)';
                draw.lineWidth = 1.5;
                draw.setLineDash([6, 4]);
                draw.strokeRect(g.x, g.y, g.w, g.h);
                const corners = result.corners || [{x:g.x,y:g.y},{x:g.x+g.w,y:g.y},{x:g.x+g.w,y:g.y+g.h},{x:g.x,y:g.y+g.h}];
                draw.strokeStyle = result.ready ? '#4ade80' : '#fbbf24';
                draw.lineWidth = 2;
                draw.setLineDash([]);
                if (result.corners) {
                    draw.beginPath();
                    result.corners.forEach((p, i) => i ? draw.lineTo(p.x, p.y) : draw.moveTo(p.x, p.y));
                    draw.closePath();
                    draw.stroke();
                }
                draw.lineWidth = 4;
                corners.forEach((p,i) => {
                    const previous = corners[(i+3)%4], next = corners[(i+1)%4];
                    draw.beginPath();
                    draw.moveTo(p.x+(previous.x-p.x)*.13,p.y+(previous.y-p.y)*.13);
                    draw.lineTo(p.x,p.y);
                    draw.lineTo(p.x+(next.x-p.x)*.13,p.y+(next.y-p.y)*.13);
                    draw.stroke();
                });
                prompt.hidden = !result.arrow && !result.ready;
                prompt.textContent = result.ready ? '✓ Encuadre correcto' : result.arrow ? `${result.arrow} ${result.message}` : '';
                prompt.classList.toggle('przScannerReady', Boolean(result.ready));
                const steady = result.ready && last?.ready && result.corners.every((p, i) => distance(p, last.corners[i]) < 4);
                stable = steady ? stable + 1 : result.ready ? 1 : 0;
                progress.value = stable;
                if (status.textContent !== result.message) status.textContent = result.message;
                last = result;
                if (stable >= 5) {
                    const corners = rotation === -90 && result.vertical
                        ? [...result.corners.slice(2), ...result.corners.slice(0, 2)] : result.corners;
                    take(corners, source);
                }
            }
        } catch (error) {
            cameraError(error.name === 'NotAllowedError'
                ? 'Permite el acceso a la cámara en el navegador y vuelve a intentar el escaneo.'
                : 'No se pudo abrir la cámara. Comprueba que esté disponible y vuelve a intentarlo.');
        }
    }

    if (typeof window === 'undefined') self.addEventListener('message', event => self.postMessage(inspectFrame(event.data)));
    return {open};
})();
