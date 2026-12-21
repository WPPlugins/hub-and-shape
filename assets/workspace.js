(() => {
    'use strict';
    const byId=id=>document.getElementById(id);
    const dialog=byId('bfbh-leave');
    if(!dialog)return;
    const home=new URL(dialog.dataset.home), here=new URL(location.href);
    const uid=document.body.dataset.installUser;
    const key='bfbh-install-onboarding-'+uid;
    const storage=(k,v)=>{
        try {
            if(v===undefined)return localStorage.getItem(k);
            if(v===null)localStorage.removeItem(k);
            else localStorage.setItem(k,v);
        } catch {return null;}
    };
    const day=86400000, card=byId('bfbh-onboard-install');
    const standalone=matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
    let installed=standalone || Number(storage(key+'-installed'))>Date.now();
    const device=byId('bfbh-device');
    function known(){
        installed=true;
        card.hidden=true;
        storage(key+'-installed',Date.now()+90*day);
        if(device)device.textContent=standalone?'Du bruker appen':'Hub & Shape er lagt til på enheten';
    }
    function later(){
        card.hidden=true;
        storage(key+'-later',Date.now()+14*day);
    }
    window.bfbhSkipInstall=()=>installed || storage(key)==='never' || Number(storage(key+'-later'))>Date.now();
    window.addEventListener('appinstalled',known);
    window.addEventListener('bfbh-install-later',later);
    byId('bfbh-install-later').onclick=later;
    byId('bfbh-install-never').onclick=()=>{storage(key,'never');card.hidden=true;};
    byId('bfbh-try-install').addEventListener('click',later);
    if(standalone)known();
    if(device && installed && !standalone)device.textContent='Se installasjonsveiledning';
    window.addEventListener('beforeinstallprompt',()=>{
        if(!standalone){installed=false;storage(key+'-installed',null);}
    });
    async function offer(){
        if(!standalone && navigator.getInstalledRelatedApps){
            try{
                const apps=await Promise.race([navigator.getInstalledRelatedApps(),new Promise(resolve=>setTimeout(()=>resolve([]),1200))]);
                if(apps.some(app=>app.platform==='webapp' && (app.id===home.href || app.url===document.querySelector('link[rel=manifest]')?.href)))known();
            }catch{}
        }
        if(here.searchParams.get('bfbh_from')!=='wp'||byId('home').hidden||window.bfbhSkipInstall())return;
        if(storage('bfbh-setup-'+uid+'-complete')!=='yes')return;
        card.hidden=false;
        storage(key+'-later',Date.now()+14*day);
    }
    offer();

    // Keep only a registered module ID and a short tab slug. Never persist form data or arbitrary URLs.
    const last='bfbh-resume-'+home.pathname+'-'+uid;
    const modules=JSON.parse(dialog.dataset.modules);
    const id=here.searchParams.get('bfbh_module'), tab=here.searchParams.get('bfbh_tab')||'overview';
    const allowed=s=>typeof s==='string' && /^[a-z0-9_-]{1,70}$/.test(s);
    const valid=id=>allowed(id)&&Object.prototype.hasOwnProperty.call(modules,id);
    if(!byId('module').hidden && valid(id) && allowed(tab))storage(last,JSON.stringify({id,tab,time:Date.now()}));
    if(!byId('home').hidden){
        try{
            const entry=JSON.parse(storage(last));
            if(entry && valid(entry.id) && allowed(entry.tab) && Date.now()-entry.time<day){
                const resume=byId('bfbh-resume'), link=resume.querySelector('a'), to=new URL(home);
                to.searchParams.set('bfbh_view','module');
                to.searchParams.set('bfbh_module',entry.id);
                to.searchParams.set('bfbh_tab',entry.tab);
                link.href=to.href;
                link.textContent='Åpne '+modules[entry.id];
                resume.querySelector('button').onclick=()=>{storage(last,null);resume.hidden=true;};
                resume.hidden=false;
            }else storage(last,null);
        }catch{storage(last,null);}
    }

    const banner=byId('bfbh-offline');
    let connected=navigator.onLine;
    function network(value){
        connected=value;
        banner.hidden=value;
        if(byId('bfbh-network'))byId('bfbh-network').textContent=value?'Kontakt med nettsiden':'Mangler kontakt med nettsiden';
    }
    network(connected);
    window.addEventListener('offline',()=>network(false));
    window.addEventListener('online',()=>network(true));
    window.addEventListener('bfbh-contact',event=>network(event.detail));
    const edits=new Set();
    function changed(field){
        if(field.type==='checkbox'||field.type==='radio')return field.checked!==field.defaultChecked;
        if(field.tagName==='SELECT'){
            const options=[...field.options];
            const fallback=!field.multiple&&!options.some(o=>o.defaultSelected);
            return options.some((o,i)=>o.selected!==(o.defaultSelected||(i===0&&fallback)));
        }
        return field.value!==field.defaultValue;
    }
    function track(event){
        const field=event.target;
        if(!field.form || field.form.method!=='post' || !field.matches('input:not([type=hidden]):not([type=search]),select,textarea'))return;
        if(changed(field))edits.add(field);else edits.delete(field);
    }
    for(const type of ['input','change'])document.addEventListener(type,track,true);
    document.addEventListener('reset',e=>{for(const field of edits)if(field.form===e.target)edits.delete(field);});
    function forms(){
        return [...new Set([...edits].filter(f=>f.isConnected && f.form).map(f=>f.form))];
    }
    function moved(){
        const editor=document.querySelector('[data-arrange-editor]');
        if(!editor || editor.hidden)return false;
        const boxes=[...byId('bfbh-boxes').children];
        return [...editor.querySelectorAll('.bfbh-sort-row')].some((el,i)=>boxes[i]?.dataset.boxId!==el.dataset.id);
    }
    let leaving=false, pending;
    const dirty=()=>forms().length>0||moved();
    window.bfbhHasDraft=dirty;
    function leave(fn){
        leaving=true;
        setTimeout(()=>{leaving=false;},1500);
        fn();
    }
    window.addEventListener('pageshow',()=>{leaving=false;network(navigator.onLine);});
    window.addEventListener('beforeunload',event=>{
        if(!leaving && dirty()){event.preventDefault();event.returnValue='';}
    });
    function ask(fn){
        if(!dialog.showModal){if(confirm('Gå videre uten å lagre?'))leave(fn);return;}
        pending=fn;
        const f=forms()[0];
        const safe=['save_personal','save_business','dashboard_save','version_prefs'].includes(f?.elements.namedItem('bfbh_action')?.value);
        byId('bfbh-save-first').hidden=!connected || forms().length>1 || (f?(!safe||moved()):!moved());
        dialog.showModal();
    }
    byId('bfbh-stay').onclick=()=>dialog.close();
    byId('bfbh-discard').onclick=()=>{dialog.close();leave(pending);};
    byId('bfbh-save-first').onclick=()=>{
        dialog.close();
        const f=forms()[0];
        if(f){const d=f.closest('details');if(d)d.open=true;f.requestSubmit();}
        else if(moved())document.querySelector('[data-arrange-save]').click();
    };
    document.addEventListener('click',event=>{
        const a=event.target.closest('a[href]');
        if(!a || a.target==='_blank'||a.hasAttribute('download')||event.ctrlKey||event.metaKey||event.shiftKey||event.button!==0)return;
        const dest=new URL(a.href,location.href);
        if(!['http:','https:'].includes(dest.protocol)||a.getAttribute('href').startsWith('#'))return;
        if(!connected && dest.origin===location.origin){event.preventDefault();event.stopImmediatePropagation();network(false);return;}
        if(dirty()){
            event.preventDefault();
            event.stopImmediatePropagation();
            ask(()=>location.assign(dest.href));
        }
    },true);
    document.addEventListener('submit',e=>{
        if(e.defaultPrevented)return;
        const f=e.target;
        if(!connected){e.preventDefault();network(false);return;}
        if(!leaving && (moved()||forms().some(form=>form!==f))){
            e.preventDefault();
            ask(()=>f.requestSubmit(e.submitter||undefined));
            return;
        }
        if(f.classList.contains('logout'))storage(last,null);
        leave(()=>{});
    });
})();
