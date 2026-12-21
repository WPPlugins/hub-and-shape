(() => {
    'use strict';
    const banner=document.getElementById('bfbh-version-banner');
    if(!banner)return;
    const data=document.body.dataset;
    const key='bfbh-later-'+data.installUser;
    let running=false,version='',locked=false;
    function lock(){
        if(locked)return;
        locked=true;
        document.getElementById('bfbh-reader')?.close();
        const card=document.createElement('main');
        card.className='card hs-expired';
        card.innerHTML='<h1>Logg inn på nytt</h1><p>Innloggingen er utløpt eller endret. Du må bekrefte hvem du er før du fortsetter.</p><a class="bfbh-action">Fortsett til Hub &amp; Shape</a>';
        const url=new URL(location.href);
        url.searchParams.delete('bfbh_resource');
        card.querySelector('a').href=url.href;
        document.body.replaceChildren(card);
        card.querySelector('a').focus();
    }
    function signal(value){window.dispatchEvent(new CustomEvent('bfbh-contact',{detail:value}));}
    async function check(){
        if(locked || running || document.hidden || !navigator.onLine)return;
        running=true;
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),10000);
        try{
            const url=new URL(data.versionUrl,location.href);
            url.searchParams.set('_',Date.now());
            const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:controller.signal});
            signal(true);
            if(r.status===403){
                const result=await r.json().catch(()=>null);
                if(result?.hub_locked===true)lock();
                return;
            }
            if(!r.ok)return;
            const v=await r.json();
            if(data.session && v.session && data.session!==v.session){lock();return;}
            if(typeof v.version!=='string')return;
            version=v.version+'-'+v.fingerprint;
            let dismissed=false;
            try{dismissed=sessionStorage.getItem(key)===version;}catch{}
            banner.hidden=dismissed || (v.version===data.version && v.fingerprint===data.moduleFingerprint);
        }catch{signal(false);}
        finally{clearTimeout(timer);running=false;}
    }
    document.getElementById('bfbh-later').onclick=()=>{
        try{sessionStorage.setItem(key,version);}catch{}
        banner.hidden=true;
    };
    document.getElementById('bfbh-reload').onclick=()=>{
        if(!navigator.onLine)return;
        if(window.bfbhHasDraft?.()){alert('Lagre endringene dine før du oppdaterer appen.');return;}
        const url=new URL(location.href);
        url.searchParams.set('bfbh_refresh',Date.now());
        location.replace(url.href);
    };
    for(const event of ['focus','pageshow','online'])window.addEventListener(event,check);
    document.addEventListener('visibilitychange',check);
    setInterval(check,20000);
    check();
})();
