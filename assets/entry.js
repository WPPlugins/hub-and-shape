(()=>{
 'use strict';
 const root=document.querySelector('.hs-sign[data-marker]');
 if(!root)return;
 const box=root.querySelector('#hs-remember');
 if(box){
  try{
   sessionStorage.removeItem('hsNextKeep');
   box.parentElement.hidden=false;
   root.querySelectorAll('[data-choice]').forEach(link=>link.addEventListener('click',()=>{
    try{
     const target=new URL(link.href);
     if(target.origin===location.origin&&target.searchParams.has('redirect_to')){
      sessionStorage.setItem('hsNextKeep',JSON.stringify({yes:box.checked,time:Date.now(),back:target.searchParams.get('redirect_to')}));
     }
    }catch{}
   }));
  }catch{}
 }
 let busy=false,last=0;
 async function check(){
  if(busy||document.hidden||!navigator.onLine||Date.now()-last<1800)return;
  busy=true;last=Date.now();
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
  try{
   const u=new URL(root.dataset.probe);
   if(u.origin!==location.origin)return;
   u.searchParams.set('_',String(last));
   const r=await fetch(u,{cache:'no-store',credentials:'same-origin',signal:ctrl.signal});
   if(!r.ok)return;
   const {marker}=await r.json();
   if(/^[a-f0-9]{64}$/.test(marker)&&marker!==root.dataset.marker){
    const url=new URL(location.href);
    if(Date.now()-Number(url.searchParams.get('hs_reload')||0)<10000)return;
    url.searchParams.set('hs_reload',String(Date.now()));
    location.replace(url.href);
   }
  }catch{}finally{clearTimeout(timer);busy=false}
 }
 for(const event of ['focus','online','pageshow'])window.addEventListener(event,check);
 document.addEventListener('visibilitychange',check);
 setInterval(check,60000);
})();
