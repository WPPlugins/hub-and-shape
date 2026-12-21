(()=>{
 const box=document.getElementById('hs-device'),check=document.getElementById('rememberme');
 if(!box||!check)return;
 const row=check.closest('.forgetmenot');
 if(!row)return;
 row.after(box);
 for(const [id,text] of [['user_login','E-post eller brukernavn'],['user_pass','Passord']]){
  const l=document.querySelector('label[for="'+id+'"]');
  if(l&&l.childNodes.length===1)l.textContent=text;
 }
 const submit=document.querySelector('#loginform #wp-submit');
 if(submit&&submit.type==='submit')submit.value='Fortsett';
 const intro=document.createElement('div');
 intro.className='hs-login-title';intro.textContent='Logg inn med WordPress';
 row.closest('form')?.prepend(intro);
 const label=row.querySelector('label');
 if(label)label.textContent='Husk meg på denne enheten';
 try{
  const next=JSON.parse(sessionStorage.getItem('hsNextKeep')||'null');
  sessionStorage.removeItem('hsNextKeep');
  if(next&&next.back===new URL(location.href).searchParams.get('redirect_to')&&Date.now()-next.time>=0&&Date.now()-next.time<120000){
   check.checked=next.yes===true;
   if(check.checked)document.getElementById('hs-days').value='7';
  }
 }catch{}
 const show=()=>{box.hidden=!check.checked;check.setAttribute('aria-expanded',String(check.checked))};
 check.setAttribute('aria-controls',box.id);
 check.addEventListener('change',show);window.addEventListener('pageshow',show);show();
})();
(()=>{
 const form=document.querySelector('#loginform');
 const input=form?.querySelector('#authcode');
 if(!input||form.querySelector('[name=provider]')?.value!=='Two_Factor_Totp')return;
 form.autocomplete='on';
 input.autocomplete='one-time-code';
 input.inputMode='numeric';
 input.enterKeyHint='go';
 input.placeholder='000 000';
 input.required=true;
 input.pattern='(?:[0-9] *){6}';
 input.title='Skriv inn seks sifre';
 const heading=document.createElement('div');
 heading.className='hs-login-title';heading.textContent='Bekreft innloggingen';
 form.prepend(heading);
 form.classList.add('hs-totp');
 const prompt=form.querySelector('.two-factor-prompt');
 const label=form.querySelector('label[for=authcode]');
 const button=form.querySelector('input[type=submit]');
 if(label)label.textContent='Sekssifret kode';
 if(button)button.value='Bekreft kode';
 const error=document.querySelector('#login_error strong');
 if(error&&/^(ERROR: )?Invalid verification code\.?$/i.test(error.textContent.trim()))error.textContent='Koden ble ikke godkjent. Vent til koden skifter og prøv igjen.';
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(prompt)prompt.textContent=apple?'Trykk på feltet og velg koden over tastaturet hvis den vises.':'Velg koden som foreslås, eller hent den i kodeappen.';
 const help=document.createElement('div');
 help.id='hs-code-help';
 const hint=document.createElement('p');
 hint.textContent=apple?'I Passord søker du etter '+location.hostname+' og velger WordPress-kontoen din.':'Bruk kontoen for '+location.hostname+' i kodeappen.';
 help.append(hint);
 if(apple){
  const link=document.createElement('a');
  link.href='https://apps.apple.com/app/id6473799789';
  link.target='_blank';link.rel='noopener noreferrer';
  link.textContent='Passord i App Store ↗';
  const note=document.createElement('small');note.textContent='Trykk «Åpne» der for å gå til appen.';
  const more=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Finner du ikke Passord?';
  more.append(summary,link,note);help.append(more);
 }
 input.closest('p')?.after(help);
 input.setAttribute('aria-describedby',help.id);
 if(error)error.parentElement.setAttribute('role','alert');
 form.addEventListener('submit',()=>{if(button)button.value='Bekrefter …'});
 window.addEventListener('pageshow',e=>{
  if(e.persisted){input.value='';if(button){button.disabled=false;button.value='Bekreft kode'}}
 });
})();
