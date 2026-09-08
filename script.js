document.addEventListener('DOMContentLoaded', () => {
  const loader=document.getElementById('loader'), bar=document.getElementById('loaderProgress'), pct=document.getElementById('loaderPct');
  let p=0; document.body.style.overflow='hidden';
  const iv=setInterval(()=>{p+=Math.random()*22; if(p>=100){p=100;clearInterval(iv);setTimeout(()=>{loader.classList.add('hidden');document.body.style.overflow='';},400)} bar.style.width=p+'%'; pct.textContent=Math.floor(p)+'%';},110);
  const hb=document.getElementById('hamburger'),mm=document.getElementById('mobileMenu'),mmc=document.getElementById('mobileMenuClose'),mo=document.getElementById('menuOverlay');
  const open=()=>{hb.classList.add('active');mm.classList.add('open');mo.classList.add('open');document.body.style.overflow='hidden'};
  const close=()=>{hb.classList.remove('active');mm.classList.remove('open');mo.classList.remove('open');document.body.style.overflow='';};
  hb.addEventListener('click',()=>mm.classList.contains('open')?close():open()); mmc.addEventListener('click',close); mo.addEventListener('click',close);
  document.querySelectorAll('.mobile-link').forEach(a=>a.addEventListener('click',close));
  const tut=document.getElementById('tutorialOverlay'), tc=document.getElementById('tutorialClose'), ts=document.getElementById('tutorialStart'), chk=document.getElementById('dontShowAgain');
  const helpBtn=document.getElementById('helpBtn'), heroHelp=document.getElementById('heroHelpBtn'), mobHelp=document.getElementById('mobileHelpBtn');
  const showTut=()=>tut.classList.add('show'), hideTut=()=>{if(chk.checked)localStorage.setItem('amprem_tutorial','hidden'); tut.classList.remove('show')};
  if(localStorage.getItem('amprem_tutorial')!=='hidden') setTimeout(showTut,900);
  [tc,ts].forEach(b=>b.addEventListener('click',hideTut)); tut.addEventListener('click',e=>{if(e.target===tut) hideTut()});
  [helpBtn,heroHelp,mobHelp].forEach(b=>b&&b.addEventListener('click',()=>{tut.classList.add('show');close()}));
  const btt=document.getElementById('backToTop'); window.addEventListener('scroll',()=>btt.classList.toggle('show',scrollY>400)); btt.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
  const clock=document.getElementById('clock'); setInterval(()=>{const d=new Date(); clock.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')},1000);
  const API_BASE='https://charge-omissions-bits-prerequisite.trycloudflare.com';
  const dashStart=document.getElementById('dashStart'), dashStage=document.getElementById('dashStage'), dashStartBtn=document.getElementById('dashStartBtn');
  if(dashStartBtn){ dashStartBtn.addEventListener('click',()=>{dashStart.style.display='none'; dashStage.style.display='block'; dashStage.scrollIntoView({behavior:'smooth'})}); }
  // Stage logic - hanya jika di dashboard
  const emailInput=document.getElementById('emailInput'), magicInput=document.getElementById('magicLinkInput');
  const sendBtn=document.getElementById('sendBtn'), verifyBtn=document.getElementById('verifyBtn'), resetBtn=document.getElementById('resetBtn');
  const infoBox=document.getElementById('infoBox'), resultBox=document.getElementById('resultBox');
  const savedEmailEl=document.getElementById('savedEmail'), changeEmailBtn=document.getElementById('changeEmailBtn');
  const stepEmail=document.getElementById('stepEmail'), stepLink=document.getElementById('stepLink'), stageLabel=document.getElementById('stageLabel'), sentEmail=document.getElementById('sentEmail'), backToEmail=document.getElementById('backToEmail');
  if(!emailInput || !sendBtn){
    document.getElementById('year').textContent=new Date().getFullYear();
    return;
  }
  // SevaNode style: email tersimpan di dashboard
  let currentEmail=localStorage.getItem('amprem_email')||'';
  function refreshSavedEmail(){
    if(savedEmailEl){
      if(currentEmail){ savedEmailEl.textContent=currentEmail; emailInput.value=currentEmail; }
      else { savedEmailEl.textContent='Belum di-set — klik Ganti'; emailInput.value=''; }
    } else if(emailInput){ emailInput.value=currentEmail; }
  }
  refreshSavedEmail();
  if(changeEmailBtn){
    changeEmailBtn.addEventListener('click',()=>{
      const ne=prompt('Masukkan Gmail baru:', currentEmail||'');
      if(ne===null) return;
      if(!ne.includes('@')){ alert('Email tidak valid!'); return; }
      currentEmail=ne.trim();
      localStorage.setItem('amprem_email', currentEmail);
      refreshSavedEmail();
      toast('Email disimpan: '+currentEmail,'success');
    });
  }
  const continueBtn=document.getElementById('continueBtn');
  const save=b=>{ if(b) b.dataset.orig=b.innerHTML; }; [sendBtn,verifyBtn].forEach(b=>b&&save(b));
  const load=(btn,txt,loading)=>{ if(!btn) return; if(loading){btn.disabled=true;btn.innerHTML='<span class="loading-spinner"></span> '+txt}else{btn.disabled=false;btn.innerHTML=btn.dataset.orig}};
  let toastEl=null; function toast(msg,type){ if(toastEl) toastEl.remove(); toastEl=document.createElement('div'); toastEl.className='gmail-toast '+type; toastEl.textContent=msg; document.body.appendChild(toastEl); setTimeout(()=>toastEl.classList.add('show'),10); if(type==='success') setTimeout(()=>{toastEl.classList.remove('show'); setTimeout(()=>toastEl.remove(),400)},3500); }
  function showEmail(){ stepEmail.style.display='block'; stepLink.style.display='none'; stageLabel.textContent='STAGE 01 — GMAIL'; infoBox.style.display='flex'; if(continueBtn) continueBtn.style.display='none'; }
  function showLink(){ stepEmail.style.display='none'; stepLink.style.display='block'; stageLabel.textContent='STAGE 01 — PASTE LINK'; if(sentEmail) sentEmail.textContent=currentEmail; if(magicInput){ magicInput.focus(); magicInput.scrollIntoView({behavior:'smooth',block:'center'}); } }
  if(backToEmail) backToEmail.addEventListener('click',showEmail);
  if(continueBtn) continueBtn.addEventListener('click',showLink);
  if(sendBtn) sendBtn.addEventListener('click',async()=>{
    const email=emailInput.value.trim();
    if(!email||!email.includes('@')){ infoBox.className='msg error'; infoBox.style.display='flex'; infoBox.textContent='❌ Email tidak valid!'; return; }
    currentEmail=email; localStorage.setItem('amprem_email', currentEmail); if(savedEmailEl) savedEmailEl.textContent=currentEmail;
    resultBox.className='msg hidden'; resultBox.textContent='';
    load(sendBtn,'Mengirim...',true); infoBox.className='msg'; infoBox.style.display='flex'; infoBox.textContent='⏳ Mengirim Gmail ke '+email+'...';
    if(continueBtn) continueBtn.style.display='none';
    try{
      const r=await fetch(API_BASE+'/api/send-link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
      const d=await r.json();
      if(d.success){
        toast('✉️ Gmail terkirim ke '+email,'success');
        showLink();
      }
      else{infoBox.className='msg error';infoBox.textContent='❌ '+(d.error||'Gagal kirim Gmail')}
    }catch(e){infoBox.className='msg error';infoBox.textContent='❌ Error: '+e.message}
    load(sendBtn,'Kirim',false);
  });
  verifyBtn.addEventListener('click',async()=>{
    const link=magicInput.value.trim();
    if(!link||!link.startsWith('http')){ resultBox.className='msg show error'; resultBox.style.display='flex'; resultBox.textContent='❌ Masukkan magic link valid.'; return;}
    infoBox.style.display='none'; load(verifyBtn,'Memverifikasi...',true);
    try{
      const r=await fetch(API_BASE+'/api/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:currentEmail,magicLink:link})});
      const d=await r.json();
      if(d.success){ resultBox.className='msg show success'; resultBox.style.display='flex'; resultBox.innerHTML='<b>🎉 PREMIUM AKTIF!</b> ✉️ '+currentEmail+' ⏰ '+(d.expiryDate||'1 Tahun')+' <b>— GG!</b>'; toast('🎉 Premium Aktif!','success');}
      else{ resultBox.className='msg show error'; resultBox.style.display='flex'; resultBox.textContent='❌ '+(d.error||'Magic link tidak valid.');}
    }catch(e){ resultBox.className='msg show error'; resultBox.style.display='flex'; resultBox.textContent='❌ '+e.message}
    load(verifyBtn,'Verify',false);
  });
  if(resetBtn) resetBtn.addEventListener('click',()=>{ currentEmail=''; emailInput.value=''; magicInput.value=''; resultBox.className='msg hidden'; resultBox.textContent=''; showEmail(); infoBox.className='msg'; infoBox.textContent='Menunggu Gmail...'; });
  const yearEl=document.getElementById('year'); if(yearEl) yearEl.textContent=new Date().getFullYear();
});
