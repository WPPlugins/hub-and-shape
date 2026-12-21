(() => {
    'use strict';
    let promptEvent;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    (() => {
        'use strict';
        const views = document.querySelectorAll('.view');
        // Reveal optional profile details when native validation needs to focus a field.
        document.getElementById('bfbh-business-card')?.addEventListener('invalid', event => {
            const details = event.target.closest('details');
            if (details) details.open = true;
        }, true);
        // Push routing survives suspended app windows and missed service-worker messages.
        if ('serviceWorker' in navigator) {
            const base = new URL(document.body.dataset.scope || location.href);
            const key = new URL(base);
            key.searchParams.set('bfbh_route_marker', '1');
            try {
                if (location.hash === '#notifications' && !new URL(location.href).searchParams.has('bfbh_notice_ref') && !new URL(location.href).searchParams.has('bfbh_open') && new URL(location.href).searchParams.get('bfbh_view') !== 'notifications') {
                    const target = new URL(base);
                    target.searchParams.set('bfbh_view', 'notifications');
                    location.replace(target.href);
                }
            }
            catch (e) { }
            let routing = false, checkingRoute = false;
            function atDestination(current, stamp, ref) {
                if (stamp && current.searchParams.get('bfbh_push_open') !== stamp) return false;
                return ref ? (current.searchParams.get('bfbh_open') || current.searchParams.get('bfbh_notice_ref')) === ref :
                    current.searchParams.get('bfbh_view') === 'notifications';
            }
            function showNotifications(stamp, ref) {
                if (ref && (typeof ref !== 'string' || !/^[a-z0-9_-]{1,90}$/.test(ref))) return;
                if (routing)
                    return;
                const target = new URL(base);
                if (ref) target.searchParams.set('bfbh_notice_ref',ref);
                else target.searchParams.set('bfbh_view','notifications');
                target.hash = ref ? '' : 'notifications';
                if (stamp)
                    target.searchParams.set('bfbh_push_open', stamp);
                const current = new URL(location.href);
                if (atDestination(current,stamp,ref))
                    return;
                routing = true;
                location.replace(target.href);
            }
            async function recoverPushRoute() {
                if (checkingRoute || routing || !('caches' in window) || !document.body.dataset.scope)
                    return;
                checkingRoute = true;
                try {
                    const cache = await caches.open('bfbh-push-route-v1'), response = await cache.match(key.href);
                    if (!response)
                        return;
                    const [stamp,ref] = (await response.text()).split('|'), age = Date.now() - Number(stamp);
                    if (document.hidden) return;
                    if (!/^\d+$/.test(stamp) || age < 0 || age > (ref ? 60000 : 300000)) {
                        await cache.delete(key.href);
                        return;
                    }
                    const current = new URL(location.href);
                    if (atDestination(current,stamp,ref)) {
                        await cache.delete(key.href);
                        return;
                    }
                    // The worker clears the marker after a successful navigation.
                    showNotifications(stamp,ref);
                }
                catch (e) { }
                finally {
                    checkingRoute = false;
                }
            }
            navigator.serviceWorker.addEventListener('message', event => {
                if (event.data?.type === 'bfbh-open-notifications' && /^\d+$/.test(event.data.stamp))
                    showNotifications(event.data.stamp,event.data.ref);
            });
            window.addEventListener('focus', recoverPushRoute);
            window.addEventListener('pageshow', recoverPushRoute);
            document.addEventListener('visibilitychange', recoverPushRoute);
            window.addEventListener('online', recoverPushRoute);
            setInterval(() => { if (!document.hidden) recoverPushRoute(); }, 1500);
            recoverPushRoute();
        }
        const greetings = [[5, ['Hæ, {name}er du våken nå? 😄', 'Nattugle, du også{nameEnd}?']], [9, ['God morgen{nameEnd}!', 'Kaffen klar{nameEnd}?']], [12, ['Hei{nameEnd}! Håper dagen har startet bra.', 'Tidlig ute i dag{nameEnd}!']], [17, ['God dag{nameEnd}!', 'Hei{nameEnd}! Hyggelig å se deg.']], [22, ['God kveld{nameEnd}!', 'Der var du jo{nameEnd}!']], [24, ['Litt kveldsarbeid i dag{nameEnd}?', 'God kveld{nameEnd}!']]];
        const refreshGreeting = () => {
            const h = new Date().getHours();
            const choices = greetings.find(x => h < x[0])[1];
            const message = choices[Math.floor(Math.random() * choices.length)];
            document.querySelectorAll('[data-greeting]').forEach(el => {
                let name = (el.dataset.name || '').trim();
                if (name && name === name.toUpperCase())
                    name = name.charAt(0) + name.slice(1).toLowerCase();
                el.textContent = message.replace('{name}', name ? name + ', ' : '').replace('{nameEnd}', name ? ', ' + name : '');
            });
        };
        refreshGreeting();
        const install = document.getElementById('installbutton'), status = document.getElementById('installstatus');
        const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        if (install && status) {
            window.addEventListener('beforeinstallprompt', e => {
                if (standalone)
                    return;
                e.preventDefault();
                promptEvent = e;
                const quick = document.getElementById('bfbh-try-install');
                if(quick) quick.textContent = 'Installer Hub & Shape';
                install.hidden = false;
                status.textContent = 'Hub & Shape kan installeres på denne enheten.';
            });
            document.getElementById('bfbh-try-install')?.addEventListener('click',event=>{
                if(promptEvent){event.preventDefault();install.click();}
            });
            install.addEventListener('click', async () => {
                if (!promptEvent)
                    return;
                try {
                    await promptEvent.prompt();
                    const result = await promptEvent.userChoice;
                    status.textContent = result.outcome === 'accepted' ? 'Installasjon valgt.' : 'Installasjon avbrutt.';
                }
                catch {
                    status.textContent = 'Bruk nettleserens installasjonsmeny.';
                }
                window.dispatchEvent(new Event('bfbh-install-later'));
                promptEvent = null;
                install.hidden = true;
                window.dispatchEvent(new Event('bfbh-install-prompt-ended'));
            });
            window.addEventListener('appinstalled', () => {
                status.textContent = 'Hub & Shape er installert.';
                install.hidden = true;
            });
            if (standalone) {
                status.textContent = 'Du bruker Hub & Shape som installert app.';
                install.hidden = true;
            }
        }
        if ('serviceWorker' in navigator && window.isSecureContext && document.body.dataset.scope) {
            const sw = navigator.serviceWorker, data = document.body.dataset;
            const check = document.getElementById('bfbh-route-check');
            let attempt=0;
            function report(text) {
                if (check) { check.hidden=false; check.textContent='App '+data.version+' · '+text; }
            }
            async function verify() {
                if (!check || document.getElementById('notifications')?.hidden) return;
                const current=++attempt;
                try {
                    const registration = await sw.getRegistration(data.scope);
                    const active = sw.controller || registration?.active;
                    if (!active) return report('Venter på varslingskode');
                    const pipe = new MessageChannel();
                    const timer=setTimeout(()=>{
                        pipe.port1.close();
                        if(current===attempt)report('Varslingskoden svarer ikke. Lukk appen og åpne den igjen.');
                    },2500);
                    pipe.port1.onmessage=event=>{
                        clearTimeout(timer);
                        pipe.port1.close();
                        if(current===attempt)report('Varslingskode '+event.data);
                    };
                    active.postMessage({type:'bfbh-build'},[pipe.port2]);
                } catch (_) { if(current===attempt)report('Kunne ikke sjekke varslingskoden'); }
            }
            sw.addEventListener('controllerchange',verify);
            sw.register(data.worker, {scope:data.scope,updateViaCache:'none'})
                .then(r=>{verify();return r.update();}).catch(()=>verify());
        }
        const address = document.querySelector('.address'), copy = document.getElementById('copy'), share = document.getElementById('share'), qr = document.getElementById('appqr'), copystatus = document.getElementById('copystatus');
        if (address && qr && window.bfbhQR) {
            try {
                window.bfbhQR(qr, address.href);
            }
            catch {
                qr.hidden = true;
            }
        }
        if (copy && address) {
            copy.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(address.href);
                    copystatus.textContent = 'Adressen er kopiert.';
                }
                catch {
                    copystatus.textContent = 'Marker og kopier adressen manuelt.';
                }
            });
        }
        if (share && address && navigator.share) {
            share.hidden = false;
            share.addEventListener('click', async () => {
                try {
                    await navigator.share({ title: 'Hub & Shape', url: address.href });
                }
                catch { }
            });
        }
        const guide = document.getElementById('deviceguide');
        if (guide) {
            const ua = navigator.userAgent;
            guide.textContent = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'Din enhet: iPhone eller iPad. Åpne menyen ved adressefeltet i Safari og følg stegene nedenfor.' : /Android/.test(ua) ? 'Din enhet: Android. Bruk nettleserens installasjonsmeny.' : /Macintosh/.test(ua) ? 'Din enhet: Mac. I Safari velger du Arkiv → Legg til i Dock, eller bruk installasjonsmenyen i Chrome.' : 'På PC: bruk Chrome eller Edge og velg Installer app i nettlesermenyen når det er tilgjengelig.';
        }
        // Module catalogue: preview only, no remote activation or payment.
        const moduleMine = document.getElementById('bfbh-modules-mine'), moduleAll = document.getElementById('bfbh-modules-all');
        if (moduleMine && moduleAll) {
            document.querySelectorAll('[data-module-tab]').forEach(b => b.addEventListener('click', () => {
                const all = b.dataset.moduleTab === 'all';
                moduleMine.hidden = all;
                moduleAll.hidden = !all;
                document.querySelectorAll('.bfbh-tabs [data-module-tab]').forEach(t => t.setAttribute('aria-pressed', String(t.dataset.moduleTab === b.dataset.moduleTab)));
            }));
            document.querySelectorAll('[data-module-panel]').forEach(b => b.addEventListener('click', () => {
                const panel = document.getElementById(b.dataset.modulePanel);
                if (!panel)
                    return;
                const open = panel.hidden;
                const card = b.closest('.bfbh-module');
                card.querySelectorAll('.bfbh-module-panel').forEach(p => p.hidden = true);
                card.querySelectorAll('[data-module-panel]').forEach(t => t.setAttribute('aria-expanded', 'false'));
                panel.hidden = !open;
                b.setAttribute('aria-expanded', String(open));
            }));
        }
        if (!new URL(location.href).searchParams.has('bfbh_view') && !new URL(location.href).searchParams.has('bfbh_push_open') && location.hash === '#settings') {
            const target = new URL(location.href);
            target.searchParams.set('bfbh_view', 'settings');
            target.hash = '';
            location.replace(target.href);
        }
        // Installation links use a fragment so the app keeps its canonical start URL.
        if (!new URL(location.href).searchParams.has('bfbh_view') && !new URL(location.href).searchParams.has('bfbh_push_open') && location.hash === '#installer') {
            const target = document.getElementById('install') || document.getElementById('public-install');
            if (target) {
                views.forEach(v => v.hidden = v !== target);
                document.querySelector("body.bfbh-app > main")?.scrollTo(0, 0);
                window.scrollTo(0, 0);
            }
        }
        if (standalone) {
            const steps = document.getElementById('bfbh-install-steps');
            if (steps)
                steps.hidden = true;
            document.querySelectorAll('[data-view="public-install"]').forEach(b => b.hidden = true);
        }
        const installScreen = document.getElementById('install') || document.getElementById('public-install');
        if (installScreen) {
            const ua = navigator.userAgent, mac = /Macintosh|Mac OS X/.test(ua) && !ios;
            installScreen.querySelectorAll('.bfbh-ios-help').forEach(el => el.hidden = !ios || standalone);
            installScreen.querySelectorAll('.bfbh-mac-help').forEach(el => el.hidden = ios || !mac || standalone);
            installScreen.querySelectorAll('.bfbh-other-help').forEach(el => el.hidden = ios || mac || standalone);
            if (ios) {
                const g = document.getElementById('deviceguide');
                if (g)
                    g.textContent = standalone ? '' : 'Følg stegene i Safari.';
            }
        }
    })();
    // Five explicit setup screens; secured existing profile forms are reused.
    (() => {
        'use strict';
        const $ = id => document.getElementById(id), body = document.body, wizard = $('bfbh-setup');
        if (!wizard)
            return;
        const uid = body.dataset.installUser, key = 'bfbh-setup-' + uid, mem = new Map();
        const get = k => {
            try {
                return localStorage.getItem(k) ?? mem.get(k);
            }
            catch {
                return mem.get(k);
            }
        }, put = (k, v) => {
            mem.set(k, v);
            try {
                localStorage.setItem(k, v);
            }
            catch { }
        }, del = k => {
            mem.delete(k);
            try {
                localStorage.removeItem(k);
            }
            catch { }
        };
        const slot = $('bfbh-setup-slot'), next = $('bfbh-setup-next'), back = $('bfbh-setup-back'), sw = $('bfbh-push-switch');
        const titles = ['Hva skal vi kalle deg?', 'Din bedrift', 'Gjør appen lett tilgjengelig', 'Hold deg oppdatert', 'Da er du klar!'];
        const icons = ['<circle cx="32" cy="21" r="10" fill="currentColor" stroke="none"/><path d="M12 53v-5a20 20 0 0 1 40 0v5z" fill="currentColor" stroke="none"/>', '<path d="M12 27v28h40V27M8 27l6-17h36l6 17zM25 55V37h14v18"/>', '<rect x="10" y="9" width="44" height="35" rx="4"/><path d="M5 50h54l-4 5H9zM25 20h6v6h-6zM34 20h6v6h-6zM25 29h6v6h-6zM34 29h6v6h-6z"/>', '<path d="M17 26a15 15 0 0 1 30 0c0 17 6 15 6 21H11c0-6 6-4 6-21zM25 54a7 7 0 0 0 14 0"/>', '<circle cx="32" cy="32" r="25" fill="currentColor" stroke="none"/><path d="m20 32 8 9 17-19" stroke="white"/>'];
        let index = 0, moved = [], finished = get(key + '-complete') === 'yes';
        const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
        const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
        if (ios && installed())
            body.classList.add('bfbh-ios-standalone');
        function restore() {
            installRefresh = () => { };
            for (const [node, placeholder] of moved) {
                node.querySelectorAll('input[name="bfbh_setup_return"]').forEach(i => i.value = '0');
                placeholder.replaceWith(node);
                if (node.id === 'installbutton')
                    node.textContent = 'Installer appen';
            }
            moved = [];
            slot.replaceChildren();
        }
        function move(node) {
            const placeholder = document.createComment('setup');
            node.before(placeholder);
            moved.push([node, placeholder]);
            slot.append(node);
            node.querySelectorAll('input[name="bfbh_setup_return"]').forEach(i => i.value = '1');
        }
        function paragraph(t) {
            const p = document.createElement('p');
            p.textContent = t;
            slot.append(p);
        }
        // Use capability detection for the native prompt; browser detection is only for help text.
        function renderInstallStep() {
            const mac = /Macintosh|Mac OS X/.test(ua) && !ios, android = /Android/.test(ua), edge = /Edg(?:A|iOS)?\//.test(ua), chrome = /Chrome\/|CriOS\//.test(ua) && !edge, firefox = /Firefox\/|FxiOS\//.test(ua), safari = /Safari\//.test(ua) && !chrome && !edge && !firefox && !/OPR\//.test(ua);
            const info = document.createElement('div');
            info.className = 'bfbh-install-simple';
            slot.append(info);
            const title = document.createElement('p');
            title.textContent = 'Åpne Hub & Shape med ett klikk.';
            info.append(title);
            const btn = $('installbutton');
            move(btn);
            btn.textContent = ios || android ? 'Installer på mobilen' : mac ? 'Installer på Mac' : 'Installer på PC';
            const help = document.createElement('p');
            help.className = 'bfbh-install-help';
            help.setAttribute('role', 'status');
            slot.append(help);
            const iosGuide = $('install')?.querySelector('.bfbh-ios-help')?.cloneNode(true);
            if (iosGuide) {
                iosGuide.hidden = true;
                slot.append(iosGuide);
            }
            if (!ios && !android) {
                const address = $('install')?.querySelector('.address');
                if (address) {
                    const details = document.createElement('details');
                    details.className = 'bfbh-wiz-mobile';
                    const summary = document.createElement('summary');
                    summary.textContent = 'Vil du også ha appen på mobilen?';
                    details.append(summary);
                    const instruction = document.createElement('p');
                    instruction.textContent = 'Åpne kameraet på mobilen og skann QR-koden.';
                    details.append(instruction);
                    const canvas = document.createElement('canvas');
                    canvas.hidden = true;
                    canvas.className = 'bfbh-qr-image';
                    canvas.setAttribute('role', 'img');
                    canvas.setAttribute('aria-label', 'QR-kode til Hub & Shape');
                    details.append(canvas);
                    const link = document.createElement('a');
                    link.href = address.href;
                    link.textContent = 'Åpne installasjonssiden';
                    details.append(link);
                    details.addEventListener('toggle', () => {
                        if (details.open && canvas.hidden && window.bfbhQR) {
                            try {
                                window.bfbhQR(canvas, address.href);
                            }
                            catch {
                                instruction.textContent = 'Åpne installasjonssiden på mobilen med adressen nedenfor.';
                                link.textContent = address.href;
                            }
                        }
                    });
                    slot.append(details);
                }
            }
            const foot = document.createElement('p');
            foot.className = 'muted';
            foot.textContent = 'Neste: fortsett uten å installere nå.';
            slot.append(foot);
            function refresh() {
                if (index !== 2 || !help.isConnected)
                    return;
                if (iosGuide)
                    iosGuide.hidden = true;
                if (installed()) {
                    btn.hidden = true;
                    title.textContent = 'Du bruker allerede Hub & Shape som app.';
                    help.textContent = 'Trykk Neste for å fortsette.';
                    foot.hidden = true;
                    return;
                }
                if (promptEvent) {
                    btn.hidden = false;
                    help.textContent = 'Trykk på knappen og bekreft. Åpne deretter appen for å fortsette.';
                    return;
                }
                btn.hidden = true;
                if (ios) {
                    help.textContent = safari ? '' : 'Åpne denne siden i Safari.';
                    if (iosGuide)
                        iosGuide.hidden = false;
                }
                else if (mac && safari) {
                    help.textContent = 'Velg Arkiv → Legg til i Dock i Safari. Trykk Legg til og åpne appen fra Dock. Hvis valget mangler, kan du bruke Chrome.';
                }
                else if (android && (chrome || edge)) {
                    help.textContent = 'Åpne nettleserens meny (⋮), velg «Installer app» eller «Legg til på startskjermen», og åpne appen.';
                }
                else if (chrome || edge) {
                    help.textContent = 'Se etter installasjonsikonet i adressefeltet, eller velg Installer app i nettleserens meny. Åpne deretter appen.';
                }
                else {
                    help.textContent = 'Bruk Chrome eller Edge for å installere appen på denne enheten. Du kan også fortsette i nettleseren.';
                }
            }
            refresh();
            installRefresh = refresh;
        }
        let installRefresh = () => { };
        window.addEventListener('beforeinstallprompt', () => installRefresh());
        window.addEventListener('bfbh-install-prompt-ended', () => installRefresh());
        window.addEventListener('appinstalled', () => {
            if (index === 2 && !wizard.hidden) {
                put(key + '-screen', '3');
                open(3);
            }
        });
        function state(show) {
            wizard.hidden = !show;
            body.classList.toggle('bfbh-setup-running', show);
            $('bfbh-setup-tip').hidden = finished || get(key + '-tip') === 'hidden';
            $('bfbh-setup-tip-text').textContent = 'Du kan fortsette oppsettet når det passer.';
            $('bfbh-setup-settings-status').textContent = finished ? 'Oppsett gjennomført.' : 'Du kan fortsette oppsettet når det passer.';
        }
        function open(i, focus = true) {
            restore();
            index = Math.max(0, Math.min(4, i));
            put(key + '-screen', String(index));
            state(true);
            $('bfbh-setup-count').textContent = 'Steg ' + (index + 1) + ' av 5';
            const progress = $('bfbh-wiz-progress');
            progress.replaceChildren();
            for (let j = 0; j < 5; j++) {
                const li = document.createElement('li');
                li.textContent = j < index ? '✓' : String(j + 1);
                li.className = j <= index ? 'is-active' : '';
                if (j === index)
                    li.setAttribute('aria-current', 'step');
                progress.append(li);
            }
            const heading = $('bfbh-setup-stage-title');
            heading.textContent = titles[index];
            $('bfbh-wiz-icon').innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + icons[index] + '</svg>';
            $('bfbh-setup-stage-status').textContent = '';
            back.hidden = index === 0;
            next.textContent = index === 4 ? 'Fullfør ✓' : 'Neste →';
            if (index === 0) {
                paragraph('Vi bruker fornavnet ditt for å gjøre arbeidsplassen litt mer personlig.');
                move($('bfbh-personal-card'));
                $('bfbh-first').required = true;
            }
            if (index === 1) {
                paragraph('Skriv inn bedriftsnavnet. Du kan fylle ut resten nå eller senere på Min side.');
                move($('bfbh-business-card'));
            }
            if (index === 2) {
                renderInstallStep();
            }
            if (index === 3) {
                move($('bfbh-push-card'));
                paragraph('Trykk Neste hvis du vil fortsette uten å endre varsler.');
            }
            if (index === 4) {
                const name = (body.dataset.firstName || '').trim();
                heading.textContent = name ? 'Da er du klar, ' + name + '!' : titles[4];
                paragraph('Arbeidsplassen din er klar til bruk.');
                paragraph('Trykk Fullfør for å åpne oversikten med moduler, varsler og innstillinger.');
            }
            if (focus) {
                heading.focus({ preventScroll: true });
                wizard.scrollIntoView({ block: 'nearest' });
            }
        }
        next.onclick = () => {
            if (index < 2) {
                const form = slot.querySelector('form');
                if (form) {
                    form.requestSubmit();
                }
                return;
            }
            if (index < 4) {
                if (index === 2)
                    { put(key + '-skip-install', 'yes'); window.dispatchEvent(new Event('bfbh-install-later')); }
                if (index === 3)
                    put(key + '-skip-push', 'yes');
                open(index === 1 && (installed() || window.bfbhSkipInstall?.()) ? 3 : index + 1);
                return;
            }
            finished = true;
            put(key + '-complete', 'yes');
            del(key + '-screen');
            restore();
            state(false);
        };
        back.onclick = () => {
            if (index > 0)
                open(index - 1);
        };
        function go(reset) {
            const url = new URL(body.dataset.scope || location.href, location.href);
            url.searchParams.set('bfbh_view', 'home');
            url.searchParams.set('bfbh_setup_open', reset ? 'restart' : 'resume');
            url.hash = '';
            location.assign(url.href);
        }
        $('bfbh-setup-resume').onclick = () => go(false);
        $('bfbh-setup-reset').onclick = () => go(true);
        $('bfbh-setup-tip-open').onclick = () => go(false);
        $('bfbh-setup-tip-dismiss').onclick = () => {
            put(key + '-tip', 'hidden');
            state(!wizard.hidden);
        };
        const view = document.querySelector('.view:not([hidden])')?.id, params = new URL(location.href).searchParams;
        if (view === 'home') {
            const request = params.get('bfbh_setup_open');
            const preview = request === 'resume' || request === 'restart' || get(key + '-preview') === 'yes';
            del(key + '-preview');
            if (preview)
                del(key + '-tip');
            const notice = params.get('bfbh_notice');
            let i = Number(get(key + '-screen'));
            if (get(key + '-screen') == null) {
                i = body.dataset.firstName ? (body.dataset.businessReady === '1' ? 2 : 1) : 0;
                if (get(key + '-skip-install') === 'yes' && i === 2)
                    i = 3;
            }
            if (request === 'restart' || (preview && finished)) {
                finished = false;
                del(key + '-complete');
                del(key + '-screen');
                i = 0;
            }
            if (request === 'restart' || request === 'resume') {
                const clean = new URL(location.href);
                clean.searchParams.delete('bfbh_setup_open');
                clean.hash = '';
                history.replaceState(null, '', clean.href);
            }
            if (params.get('bfbh_setup') === '1') {
                if (notice === 'personal_saved')
                    i = 1;
                if (notice === 'business_saved')
                    i = 2;
                if (notice !== 'profile_error' && $('bfbh-profile-notice'))
                    $('bfbh-profile-notice').hidden = true;
                const clean = new URL(location.href);
                clean.searchParams.delete('bfbh_setup');
                clean.searchParams.delete('bfbh_notice');
                history.replaceState(null, '', clean.href);
            }
            if (!finished) {
                if ((installed() || window.bfbhSkipInstall?.()) && i === 2)
                    i = 3;
                open(Number.isFinite(i) ? i : 0, false);
            }
            else
                state(false);
        }
        else
            state(false);
    })();
    ;
    document.querySelectorAll('[data-bfbh-confirm]').forEach(b => b.addEventListener('click', e => {
        if (!window.confirm(b.dataset.bfbhConfirm))
            e.preventDefault();
    }));
})();

