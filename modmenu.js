/* Mod Menu para Brawl Stars (Unity WebGL) - se activa escribiendo «hacks» en el código promocional; después F2 o Insert lo abre/cierra */
(function () {
  'use strict';

  /* ---------- Teclado: que Unity no se trague las teclas del menú ----------
     Se filtran los listeners de teclado registrados por la página/Unity: si el evento
     viene de dentro del menú (#mm), se ignora para ellos y el campo recibe la tecla. */
  const origAdd = EventTarget.prototype.addEventListener;
  const origRem = EventTarget.prototype.removeEventListener;
  const KEYS = { keydown: 1, keyup: 1, keypress: 1, beforeinput: 1, input: 0 };
  const wrapMap = new WeakMap();
  const inMenu = (e) => { const t = e.target; return !!(t && t.closest && t.closest('#mm')); };
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (KEYS[type] && fn && !(opts && opts.__mm)) {
      let w = wrapMap.get(fn);
      if (!w) {
        w = function (e) { if (inMenu(e)) return; return typeof fn === 'function' ? fn.apply(this, arguments) : fn.handleEvent(e); };
        wrapMap.set(fn, w);
      }
      return origAdd.call(this, type, w, opts);
    }
    return origAdd.apply(this, arguments);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, opts) {
    const w = fn && wrapMap.get(fn);
    return origRem.call(this, type, w && KEYS[type] ? w : fn, opts);
  };

  /* ---------- Activación ----------
     El menú permanece oculto e inactivo hasta que se envía el código promocional "hacks"
     (lo detecta modcheats.js en la petición de promo-check.php). Queda guardado en localStorage. */
  const LS_KEY = 'mmUnlocked';
  let unlocked = false;
  try { unlocked = localStorage.getItem(LS_KEY) === '1'; } catch (_) {}
  window.__mm = {
    get unlocked() { return unlocked; },
    activate() {
      if (!unlocked) {
        unlocked = true;
        try { localStorage.setItem(LS_KEY, '1'); } catch (_) {}
        fpsBox.style.display = S.fps ? 'block' : 'none';
        showHint('Mod Menu activado · pulsa F2');
      }
      root.classList.add('open');
    },
    lock() {
      unlocked = false;
      try { localStorage.removeItem(LS_KEY); } catch (_) {}
      root.classList.remove('open'); fpsBox.style.display = 'none';
      setTimeout(() => window.location.reload(), 150);   // reinicia velocidad, bucles, etc.
    }
  };

  /* ---------- Estado ---------- */
  const S = { speed: 1, scale: 0, fps: true };
  const realNow = performance.now.bind(performance);
  const realDateNow = Date.now.bind(Date);
  let vBase = realNow(), rBase = vBase, dBase = realDateNow(), dvBase = dBase;

  /* ---------- Velocidad del juego (reloj virtual) ---------- */
  performance.now = function () { return vBase + (realNow() - rBase) * S.speed; };
  Date.now = function () { return dvBase + (realDateNow() - dBase) * S.speed; };
  function setSpeed(v) {
    const n = realNow(), d = realDateNow();
    vBase = performance.now(); rBase = n;
    dvBase = Date.now(); dBase = d;
    S.speed = v;
  }

  /* ---------- Escala de render (calidad/rendimiento) ---------- */
  const dprDesc = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  const nativeDPR = () => (dprDesc && dprDesc.get ? dprDesc.get.call(window) : (dprDesc && dprDesc.value) || 1);
  Object.defineProperty(window, 'devicePixelRatio', {
    configurable: true,
    get() { return S.scale > 0 ? S.scale : nativeDPR(); }
  });
  function setScale(v) { S.scale = v; window.dispatchEvent(new Event('resize')); }

  /* ---------- FPS ---------- */
  let frames = 0, last = realNow(), fps = 0;
  (function loop() {
    frames++;
    const t = realNow();
    if (t - last >= 500) { fps = Math.round(frames * 1000 / (t - last)); frames = 0; last = t; updFps(); }
    requestAnimationFrame(loop);
  })();

  /* ---------- UI ---------- */
  const css = `
  #mm{position:fixed;top:60px;right:16px;width:290px;z-index:2147483000;font:13px system-ui,Segoe UI,Arial,sans-serif;
      color:#eaf4ff;background:linear-gradient(160deg,rgba(18,20,32,.96),rgba(30,18,48,.94));border:1px solid rgba(94,225,255,.45);
      border-radius:14px;box-shadow:0 0 24px rgba(94,225,255,.25),0 10px 30px rgba(0,0,0,.5);user-select:none;display:none}
  #mm.open{display:block}
  #mm header{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;cursor:move;
      border-bottom:1px solid rgba(255,255,255,.1);font-weight:800;letter-spacing:.3px}
  #mm header b{color:#ffd23f}
  #mm header span{cursor:pointer;color:#f66;padding:0 6px}
  #mm .tabs{display:flex;border-bottom:1px solid rgba(255,255,255,.1)}
  #mm .tabs button{flex:1;background:none;border:0;color:#9fb4cc;padding:8px 0;cursor:pointer;font-weight:700}
  #mm .tabs button.on{color:#5ee1ff;border-bottom:2px solid #5ee1ff}
  #mm .pane{display:none;padding:12px;max-height:60vh;overflow:auto}
  #mm .pane.on{display:block}
  #mm .row{margin-bottom:12px}
  #mm label{display:flex;justify-content:space-between;margin-bottom:4px;color:#c9d8ea}
  #mm label em{font-style:normal;color:#ffd23f;font-weight:700}
  #mm input[type=range]{width:100%;accent-color:#9747ff}
  #mm input[type=text]{width:100%;box-sizing:border-box;margin-bottom:6px;padding:6px 8px;border-radius:8px;
      border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff}
  #mm .btn{display:inline-block;margin:2px 4px 2px 0;padding:6px 10px;border-radius:8px;border:1px solid rgba(94,225,255,.5);
      background:rgba(94,225,255,.1);color:#5ee1ff;cursor:pointer;font-weight:700}
  #mm .btn:hover{background:rgba(94,225,255,.25)}
  #mm .btn.red{border-color:rgba(255,90,90,.6);color:#ff7b7b;background:rgba(255,90,90,.1)}
  #mm .tog{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
  #mm .log{font:11px ui-monospace,Consolas,monospace;color:#9fe6b0;background:rgba(0,0,0,.4);border-radius:8px;
      padding:6px 8px;min-height:30px;max-height:90px;overflow:auto;white-space:pre-wrap}
  #mm small{color:#8ea3bb}
  #mmFps{position:fixed;left:12px;bottom:12px;z-index:2147482999;font:bold 12px ui-monospace,Consolas,monospace;
      color:#9fe6b0;background:rgba(0,0,0,.55);padding:3px 8px;border-radius:8px;pointer-events:none;display:none}
  #mmHint{position:fixed;right:16px;top:16px;z-index:2147482998;font:12px system-ui,sans-serif;color:#fff;
      background:rgba(0,0,0,.55);padding:4px 10px;border-radius:8px;transition:opacity 1s;opacity:1;pointer-events:none}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const root = document.createElement('div'); root.id = 'mm';
  root.innerHTML = `
    <header><div>⚡ <b>MOD MENU</b></div><span id="mmX" title="Cerrar (F2)">✕</span></header>
    <div class="tabs">
      <button data-t="a" class="on">Juego</button>
      <button data-t="b">Pantalla</button>
      <button data-t="c">Avanzado</button>
    </div>
    <div class="pane on" id="p-a">
      <div class="row"><label>Velocidad del juego <em id="vSpeed">1.0x</em></label>
        <input type="range" id="rSpeed" min="0.1" max="4" step="0.1" value="1">
        <div><button class="btn" data-sp="0.5">0.5x</button><button class="btn" data-sp="1">1x</button>
        <button class="btn" data-sp="2">2x</button><button class="btn" data-sp="3">3x</button></div></div>
      <div class="row"><label>Volumen música/efectos web <em id="vVol">100%</em></label>
        <input type="range" id="rVol" min="0" max="1" step="0.05" value="1"></div>
      <div class="tog"><span>Silenciar todo</span><input type="checkbox" id="cMute"></div>
      <div class="tog"><span>Pausar juego</span><input type="checkbox" id="cPause"></div>
    </div>
    <div class="pane" id="p-b">
      <div class="row"><label>Resolución de render <em id="vScale">Auto</em></label>
        <input type="range" id="rScale" min="0" max="3" step="0.25" value="0"><small>0 = automático. Más bajo = más FPS.</small></div>
      <div class="tog"><span>Contador de FPS</span><input type="checkbox" id="cFps" checked></div>
      <button class="btn" id="bFull">Pantalla completa</button>
      <button class="btn" id="bShot">Captura PNG</button>
    </div>
    <div class="pane" id="p-c">
      <div class="row"><small>Llama a un método público de un GameObject de Unity (SendMessage).</small></div>
      <input type="text" id="smObj" placeholder="GameObject (ej: GameLogic)">
      <input type="text" id="smMet" placeholder="Método (ej: AddCoins)">
      <input type="text" id="smArg" placeholder="Argumento (opcional)">
      <button class="btn" id="bSend">Enviar</button>
      <div class="row" style="margin-top:10px"><div class="log" id="mmLog">Listo.</div></div>
      <button class="btn red" id="bReset">Borrar guardado</button>
      <button class="btn red" id="bOff">🔒 Desactivar menú</button>
    </div>`;
  const fpsBox = document.createElement('div'); fpsBox.id = 'mmFps';
  const hint = document.createElement('div'); hint.id = 'mmHint';

  function showHint(t) {
    hint.textContent = t; hint.style.opacity = 1;
    if (!hint.isConnected) document.body.appendChild(hint);
    clearTimeout(hint._t);
    hint._t = setTimeout(() => { hint.style.opacity = 0; hint._t = setTimeout(() => hint.remove(), 1200); }, 4000);
  }
  function mount() {
    document.body.appendChild(root); document.body.appendChild(fpsBox);
    fpsBox.style.display = (unlocked && S.fps) ? 'block' : 'none';
    if (unlocked) showHint('Mod Menu: pulsa F2');
    bind();
  }
  const $ = (id) => document.getElementById(id);
  const log = (m) => { const l = $('mmLog'); l.textContent = m; };
  function updFps() { if (S.fps) fpsBox.textContent = fps + ' FPS · ' + S.speed.toFixed(1) + 'x'; }

  function bind() {
    // abrir / cerrar
    const toggle = () => { if (unlocked) root.classList.toggle('open'); };
    origAdd.call(window, 'keydown', (e) => {
      if (unlocked && (e.key === 'F2' || e.key === 'Insert')) { e.preventDefault(); toggle(); }
    }, true);

    // el index.html devuelve el foco al canvas en cada pointerdown: no dejarlo llegar desde el menú
    root.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.addEventListener('mousedown', (e) => e.stopPropagation());
    $('mmX').onclick = toggle;

    // pestañas
    root.querySelectorAll('.tabs button').forEach((b) => b.onclick = () => {
      root.querySelectorAll('.tabs button').forEach((x) => x.classList.remove('on'));
      root.querySelectorAll('.pane').forEach((x) => x.classList.remove('on'));
      b.classList.add('on'); $('p-' + b.dataset.t).classList.add('on');
    });

    // arrastrar
    const h = root.querySelector('header'); let dx, dy, drag = false;
    h.onpointerdown = (e) => { drag = true; const r = root.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; h.setPointerCapture(e.pointerId); };
    h.onpointermove = (e) => { if (!drag) return; root.style.left = (e.clientX - dx) + 'px'; root.style.top = (e.clientY - dy) + 'px'; root.style.right = 'auto'; };
    h.onpointerup = () => drag = false;

    // velocidad
    const applySpeed = (v) => { setSpeed(v); $('rSpeed').value = v; $('vSpeed').textContent = v.toFixed(1) + 'x'; updFps(); };
    $('rSpeed').oninput = (e) => applySpeed(parseFloat(e.target.value));
    root.querySelectorAll('[data-sp]').forEach((b) => b.onclick = () => applySpeed(parseFloat(b.dataset.sp)));

    // pausa (velocidad ~0)
    let prev = 1;
    $('cPause').onchange = (e) => {
      if (e.target.checked) { prev = S.speed || 1; applySpeed(0.001); } else applySpeed(prev);
    };

    // audio
    $('rVol').oninput = (e) => {
      const v = parseFloat(e.target.value); $('vVol').textContent = Math.round(v * 100) + '%';
      try { Howler.volume(v); } catch (_) {}
    };
    $('cMute').onchange = (e) => { try { Howler.mute(e.target.checked); } catch (_) {} };

    // pantalla
    $('rScale').oninput = (e) => {
      const v = parseFloat(e.target.value); setScale(v); $('vScale').textContent = v === 0 ? 'Auto' : v + 'x';
    };
    $('cFps').onchange = (e) => { S.fps = e.target.checked; fpsBox.style.display = (unlocked && S.fps) ? 'block' : 'none'; };
    $('bFull').onclick = () => {
      if (window.unityInstance && unityInstance.SetFullscreen) unityInstance.SetFullscreen(1);
      else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    };
    $('bShot').onclick = () => {
      const c = $('canvas') || document.querySelector('canvas');
      requestAnimationFrame(() => {
        const a = document.createElement('a'); a.download = 'brawl-' + Date.now() + '.png';
        try { a.href = c.toDataURL('image/png'); a.click(); } catch (e) { log('No se pudo capturar: ' + e.message); }
      });
    };

    // SendMessage
    $('bSend').onclick = () => {
      const o = $('smObj').value.trim(), m = $('smMet').value.trim(), a = $('smArg').value;
      if (!window.unityInstance) return log('El juego aún no ha cargado.');
      if (!o || !m) return log('Pon GameObject y método.');
      try {
        if (a === '') unityInstance.SendMessage(o, m); else unityInstance.SendMessage(o, m, isNaN(a) ? a : Number(a));
        log('OK → ' + o + '.' + m + '(' + a + ')');
      } catch (e) { log('Error: ' + e.message); }
    };

    $('bOff').onclick = () => { if (confirm('¿Desactivar el menú? Para volver a usarlo tendrás que escribir «hacks» en el código promocional.')) window.__mm.lock(); };

    // borrar guardado (IndexedDB de Unity)
    $('bReset').onclick = () => {
      if (!confirm('¿Borrar TODO el progreso guardado de este juego?')) return;
      try { localStorage.clear(); } catch (_) {}
      if (indexedDB.databases) {
        indexedDB.databases().then((dbs) => Promise.all(dbs.map((d) => new Promise((r) => {
          const q = indexedDB.deleteDatabase(d.name); q.onsuccess = q.onerror = q.onblocked = r;
        })))).then(() => { log('Guardado borrado. Recargando…'); setTimeout(() => location.reload(), 600); });
      } else { indexedDB.deleteDatabase('/idbfs'); setTimeout(() => location.reload(), 600); }
    };
  }

  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
