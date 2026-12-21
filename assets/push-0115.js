(function () {
    'use strict';
    const toggle = document.getElementById('bfbh-push-switch'), status = document.getElementById('bfbh-push-status'), test = document.getElementById('bfbh-push-test'), retry = document.getElementById('bfbh-push-retry');
    if (!toggle || !status || !test || !retry)
        return;
    const d = document.body.dataset, pref = 'bfbh-push-choice-' + d.installUser;
    let active = false, busy = false, reg = null;
    const onboard = document.getElementById('bfbh-onboard-push'), onEnable = document.getElementById('bfbh-onboard-push-enable'), onStatus = document.getElementById('bfbh-onboard-push-status');
    const onKey = 'bfbh-push-onboarding-' + d.installUser;
    let snooze = 0, never = false;
    try {
        never = localStorage.getItem(onKey) === 'never';
        snooze = Number(localStorage.getItem(onKey + '-later') || 0);
    }
    catch (e) { }
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    function dismiss(permanent) {
        if (permanent) {
            never = true;
            try {
                localStorage.setItem(onKey, 'never');
            }
            catch (e) { }
        }
        else {
            snooze = Date.now() + 86400000;
            try {
                localStorage.setItem(onKey + '-later', String(snooze));
            }
            catch (e) { }
        }
        paint();
    }
    if (onboard) {
        document.getElementById('bfbh-onboard-push-later').addEventListener('click', () => dismiss(false));
        document.getElementById('bfbh-onboard-push-never').addEventListener('click', () => dismiss(true));
        onEnable.addEventListener('click', () => {
            if (!active && !toggle.disabled)
                toggle.click();
        });
    }
    function choice() {
        try {
            return localStorage.getItem(pref) || 'unset';
        }
        catch (e) {
            return 'unset';
        }
    }
    function save(v) {
        try {
            localStorage.setItem(pref, v);
        }
        catch (e) { }
    }
    const supported = window.isSecureContext && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window && !!d.scope;
    function paint() {
        const label=document.getElementById("bfbh-alerts");
        if(label)label.textContent=busy?"Sjekker varsler …":active?"Varsler er på":!supported?"Varsler er ikke tilgjengelige her":Notification.permission==="denied"?"Varsler er blokkert":Notification.permission==="granted"?"Sjekk varselinnstillingene":"Varsler er av";
        toggle.setAttribute('aria-checked', String(active));
        toggle.disabled = busy || !supported;
        test.disabled = busy || !active;
        retry.disabled = busy || !supported;
        if (onboard) {
            onboard.hidden = active || never || Date.now() < snooze || choice() === 'off' || !supported || (ios && !standalone);
            onEnable.disabled = toggle.disabled;
        }
    }
    function msg(t) {
        status.textContent = t;
        if (onStatus)
            onStatus.textContent = t;
    }
    function timeout(p) {
        return Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error('Varslingstjenesten svarte ikke. Prøv Kontroller status.')), 12000))]);
    }
    async function api(action, endpoint, keys) {
        const response = await timeout(fetch(d.pushUrl, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-BFBH-Nonce': d.pushNonce }, body: JSON.stringify({ action, endpoint, keys }) }));
        let result;
        try {
            result = await response.json();
        }
        catch (e) {
            throw new Error('Serveren returnerte ikke et gyldig svar (' + response.status + ').');
        }
        if(response.status===403)throw new Error('Last inn Hub på nytt og bekreft innloggingen for å sjekke varsler.');
        if (!response.ok || !result.success)
            throw new Error(result.data?.message || 'Kunne ikke koble til varslingstjenesten.');
        return result.data;
    }
    async function registration() {
        if (reg && reg.active)
            return reg;
        reg = await timeout(navigator.serviceWorker.register(d.worker, { scope: d.scope, updateViaCache: 'none' }));
        if (!reg.active)
            reg = await timeout(navigator.serviceWorker.ready);
        return reg;
    }
    function bytes(v) {
        return Uint8Array.from(atob(v.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(v.length / 4) * 4, '=')), c => c.charCodeAt(0));
    }
    async function subscribe() {
        const r = await registration();
        const key = (await api('key')).key;
        let sub = await r.pushManager.getSubscription();
        if (!sub)
            sub = await timeout(r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }));
        await api('subscribe', sub.endpoint, sub.toJSON().keys);
        active = true;
    }
    async function refresh(auto) {
        if (busy)
            return;
        busy = true;
        paint();
        try {
            if (!d.scope) {
                active=false;
                msg('Pushvarsler krever faste lenker i WordPress. Velg en annen lenkestruktur enn «Enkel» i Innstillinger → Permalenker.');
                return;
            }
            if (!supported) {
                active = false;
                msg('Pushvarsler krever en kompatibel installert app og HTTPS. På iPhone: åpne Hub & Shape fra hjemskjermen.');
                return;
            }
            if (Notification.permission === 'denied') {
                active = false;
                msg('Varsler er blokkert. Tillat varsler i enhetens innstillinger og kontroller status igjen.');
                return;
            }
            if (Notification.permission !== 'granted') {
                active = false;
                msg('Ikke aktivert ennå. Slå på bryteren og godkjenn varslingstillatelsen.');
                return;
            }
            const r = await registration();
            const sub = await r.pushManager.getSubscription();
            active = !!(sub && (await api('status', sub.endpoint, sub.toJSON().keys)).active);
            if (auto && !active && choice() === 'on') {
                await subscribe();
            }
            msg(active ? 'På – denne enheten er registrert for pushvarsler. Send gjerne et testvarsel.' : 'Av – slå på bryteren for å motta pushvarsler.');
        }
        catch (e) {
            active = false;
            msg(e.message || 'Kunne ikke kontrollere varsler.');
        }
        finally {
            busy = false;
            paint();
        }
    }
    toggle.addEventListener('click', async () => {
        if (busy || !supported)
            return;
        busy = true;
        paint();
        try {
            if (active) {
                const r = await registration();
                const sub = await r.pushManager.getSubscription();
                if (sub) {
                    await api('disable', sub.endpoint);
                    active = false;
                    save('off');
                    await sub.unsubscribe();
                }
                else {
                    active = false;
                    save('off');
                }
                msg('Av – pushvarsler er deaktivert på denne enheten.');
            }
            else {
                const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
                if (permission !== 'granted')
                    throw new Error('Varslingstillatelse ble ikke gitt. Kontroller enhetens innstillinger.');
                await subscribe();
                save('on');
                msg('På – pushvarsler er aktivert. Send gjerne et testvarsel.');
            }
        }
        catch (e) {
            msg(e.message || 'Kunne ikke endre varsler.');
        }
        finally {
            busy = false;
            paint();
        }
    });
    test.addEventListener('click', async () => {
        if (busy || !active)
            return;
        busy = true;
        paint();
        try {
            const r = await registration(), sub = await r.pushManager.getSubscription();
            if (!sub)
                throw new Error('Varslingsabonnementet mangler. Kontroller status.');
            msg((await api('test', sub.endpoint)).message);
        }
        catch (e) {
            msg(e.message);
        }
        finally {
            busy = false;
            paint();
        }
    });
    retry.addEventListener('click', () => refresh(true));
    let checked = 0;
    function resume(){
        if(document.hidden || busy || Date.now()-checked<30000)return;
        checked=Date.now();
        refresh(true);
    }
    window.addEventListener('focus',resume);
    window.addEventListener('online',resume);
    window.addEventListener('pageshow',resume);
    document.addEventListener('visibilitychange',resume);
    setTimeout(resume,150);
})();