// Show hints only while hovering, pressing or using keyboard focus.
(() => {
    'use strict';
    const selector='.bfbh-ask, .bfbh-module-help > summary';
    let current=null, touchId=null, keyboard=false;
    function display(button,visible){
        button.setAttribute('aria-expanded',String(visible));
        if(button.tagName==='SUMMARY') button.parentElement.open=visible;
        else button.nextElementSibling.hidden=!visible;
    }
    function hide(){
        if(current) display(current,false);
        current=null;
        touchId=null;
    }
    function show(button,id=null){
        if(current!==button) hide();
        current=button;
        touchId=id;
        display(button,true);
    }
    document.addEventListener('pointerover',e=>{
        const b=e.target.closest(selector);
        if(b && e.pointerType==='mouse' && touchId===null) show(b);
    });
    document.addEventListener('pointerout',e=>{
        if(current && current.contains(e.target) && !current.contains(e.relatedTarget)) hide();
    });
    document.addEventListener('pointerdown',e=>{
        keyboard=false;
        const b=e.target.closest(selector);
        if(!b){hide();return;}
        if(e.pointerType==='mouse') show(b);
        else show(b,e.pointerId);
    },true);
    document.addEventListener('pointermove',e=>{
        if(!current || touchId!==e.pointerId)return;
        const r=current.getBoundingClientRect();
        if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)hide();
    },true);
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
        document.addEventListener(name,e=>{
            if(e.pointerId===touchId || name==='pointercancel')hide();
        },true);
    }
    document.addEventListener('click',e=>{
        if(e.target.closest(selector))e.preventDefault();
    },true);
    document.addEventListener('contextmenu',e=>{
        if(e.target.closest(selector))e.preventDefault();
    });
    document.addEventListener('keydown',e=>{
        keyboard=true;
        if(e.key==='Escape')hide();
        else if(['Enter',' '].includes(e.key) && e.target.matches(selector))show(e.target);
    },true);
    document.addEventListener('focusin',e=>{
        if(keyboard && e.target.matches(selector))show(e.target);
    });
    document.addEventListener('focusout',e=>{if(e.target===current)hide();});
    window.addEventListener('blur',hide);
    window.addEventListener('pagehide',hide);
    document.addEventListener('visibilitychange',hide);
    document.addEventListener('scroll',hide,true);
})();

