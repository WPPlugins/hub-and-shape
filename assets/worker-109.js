const noticeCache = 'bfbh-push-route-v1';
const noticeKey = new URL(bfbhHome);
noticeKey.searchParams.set('bfbh_route_marker', '1');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const validRef = ref => typeof ref === 'string' && /^[a-z0-9_-]{1,90}$/.test(ref);
const home = new URL(bfbhHome);
const isApp = u => u.origin === home.origin && u.pathname === home.pathname &&
    (!home.searchParams.has('bfbh_app') || u.searchParams.get('bfbh_app') === '1');
self.addEventListener('message', event => {
    if (event.data?.type === 'bfbh-build' && event.ports?.[0])
        event.ports[0].postMessage(bfbhBuild);
});
function destination(stamp, ref, link) {
    if (ref && typeof link === 'string' && link) {
        try {
            const direct = new URL(link);
            if (isApp(direct) && !direct.username && !direct.password &&
                direct.searchParams.get('bfbh_notice_ref') === ref &&
                !['bfbh_view','bfbh_resource','bfbh_open','bfbh_action'].some(k=>direct.searchParams.has(k))) {
                direct.searchParams.set('bfbh_push_open',stamp);
                return direct;
            }
        } catch (_) {}
    }
    const url = new URL(home);
    if (ref) url.searchParams.set('bfbh_notice_ref', ref);
    else url.searchParams.set('bfbh_view','notifications');
    url.searchParams.set('bfbh_push_open', stamp);
    return url;
}
const selected = u => u.searchParams.get('bfbh_open') || u.searchParams.get('bfbh_notice_ref') || '';
let latest = '';
async function pending() {
    if (latest) return latest;
    try {
        const hit = await (await caches.open(noticeCache)).match(noticeKey.href);
        return hit ? await hit.text() : '';
    } catch (_) { return ''; }
}
async function clearIntent(value) {
    if (latest === value) latest = '';
    try {
        const cache = await caches.open(noticeCache);
        const hit = await cache.match(noticeKey.href);
        if (hit && await hit.text() === value) await cache.delete(noticeKey.href);
    } catch (_) {}
}
async function navigateApp(request, url) {
    const value = await pending();
    const [stamp, ref] = value.split('|');
    const age = Date.now() - Number(stamp);
    // Some installed clients open start_url instead of the requested deep link.
    if (value && /^\d+$/.test(stamp) && age >= 0 && age < 30000 && validRef(ref)
        && (url.search === home.search || (url.searchParams.get('bfbh_view') === 'notifications'
            && !selected(url) && url.searchParams.get('bfbh_push_open') === stamp))) {
        return Response.redirect(destination(stamp,ref).href,302);
    }
    const response = await fetch(request,{cache:'no-store'});
    if (value && (age > 60000 || (response.status < 500 &&
        url.searchParams.get('bfbh_push_open') === stamp &&
        selected(url) === (ref || ''))))
        await clearIntent(value);
    return response;
}
self.addEventListener('fetch', e => {
    const u = new URL(e.request.url);
    if (e.request.method !== 'GET' || !isApp(u)) return;
    const page = e.request.mode === 'navigate' && !u.searchParams.has('bfbh_resource');
    if (page || u.searchParams.get('bfbh_resource') === 'version')
        e.respondWith((page ? navigateApp(e.request,u) : fetch(e.request,{cache:'no-store'})).catch(error => {
            if(e.request.mode !== 'navigate')throw error;
            // A static fallback only. Never cache account pages or submitted data.
            return new Response(`<!doctype html><html lang="nb"><meta charset="utf-8">
            <meta name="viewport" content="width=device-width,initial-scale=1"><title>Hub &amp; Shape</title>
            <style>body{font:17px/1.5 system-ui;background:#f4f3ef;color:#243c31;margin:10vh auto;max-width:28em;padding:24px}a{background:#304a40;color:white;padding:13px 20px;border-radius:12px;display:inline-block;text-decoration:none}</style>
            <strong>Hub &amp; Shape</strong><h1>Vi får ikke kontakt med nettsiden</h1>
            <p>Sjekk nettforbindelsen og prøv igjen.</p><a href="">Prøv igjen</a></html>`,
            {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
        }));
});
self.addEventListener('push', e => {
    let n;
    try { n = e.data?.json(); } catch (_) {}
    if (n?.web_push === 8030 && n.notification) n = {...n.notification,ref:n.notification.data?.ref || n.ref};
    const ref = validRef(n?.ref) ? n.ref : '';
    const link = ref && !['test','bfbh-versions'].includes(ref)
        ? destination(String(Date.now()),ref,n?.navigate || n?.data?.link).href : '';
    e.waitUntil(self.registration.showNotification(ref ? n.title : 'Hub & Shape', {
        body: ref ? n.body : 'Du har et nytt varsel fra Hub & Shape. Åpne appen for å se mer.',
        ...(link ? {navigate:link} : {}),
        icon: bfbhIcon, tag: ref || 'bfbh-server-notice', data: {ref,link}
    }));
});
self.addEventListener('notificationclick', e => {
    // Read the exact selection before closing. Some clients only retain the tag.
    const tag = e.notification.tag;
    let raw, link;
    try { raw = e.notification.data?.ref; link = e.notification.data?.link; } catch (_) {}
    try {
        link = link || e.notification.navigate;
        const u = new URL(link);
        if (!validRef(raw) && isApp(u)) raw = selected(u);
    } catch (_) {}
    if (!validRef(raw)) raw = tag;
    const ref = validRef(raw) && !['test','bfbh-versions','bfbh-server-notice'].includes(raw) ? raw : '';
    e.notification.close();
    e.waitUntil((async () => {
        const stamp = String(Date.now()), target = destination(stamp,ref,link);
        const value = ref ? stamp+'|'+ref : stamp;
        latest = value;
        const save = (async()=>{
            try {
                const cache = await caches.open(noticeCache);
                if (latest === value) await cache.put(noticeKey.href,new Response(value));
            } catch (_) {}
        })();
        const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true}).catch(()=>[]);
        const existing = windows.filter(c => isApp(new URL(c.url)))
            .sort((a,b)=>Number(b.focused)-Number(a.focused))[0];
        const message = {type:'bfbh-open-notifications',stamp,ref};
        async function resume(client) {
            if (!client) return false;
            try { await client.focus(); } catch (_) {}
            const here = new URL(client.url);
            if (!isApp(here)) return false;
            // A server redirect has already taken this client into a module.
            if (client !== existing && here.search !== home.search && !selected(here) &&
                !here.searchParams.has('bfbh_push_open') && !here.searchParams.has('bfbh_view')) return true;
            if (here.searchParams.get('bfbh_push_open') === stamp &&
                selected(here) === ref) return true;
            try { client.postMessage(message); return true; } catch (_) { return false; }
        }
        try {
            if (existing) {
                let page;
                try { page = await existing.navigate(target.href); } catch (_) {}
                if (await resume(page || existing)) return;
            }
            const opened = await self.clients.openWindow(target.href);
            await resume(opened);
        } catch (_) {
            // A visible page can still recover the short-lived reference.
        } finally { await save; }
    })());
});
