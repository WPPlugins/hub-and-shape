(()=>{
 'use strict';
 function done(d){
  d.innerHTML='<header>Hub &amp; Shape</header><section><h1 id="hs-title">Kodeappen er klar</h1><p>Neste gang finner du koden i Passord under WordPress for <strong></strong>.</p><a class="primary">Fortsett til Hub &amp; Shape</a><div class="rescue"></div></section>';
  d.querySelector('strong').textContent=hsPair.host;
  d.querySelector('a').href=hsPair.back;
  const r=d.querySelector('.rescue'),api=window.twoFactorBackupCodes;
  if(hsPair.offer!=='yes'||!api||!window.wp?.apiRequest)return;
  r.innerHTML='<p>Hvis du mister telefonen, kan du bruke en reservekode. Nye koder erstatter alle tidligere koder.</p><button type="button">Lag og aktiver reservekoder</button>';
  const button=r.querySelector('button');
  button.onclick=async()=>{
   d.querySelector('a').hidden=true;button.disabled=true;button.textContent='Lager koder …';
   try{
    const response=await wp.apiRequest({method:'POST',path:api.restPath,data:{user_id:Number(api.userId),enable_provider:true}});
    if(!Array.isArray(response.codes)||!response.codes.length)throw Error();
    d.querySelector('a').hidden=true;
    r.innerHTML='<h2>Reservekoder</h2><p>Oppbevar kodene trygt utenfor telefonen. De vises bare nå og kan brukes én gang hver. Ikke del skjermbilder.</p><pre></pre><button type="button">Jeg har lagret kodene</button>';
    r.querySelector('pre').textContent=response.codes.join('\n');
    r.querySelector('button').onclick=()=>{r.replaceChildren();d.querySelector('a').hidden=false};
    d.oncancel=e=>e.preventDefault();
    d.scrollTop=0;
   }catch{d.querySelector('a').hidden=false;r.textContent='Kunne ikke bekrefte reservekodene. Kontroller dem i WordPress-profilen før du logger ut.'}
  };
 }
 function start(){
  const box=document.querySelector('#two-factor-totp-options');
  if(window.HTMLDialogElement&&hsPair.configured==='yes'){
   const d=document.createElement('dialog');d.id='hs-pair';d.setAttribute('aria-labelledby','hs-title');
   document.body.append(d);done(d);d.showModal();return;
  }
  if(!box||!window.HTMLDialogElement||!window.twoFactorTotpAdmin||!window.wp?.apiRequest)return;
  const qr=box.querySelector('#two-factor-qr-code'),link=qr?.querySelector('a'),code=box.querySelector('#two-factor-totp-authcode'),submit=box.querySelector('.totp-submit'),enabled=document.querySelector('#enabled-Two_Factor_Totp');
  if(!link||!link.href.startsWith('otpauth://totp/')||!code||!submit||submit.matches(':disabled')||!enabled||enabled.matches(':disabled')||enabled.checked)return;
  const d=document.createElement('dialog');
  d.id='hs-pair';d.setAttribute('aria-labelledby','hs-title');
  d.innerHTML=`<header>Hub &amp; Shape</header><section>
  <h1 id="hs-title">Koble til kodeappen</h1>
  <p>På iPhone velger du «Passord». Søk etter <strong></strong> og velg WordPress-kontoen din. Gå tilbake hit med koden.</p>
  <button type="button" class="open">Åpne kodeapp</button>
  <details><summary>Vis QR-kode og hjelp</summary><p>På iPhone kan du holde inne QR-koden og velge å legge til en kode i Passord hvis valget vises. Hold koden privat.</p></details>
  <label for="hs-pin">Seks sifre fra kodeappen</label>
  <input id="hs-pin" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000 000">
  <button type="button" class="verify">Bekreft kode</button>
  <p role="alert"></p></section><button type="button" class="exit">Tilbake til profilen</button>`;
  d.querySelector("strong").textContent=hsPair.host;
  document.body.append(d);
  const q=s=>d.querySelector(s),pin=q('input'),btn=q('.verify'),status=q('[role=alert]');
  const placeholder=document.createComment('qr');
  qr.before(placeholder);q('details').append(qr);
  q('.open').onclick=()=>link.click();
  q('.exit').onclick=()=>d.close();
  let timer;
  function clear(){clearTimeout(timer);btn.disabled=false;pin.value='';code.value=''}
  function verify(){
   const v=pin.value.replace(/ /g,'');
   if(btn.disabled)return;
   if(!/^\d{6}$/.test(v)){status.textContent='Skriv inn seks sifre.';return}
   code.value=v;pin.value='';btn.disabled=true;status.textContent='Kontrollerer …';
   timer=setTimeout(()=>{clear();status.textContent='Sjekk tilkoblingen og last siden på nytt.'},30000);
   submit.click();
  }
  btn.onclick=verify;
  pin.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();verify()}};
  const obs=new MutationObserver(()=>{
   if(!box.contains(code)&&enabled.checked){
    clear();obs.disconnect();qr.remove();
    done(d);
   }else if(box.querySelector('#totp-setup-error')){
    clear();status.textContent='Kunne ikke bekrefte. Prøv neste kode eller se feilmeldingen i profilen.';
   }
  });
  obs.observe(box,{childList:true,subtree:true,characterData:true});
  d.onclose=()=>{obs.disconnect();clear();if(placeholder.isConnected)placeholder.replaceWith(qr);d.remove()};
  d.showModal();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