// The editor works on a temporary list. Leave live links and their event handlers intact.
(() => {
    'use strict';
    const panel = document.getElementById('bfbh-arrange');
    if (!panel) return;
    const boxes = document.getElementById('bfbh-boxes');
    const config = document.querySelector('.bfbh-dashboard-config');
    const start = panel.querySelector('[data-arrange-start]');
    const save = panel.querySelector('[data-arrange-save]');
    const cancel = panel.querySelector('[data-arrange-cancel]');
    const editor = panel.querySelector('[data-arrange-editor]');
    const list = panel.querySelector('.bfbh-sort-list');
    const message = panel.querySelector('[role=status]');
    let drag = null, busy = false, frame = 0;
    const rows = () => Array.from(list.children);
    const live = new Map(Array.from(boxes.children, box => [box.dataset.boxId, box]));
    panel.hidden = false;
    function refresh() {
        rows().forEach((row, i) => { row.querySelector('select').value = String(i + 1); });
    }
    function stop(abort) {
        if (!drag) return;
        cancelAnimationFrame(frame);
        const { row, initial } = drag;
        drag = null;
        row.classList.remove('bfbh-lift');
        row.style.transform = '';
        if (abort) list.replaceChildren(...initial);
        refresh();
    }
    function draw() {
        if (!drag) return;
        const { row, y, offset } = drag;
        const main = list.closest('main');
        const scroller = main && main.scrollHeight > main.clientHeight ? main : document.scrollingElement;
        const bounds = scroller.getBoundingClientRect();
        const top = Math.max(65, bounds.top) + 42;
        const bottom = Math.min(window.innerHeight - 72, bounds.bottom) - 42;
        if (y < top) scroller.scrollTop -= 7;
        else if (y > bottom) scroller.scrollTop += 7;
        row.style.transform = '';
        const height = row.offsetHeight;
        const rect = list.getBoundingClientRect();
        const target = Math.max(rect.top, Math.min(y - offset, rect.bottom - height));
        const center = target + height / 2;
        // Pick the nearest slot, including the one occupied by the moving row.
        const slots = rows();
        let distance = Infinity, index = 0;
        slots.forEach((item, i) => {
            const delta = Math.abs(center - item.getBoundingClientRect().top - item.offsetHeight / 2);
            if (delta < distance) { distance = delta; index = i; }
        });
        if (slots[index] !== row) {
            const rest = slots.filter(item => item !== row);
            list.insertBefore(row, rest[index] || null);
            refresh();
        }
        row.style.transform = 'translateY(' + (target - row.getBoundingClientRect().top) + 'px)';
        frame = requestAnimationFrame(draw);
    }
    list.addEventListener('pointerdown', event => {
        const row = event.target.closest('.bfbh-sort-row');
        if (busy || drag || !row || event.target.closest('select') || event.button !== 0 || !event.isPrimary) return;
        list.setPointerCapture(event.pointerId);
        drag = { row, id: event.pointerId, initial: rows(), y: event.clientY, offset: event.clientY - row.getBoundingClientRect().top };
        row.classList.add('bfbh-lift');
        draw();
    });
    list.addEventListener('pointermove', event => {
        if (drag && event.pointerId === drag.id) drag.y = event.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        list.addEventListener(type, event => {
            if (!drag || drag.id !== event.pointerId) return;
            if (type === 'pointerup') {
                drag.y = event.clientY;
                cancelAnimationFrame(frame);
                draw();
            }
            stop(type !== 'pointerup');
        });
    }
    list.addEventListener('change', event => {
        if (busy || drag || !event.target.matches('select')) return;
        const row = event.target.closest('.bfbh-sort-row');
        const rest = rows().filter(other => other !== row);
        list.insertBefore(row, rest[Number(event.target.value) - 1] || null);
        refresh();
        event.target.focus();
    });
    function editing(on) {
        editor.hidden = !on;
        start.hidden = boxes.hidden = config.hidden = on;
        if (!on) start.focus({ preventScroll: true });
    }
    start.addEventListener('click', () => {
        message.textContent = '';
        list.replaceChildren();
        for (const box of boxes.children) {
            const row = document.createElement('div');
            row.className = 'bfbh-sort-row';
            row.dataset.id = box.dataset.boxId;
            const label = document.createElement('strong');
            label.textContent = box.dataset.boxName;
            const select = document.createElement('select');
            select.setAttribute('aria-label', 'Plassering for ' + box.dataset.boxName);
            for (let i = 1; i <= live.size; i++) select.add(new Option(String(i), String(i)));
            row.append(label, select);
            list.append(row);
        }
        refresh();
        editing(true);
        list.querySelector('select').focus({ preventScroll: true });
    });
    cancel.addEventListener('click', () => {
        if (busy) return;
        stop(true);
        editing(false);
        message.textContent = 'Rekkefølgen er uendret.';
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !editor.hidden && !busy) cancel.click();
    });
    save.addEventListener('click', async () => {
        if (busy || drag) return;
        if(!navigator.onLine){message.textContent='Du er frakoblet. Vent med å lagre.';return;}
        const ids = rows().map(row => row.dataset.id);
        const data = new URLSearchParams({ action: 'bfbh_save_positions', nonce: panel.dataset.nonce });
        ids.forEach(id => data.append('boxes[]', id));
        busy = true;
        editor.querySelectorAll('button,select').forEach(el => { el.disabled = true; });
        message.textContent = 'Lagrer …';
        try {
            const response = await fetch(panel.dataset.endpoint, { method: 'POST', body: data, credentials: 'same-origin' });
            if (!response.ok || !(await response.json()).success) throw new Error();
            ids.forEach(id => boxes.append(live.get(id)));
            editing(false);
            message.textContent = 'Rekkefølgen er lagret.';
        } catch {
            message.textContent = 'Kunne ikke bekrefte lagringen. Prøv igjen eller last siden på nytt.';
        } finally {
            busy = false;
            editor.querySelectorAll('button,select').forEach(el => { el.disabled = false; });
        }
    });
})();
(()=>{
 const cancel=document.querySelector('[data-cancel-clear]');
 if(cancel){
  cancel.hidden=false;
  cancel.onclick=()=>{const panel=cancel.closest('details');panel.open=false;panel.querySelector('summary').focus()};
 }
})();
