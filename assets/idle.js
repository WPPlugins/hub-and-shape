(()=>{
 const {home,endpoint,nonce,seconds}=window.bfbhIdle;
 let last=Date.now(),busy=false,closed=false;
 function lock(){
  if(closed)return;
  closed=true;
  document.documentElement.style.visibility='hidden';
  location.replace(home);
 }
 function check(){
  if(Date.now()-last>=Number(seconds)*1000)lock();
 }
 async function activity(ev){
  check();
  if(closed||busy||!ev.isTrusted||document.hidden||Date.now()-last<30000)return;
  busy=true;
  const at=Date.now();
  try{
   const r=await fetch(endpoint,{method:'POST',body:new URLSearchParams({action:'bfbh_touch',nonce}),cache:'no-store'});
   if(r.status===403||r.status===401)return lock();
   if(r.ok&&(await r.json()).success)last=at;
  }catch{}finally{busy=false}
 }
 for(const name of ['pointerdown','keydown','input','wheel','touchmove'])window.addEventListener(name,activity,{passive:true});
 window.addEventListener('pageshow',check);document.addEventListener('visibilitychange',check);
 setInterval(check,3000);
})();
