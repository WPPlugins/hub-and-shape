(() => {
    'use strict';
    const launch = document.getElementById('bfbh-scan');
    const dialog = document.getElementById('bfbh-reader');
    if (!launch || !dialog) return;
    const config = dialog.dataset, keys = JSON.parse(config.keys);
    const routes = JSON.parse(config.routes || '[]');
    const home = new URL(config.home), find = selector => dialog.querySelector(selector);
    const status = find('[role=status]'), video = find('video'), retry = find('[data-retry]');
    const form = find('form'), input = find('input');
    const manual=find('[data-manual]');
    let generation = 0, stream, timer, controller, loading;
    function stop() {
        find('[data-choices]').replaceChildren();
        generation++;
        clearTimeout(timer);
        stream?.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;
        video.hidden = true;
        dialog.classList.remove('hs-camera');
        manual.hidden=true;
        form.hidden=false;
        controller?.abort();
        controller = null;
    }
    function decoder() {
        if (!loading) loading = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = config.decoder;
            script.onload = () => resolve(window.BFBHLocalDecoder);
            script.onerror = () => { loading = null; reject(new Error()); };
            document.head.append(script);
        });
        return loading;
    }
    function fail(message) {
        stop();
        status.textContent = message;
        retry.hidden = false;
    }
    function go(url) {
        if (url.origin !== location.origin) return fail('Ukjent nettadresse.');
        stop();
        status.textContent = 'Åpner …';
        location.assign(url.href);
    }
    function registered(code) {
        const candidates = routes.filter(r => code.startsWith(r.prefix) &&
            code.length === r.prefix.length + r.length && /^[A-Z0-9_-]+$/.test(code.slice(r.prefix.length)));
        if (!candidates.length) return false;
        function openRoute(route) {
            const dest = new URL(route.url);
            dest.searchParams.set('bfbh_scan_code',code.slice(route.prefix.length));
            go(dest);
        }
        if (candidates.length === 1) openRoute(candidates[0]);
        else {
            status.textContent = 'Flere moduler kan lese koden. Velg hvor du vil åpne den.';
            for (const route of candidates) {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = route.name;
                button.onclick = () => openRoute(route);
                find('[data-choices]').append(button);
            }
            retry.hidden = false;
        }
        return true;
    }
    function order(id) {
        const url = new URL(home);
        url.searchParams.set('bfhs_order',id);
        go(url);
    }
    async function lookup(raw, manual = '') {
        stop();
        const run = generation;
        retry.hidden = true;
        const text = raw.trim(), code = text.toUpperCase();
        if (/^https?:/i.test(text)) {
            let url;
            try { url = new URL(text); } catch {}
            if (url && url.origin === home.origin && url.pathname === home.pathname && !url.username && !url.password) {
                const codes = url.searchParams.getAll('bfbh_scan');
                if (codes.length === 1 && registered(codes[0])) return;
                const matches = Object.keys(keys).filter(key => url.searchParams.has(key));
                if (matches.length === 1) {
                    const key = matches[0], values = url.searchParams.getAll(key), value = values[0];
                    if (values.length === 1 && value.length === keys[key] && /^[a-f0-9]+$/.test(value)) {
                        const target = new URL(home);
                        target.searchParams.set(key,value);
                        return go(target);
                    }
                }
            }
            return fail('QR-koden tilhører ikke en tilgjengelig modul på denne nettsiden.');
        }
        if (registered(code)) return;
        const gift = /^GK:[A-Z0-9][A-Z0-9_-]{0,39}$/.test(code) || /^\d{12}$/.test(code);
        const sales = /^HS[A-F0-9]{10}$/.test(code);
        if (gift || (manual === 'gift' && !sales && /^[A-Z0-9][A-Z0-9_-]{0,39}$/.test(code))) {
            if (!config.gift) return fail('Gavekort er ikke tilgjengelig for denne kontoen.');
            const url = new URL(config.gift);
            url.searchParams.set('bfgk_q',code.replace(/^GK:/,''));
            url.searchParams.set('bfgk_exact','1');
            return go(url);
        }
        if (sales || (manual === 'sale' && /^[A-F0-9]{10}$/.test(code))) {
            if (!config.nonce) return fail('Sales er ikke tilgjengelig for denne kontoen.');
            const ref = code.replace(/^HS/,'').toLowerCase();
            status.textContent = 'Henter bestillingen …';
            controller = new AbortController();
            timer = setTimeout(()=>controller?.abort(),15000);
            try {
                const response = await fetch(config.api, {method:'POST',credentials:'same-origin',signal:controller.signal,
                    body:new URLSearchParams({action:'bfhs_sales',client:'014',op:'scan',nonce:config.nonce,ref})});
                const result = await response.json();
                if (run !== generation) return;
                const id = result?.data?.[0]?.item;
                if (result.success && typeof id === 'string' && /^order_[a-f0-9]{32}$/.test(id) && id.slice(6,16) === ref)
                    return order(id.slice(6));
                fail('Fant ingen entydig bestilling. Sjekk koden og at bestillingen er synkronisert.');
            } catch {
                if (run === generation) fail('Kunne ikke hente bestillingen. Kontroller nettet og logg inn på nytt.');
            }
            return;
        }
        fail('Ukjent kode. Prøv igjen eller skriv inn nummeret og velg riktig modul.');
    }
    async function start() {
        stop();
        const run = generation;
        retry.hidden = true;
        status.textContent = 'Åpner kameraet …';
        try {
            const camera = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
            if (run !== generation || !dialog.open || document.hidden) {
                camera.getTracks().forEach(track=>track.stop());
                return;
            }
            stream = camera;
            video.srcObject = camera;
            video.muted = true;
            video.hidden = false;
            manual.hidden=false;
            form.hidden=true;
            dialog.classList.add('hs-camera');
            camera.getVideoTracks()[0]?.addEventListener('ended',()=>{if(run===generation)fail('Kameraet stoppet. Prøv igjen eller skriv inn koden.');});
            const [, reader] = await Promise.all([video.play(),decoder()]);
            if (run !== generation) return;
            status.textContent = 'Plasser koden midt i bildet.';
            const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d',{willReadFrequently:true});
            function frame() {
                if (run !== generation) return;
                try {
                    if (video.readyState >= 2 && video.videoWidth) {
                        const vw=video.videoWidth,vh=video.videoHeight;
                        if(!video.clientWidth||!video.clientHeight){timer=setTimeout(frame,260);return;}
                        const cover=Math.max(video.clientWidth/vw,video.clientHeight/vh);
                        const sw=video.clientWidth/cover,sh=video.clientHeight/cover;
                        const scale=Math.min(1,1100/Math.max(sw,sh));
                        const w=canvas.width=Math.round(sw*scale),h=canvas.height=Math.round(sh*scale);
                        ctx.drawImage(video,(vw-sw)/2,(vh-sh)/2,sw,sh,0,0,w,h);
                        const result = reader.read(ctx.getImageData(0,0,w,h));
                        if (result) return lookup(result);
                    }
                } catch { return fail('Kunne ikke lese bildet. Skriv inn koden eller prøv igjen.'); }
                timer = setTimeout(frame,260);
            }
            frame();
        } catch {
            if (run === generation) fail('Kunne ikke starte skanneren. Tillat kameratilgang eller skriv inn koden.');
        }
    }
    launch.onclick = () => { form.reset(); dialog.showModal(); start(); };
    manual.onclick=()=>{fail('Skriv inn koden nedenfor.');input.focus();};
    retry.onclick = start;
    form.onsubmit = e => { e.preventDefault(); lookup(input.value,e.submitter?.value); };
    find('[data-close]').onclick = () => dialog.close();
    dialog.onclose = () => { stop(); form.reset(); };
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',()=>{if (document.hidden && dialog.open) fail('Kameraet er satt på pause.');});
})();
