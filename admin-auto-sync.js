/* ZY STREAM: Firebase-only dummy API + optional metadata monitor. */
(() => {
  'use strict';
  const ID = '8004ee0432e7da795a01603ec0f02a8c';
  const API = 'https://api.fanverse.space/service/v2/events';
  const base = new URL('./', location.href);
  const stamp = () => firebase.database.ServerValue.TIMESTAMP;
  const select = document.getElementById('site-id-select');
  const mount = document.querySelector('main.layout > div');
  if (!mount || !select || typeof db === 'undefined') return;
  const card = document.createElement('section');
  card.className = 'card card-highlight';
  card.innerHTML = `
    <div class="card-title"><span>Auto Stream Sync · Dummy API</span><span id="zy-d-state" style="font-size:.75rem;color:#a78bfa">CONNECTING</span></div>
    <p class="hint" style="margin-bottom:12px">Simulasi langsung lewat Firebase. Tidak mengubah siaran asli. KICK dan backup di bawah adalah nama skenario, bukan koneksi ke provider asli.</p>
    <div class="row-2" style="margin-bottom:10px"><button type="button" class="btn btn-secondary" data-scenario="empty">1. Belum ada sumber</button><button type="button" class="btn btn-green" data-scenario="kick">2. KICK muncul</button><button type="button" class="btn btn-purple" data-scenario="backup">3. Beralih ke backup</button><button type="button" class="btn btn-secondary" data-scenario="other">4. Field sumber baru</button></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><button type="button" class="btn btn-secondary" data-scenario="ended">Akhiri tes</button><a id="zy-d-preview" class="btn btn-purple" target="_blank" rel="noopener" style="text-decoration:none">Buka player tes ↗</a></div>
    <div id="zy-d-detail" style="font-size:.82rem;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--text-gray)">Menunggu Firebase…</div>
    <details style="margin-top:12px"><summary style="cursor:pointer;font-size:.8rem;font-weight:700">Lihat respons API dummy (JSON)</summary><pre id="zy-d-json" style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:.75rem;background:var(--bg-input);border-radius:10px;padding:12px;margin-top:8px">—</pre></details>
    <div style="border-top:1px solid var(--border-soft);margin-top:16px;padding-top:12px"><div class="card-title" style="margin-bottom:6px"><span style="font-size:.85rem">Monitor API Fanverse asli</span><button id="zy-real-toggle" type="button" class="btn btn-secondary" style="font-size:.75rem;padding:7px 10px">Mulai monitor</button></div><p class="hint">Opsional, setiap 30 detik selama tab admin terbuka. Hanya metadata; tidak menyalin sumber video.</p><div id="zy-real-state" class="hint">OFF</div></div>`;
  mount.prepend(card);
  const by = id => document.getElementById(id);
  const buttons = [...card.querySelectorAll('[data-scenario]')];
  let target, ref, apiRef, apiListener, stateListener, generation = 0;
  let monitor = false, timer = null, realGeneration = 0, realController = null;
  const detail = message => { by('zy-d-detail').textContent = message; };
  const state = value => { by('zy-d-state').textContent = value; };
  function makeApi(scenario) {
    const e = {id:ID,title:{ko:'ZY STREAM — Dummy Test'},channel:{ko:'ZY STREAM TEST'},start:'2026-12-06T07:00:00Z',end:'2026-12-06T14:59:00Z',art:'a2',kick:''};
    if (scenario === 'kick') e.kick = 'zystreams-test';
    if (scenario === 'backup') e.backup = 1;
    if (scenario === 'other') e.source = 'demo-provider-b';
    if (scenario === 'ended') e.ended = true;
    return {items:[e], revision:crypto.randomUUID(), scenario};
  }
  function derive(api) {
    const e = (Array.isArray(api?.items) ? api.items : Object.values(api?.items || {})).find(x=>x?.id===ID);
    if (!e) return null;
    const hasKick = e.kick === 'zystreams-test';
    const hasBackup = e.backup === 1;
    const hasOther = e.source === 'demo-provider-b';
    const active = !e.ended && (hasKick || hasBackup || hasOther);
    const source = active ? (hasKick ? 'a' : 'b') : null;
    const label = e.ended ? 'ENDED' : hasKick ? 'KICK (simulasi)' : hasBackup ? 'BACKUP (simulasi)' : hasOther ? 'SUMBER BARU (simulasi)' : 'WAITING';
    return {config:{eventName:'ZY STREAM · MODE TES',title:`Dummy Test — ${label}`,description:'Video pengujian lokal, bukan siaran langsung Fanverse atau KICK.',streamUrl:source ? new URL(`dummy-media/source-${source}.mp4`,base).href : '',streamType:'mp4',status:e.ended?'ENDED':active?'LIVE':'STANDBY',startedAt:active?stamp():0,sessionId:api.revision},detection:{state:label,kickAvailable:hasKick,backupPresent:hasBackup,fields:Object.keys(e),revision:api.revision,checkedAt:stamp()}};
  }
  function fail(err) { state('ERROR');detail(`Firebase: ${err?.message || err}. Periksa izin akses; jangan membuka akses tulis untuk publik.`); }
  function bind() {
    const gen = ++generation;
    if (ref && stateListener) ref.off('value',stateListener);
    if (apiRef && apiListener) apiRef.off('value',apiListener);
    target = select.value;
    ref = db.ref(`autoSyncDummy/${target}`);
    apiRef = ref.child('api');
    const boundRef = ref;
    by('zy-d-preview').href = new URL(`index.html?dummy=${encodeURIComponent(target)}`,base).href;
    state('CONNECTING'); detail('Menunggu Firebase…'); by('zy-d-json').textContent='—';
    stateListener = snap => {
      if(gen!==generation)return;
      const v=snap.val();
      if(!v?.api){state('READY');detail(`Target: ${target}\nKlik skenario untuk membuat API dummy.`);return;}
      const d=v.detection,c=v.config;
      by('zy-d-json').textContent=JSON.stringify({items:v.api.items},null,2);
      if(d?.revision!==v.api.revision){state('DETECTING');detail('Perubahan API diterima, menyinkronkan player…');return;}
      state(c?.status||'READY');
      detail([`Target: ${target} (khusus tes)`,`Detektor: ${d.state}`,`KICK: ${d.kickAvailable?'Terdeteksi':'Kosong'}`,`Backup: ${d.backupPresent?'Ada':'Tidak ada'}`,`Field: ${Object.values(d.fields||{}).join(', ')}`,`Player: ${c?.streamUrl||'—'}`,`Update: ${d.checkedAt?new Date(d.checkedAt).toLocaleString('id-ID'):'—'}`].join('\n'));
    };
    apiListener = async snap => {
      if(gen!==generation)return;
      const incoming=snap.val();
      if(!incoming?.revision)return;
      try {
        // Transaction prevents stale source writes and duplicate application across tabs.
        await boundRef.transaction(current=>{
          if(!current?.api || current.api.revision!==incoming.revision || current.detection?.revision===incoming.revision)return;
          const derived=derive(current.api);
          if(!derived)return;
          return {...current,...derived};
        },undefined,false);
      }catch(err){if(gen===generation)fail(err);}
    };
    ref.on('value',stateListener,err=>{if(gen===generation)fail(err);});
    apiRef.on('value',apiListener,err=>{if(gen===generation)fail(err);});
    if(monitor){stopMonitor();startMonitor();}
  }
  for(const btn of buttons)btn.addEventListener('click',async()=>{
    const gen=generation, destination=apiRef;
    buttons.forEach(b=>b.disabled=true);
    try{await destination.set(makeApi(btn.dataset.scenario));}catch(err){if(gen===generation)fail(err);}finally{buttons.forEach(b=>b.disabled=false);}
  });
  async function pollReal(gen) {
    const channel=target;
    const controller=new AbortController();
    realController=controller;
    const abortTimer=setTimeout(()=>controller.abort(),15000);
    try{
      const res=await fetch(API,{cache:'no-store',signal:controller.signal});
      if(!res.ok)throw new Error(`HTTP ${res.status}`);
      const data=await res.json();
      const e=(data.items||[]).find(x=>x.id===ID);
      if(!e)throw new Error('Event tidak ditemukan');
      if(!monitor||gen!==realGeneration)return;
      await db.ref(`autoSync/${channel}`).set({eventId:e.id,title:e.title||null,channel:e.channel||null,start:e.start||null,end:e.end||null,kickAvailable:Boolean(e.kick),backupPresent:Boolean(e.backup),fields:Object.keys(e),updatedAt:stamp(),state:'MONITOR_ONLY'});
      if(monitor&&gen===realGeneration)by('zy-real-state').textContent=`OK · ${new Date().toLocaleTimeString('id-ID')} · KICK: ${e.kick?'Ada':'Kosong'} · Backup: ${e.backup?'Ada':'Tidak ada'}`;
    }catch(err){if(monitor&&gen===realGeneration)by('zy-real-state').textContent=`Gagal: ${err.message} (cek CORS / izin Firebase)`;}
    finally{clearTimeout(abortTimer);if(monitor&&gen===realGeneration)timer=setTimeout(()=>pollReal(gen),30000);}
  }
  function stopMonitor(){monitor=false;++realGeneration;clearTimeout(timer);realController?.abort();by('zy-real-toggle').textContent='Mulai monitor';by('zy-real-state').textContent='OFF';}
  function startMonitor(){monitor=true;by('zy-real-toggle').textContent='Stop monitor';by('zy-real-state').textContent='Memeriksa API…';pollReal(++realGeneration);}
  by('zy-real-toggle').addEventListener('click',()=>monitor?stopMonitor():startMonitor());
  select.addEventListener('change',bind);bind();
})();
