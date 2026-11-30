/* Trucos para el Mod Menu (objeto Unity: "CharacterDatabase", 65 personajes) */
(function () {
  'use strict';
  const OBJ = 'CharacterDatabase';
  const MODE = 'ScriptResdim', ROAD = 'Слава';
  const PERS = ["AlliPers", "BarlyPers", "BazzLazerPers", "BazzSwordPers", "BazzWingsPers", "BeaPers", "BerryPers", "BibiPers", "BitPers", "BoPers", "BrockPers", "BullPers", "BuzzPers", "ByronPers", "ChesterPers", "ColettePers", "CordeliusPers", "CrowPers", "DerrylPers", "DinoPers", "DougPers", "EdgarPers", "EmzPers", "EvaPers", "FangPers", "FinxPers", "FrankPers", "GalePers", "GaneralPers", "GenePers", "GriffPers", "GromPers", "HankPers", "JackyPers", "JessiePers", "JujuPers", "KarlPers", "KazePers", "KenjiPers", "KitPers", "KoltPers", "LeonPers", "LumiPers", "MaisiePers1", "MaisiePers2", "MandyPers", "MaxPers", "MelodyPers", "MortisPers", "NitaPers", "PearlPers", "PiperPers", "PocoPers", "PrimoPers", "RicoPers", "RozaPers", "ShadePers", "ShellyPers", "SpikePers", "SqueakPers", "StuPers", "SurgePers", "TaraPers", "TickPers", "TrunkPers"];
  // nombres reales (campo characterName de CharacterData, leídos de los datos del juego)
  const NAMES = ["Alli", "Barly", "BazzLaser", "BazzSword", "BazzWings", "Bea", "Berry", "Bibi", "Bit", "Bo", "Brock", "Bull", "Buzz", "Byron", "Chester", "Colette", "Cordelius", "Crow", "Derryl", "Dino", "Doug", "Edgar", "Emz", "Eva", "Fang", "Finx", "Frank", "Gale", "Gene", "General", "Griff", "Grom", "Hank", "Jacky", "Jessie", "Juju", "Karl", "Kaze", "Kenji", "Kit", "Kolt", "Leon", "Lumi", "Maisie", "Mandy", "Max", "Melody", "Mortis", "Nita", "Pearl", "Piper", "Poco", "Primo", "Rico", "Roza", "Shade", "Shelly", "Spike", "Squeak", "Stu", "Surge", "Tara", "Tick", "Trunk"];

  /* ---------- Red: código "hacks" + protección del ranking online ----------
     1) La petición del código promocional (promo-check.php) se inspecciona: si el código es
        "hacks" se activa el menú y la petición NO llega al servidor.
     2) Con el menú activado, las peticiones de escritura a eshackgames.ru (ranking, clanes,
        trofeos, guardado) se bloquean para que los trucos no contaminen el ranking de otras
        personas. Las de lectura siguen funcionando. */
  const WRITE = /eshackgames\.ru\/(update_player|update_character_trophies|earn_medal|save|upload_script|start_game_session|claim_clan_event_reward|clan_role_action|create_clan|edit_clan|join_clan|leave_clan|send_clan_message)\.php/i;
  const PROMO = /promo-check\.php/i;
  const FAKE = 'data:application/json,%7B%22success%22%3Afalse%2C%22blocked%22%3Atrue%7D';
  let blocked = 0;
  const isOn = () => !!(window.__mm && window.__mm.unlocked);
  const norm = (t) => { try { return decodeURIComponent(String(t).replace(/\+/g, ' ')); } catch (_) { return String(t); } };
  function bodyText(b) {
    try {
      if (b == null) return '';
      if (typeof b === 'string') return b;
      if (typeof URLSearchParams !== 'undefined' && b instanceof URLSearchParams) return b.toString();
      if (typeof FormData !== 'undefined' && b instanceof FormData) { const o = []; b.forEach((v, k) => o.push(k + '=' + v)); return o.join('&'); }
      if (typeof TextDecoder !== 'undefined' && (b instanceof ArrayBuffer || ArrayBuffer.isView(b))) return new TextDecoder().decode(b);
    } catch (_) {}
    return '';
  }
  const isHacks = (t) => /(^|[=&\s"':,])67papoi\s*([&"',}\s]|$)/i.test(norm(t));
  const activate = () => { try { window.__mm && window.__mm.activate(); } catch (_) {} };

  const xo = XMLHttpRequest.prototype.open, xs = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) {
    const url = String(u);
    this.__promo = PROMO.test(url);
    this.__hackUrl = this.__promo && isHacks(url.split('?')[1] || '');   // por si el código va en la URL
    const a = [].slice.call(arguments);
    if (isOn() && WRITE.test(url)) { this.__blk = true; a[0] = 'GET'; a[1] = FAKE; blocked++; }
    return xo.apply(this, a);
  };
  XMLHttpRequest.prototype.send = function (b) {
    if (this.__promo && !this.__blk && (this.__hackUrl || isHacks(bodyText(b)))) {
      activate();
      this.__blk = true;
      try { xo.call(this, 'GET', FAKE, true); } catch (_) { try { this.abort(); } catch (__) {} }
      return xs.call(this, null);
    }
    return xs.call(this, this.__blk ? null : b);
  };
  // Unity (esta build) usa fetch y manda el cuerpo como Blob → se lee de forma asíncrona
  const bodyTextAsync = (b, req) => {
    try {
      if (b && typeof b !== 'string' && typeof b.text === 'function') return b.text();
      if (!b && req && typeof req.clone === 'function' && req.body) return req.clone().text();
    } catch (_) {}
    return Promise.resolve(bodyText(b));
  };
  const rf = window.fetch;
  if (rf) window.fetch = function (u, o) {
    const url = typeof u === 'string' ? u : (u && u.url) || '';
    const args = arguments, self = this;
    const fake = () => new Response('{"success":false,"blocked":true}', { status: 200 });
    if (PROMO.test(url)) {
      const isReq = typeof u !== 'string' && u && typeof u.clone === 'function';
      return bodyTextAsync(o && o.body, isReq ? u : null).then((t) => {
        if (isHacks(url.split('?')[1] || '') || isHacks(t)) { activate(); return fake(); }
        return rf.apply(self, args);
      }, () => rf.apply(self, args));
    }
    if (isOn() && WRITE.test(url)) { blocked++; return Promise.resolve(fake()); }
    return rf.apply(this, arguments);
  };

  /* ---------- Envío a Unity ---------- */
  const out = (m) => { const l = document.getElementById('mmLog2'); if (l) l.textContent = m; };
  function call(method, arg, obj) {
    const u = window.unityInstance;
    if (!u) { out('El juego aún no ha cargado.'); return false; }
    try {
      if (arg === undefined) u.SendMessage(obj || OBJ, method); else u.SendMessage(obj || OBJ, method, arg);
      return true;
    } catch (e) { out('Error: ' + e.message); return false; }
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Bucles (invencibilidad, etc.) ---------- */
  const loops = {};
  function loop(name, on, fn, ms) {
    clearInterval(loops[name]); delete loops[name];
    if (on) loops[name] = setInterval(fn, ms);
  }

  /* ---------- UI ---------- */
  function build() {
    const root = document.getElementById('mm'); if (!root) return setTimeout(build, 200);
    const tabs = root.querySelector('.tabs');
    const btn = document.createElement('button'); btn.dataset.t = 'd'; btn.textContent = 'Trucos';
    tabs.insertBefore(btn, tabs.children[1]);
    const pane = document.createElement('div'); pane.className = 'pane'; pane.id = 'p-d';
    pane.innerHTML = `
      <div class="row"><small>🛡️ Los trucos no se suben al ranking online (<span id="mmBlk">0</span> envíos bloqueados).</small></div>
      <div class="row"><label>Cantidad <em id="vAmt">999999</em></label>
        <input type="text" id="amt" value="999999"></div>
      <div class="row">
        <button class="btn" data-r="ChangeMoney">+ Monedas</button>
        <button class="btn" data-r="ChangeGems">+ Gemas</button>
        <button class="btn" data-r="ChangeTickets">+ Tickets</button>
        <button class="btn" data-r="ChangeBlings">+ Blings</button>
        <button class="btn" data-r="ChangeCredits">+ Créditos</button>
        <button class="btn" data-r="ChangeUniversalPoint">+ Puntos poder</button>
        <button class="btn" data-r="ChangeTrophies">+ Trofeos</button>
      </div>
      <div class="row"><button class="btn" id="bMax">💰 Todo al máximo</button></div>
      <hr style="border:0;border-top:1px solid rgba(255,255,255,.1)">
      <div class="tog"><span>Personajes</span><input type="checkbox" id="uC" checked></div>
      <div class="tog"><span>Método de recompensas (recomendado)</span><input type="checkbox" id="uAlt" checked></div>
      <div class="tog"><span>Usar ambos métodos a la vez</span><input type="checkbox" id="uBoth"></div>
      <div class="tog"><span>Skins</span><input type="checkbox" id="uS"></div>
      <div class="tog"><span>Gadgets</span><input type="checkbox" id="uG"></div>
      <div class="tog"><span>Bonus (estelares)</span><input type="checkbox" id="uB"></div>
      <div class="row"><button class="btn" id="bUnlock">🔓 Desbloquear todo lo marcado</button>
        </div>
      <div class="row"><button class="btn" id="bOne">Solo este:</button>
        <select id="oneSel" style="width:150px;padding:5px;border-radius:8px;background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.2)"></select></div>
      <hr style="border:0;border-top:1px solid rgba(255,255,255,.1)">
      <div class="tog"><span>🛡️ Invencible (escudo continuo)</span><input type="checkbox" id="gShield"></div>
      <div class="tog"><span>❤️ Curación continua</span><input type="checkbox" id="gHeal"></div>
      <div class="tog"><span>🔫 Munición infinita</span><input type="checkbox" id="gAmmo"></div>
      <div class="tog"><span>⚡ Super siempre cargado</span><input type="checkbox" id="gUlt"></div>
      <div class="row"><label>Brawler que juegas</label><select id="persSel" style="width:100%;padding:6px;border-radius:8px;background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.2)"></select><small>El super solo se carga en el brawler elegido aquí.</small></div>
      <div class="row">
        <button class="btn" id="bReload">🔄 Reiniciar juego</button>
        <button class="btn" id="bFix">🔧 Reparar buffer</button>
        <button class="btn red" id="bLock">🔒 Bloquear solo el del selector</button>
      </div>
      <div class="row"><div class="log" id="mmLog2">Listo.</div></div>
      <small>Si algo sale raro: pestaña Avanzado → «Borrar guardado».</small>`;
    root.insertBefore(pane, root.querySelector('#p-a').nextSibling);
    const $ = (id) => document.getElementById(id);

    // activar pestaña (el menú base maneja las suyas; aquí la nueva)
    function show(id) {
      root.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === id));
      root.querySelectorAll('.pane').forEach((x) => x.classList.toggle('on', x.id === 'p-' + id));
    }
    btn.addEventListener('click', () => show('d'));
    root.querySelectorAll('.tabs button').forEach((b) => { if (b !== btn) b.addEventListener('click', () => show(b.dataset.t)); });

    setInterval(() => { $('mmBlk').textContent = blocked; }, 1000);
    const num = (id, def) => { const v = parseInt($(id).value, 10); return isNaN(v) ? def : v; };
    NAMES.forEach((n) => { const o = document.createElement('option'); o.value = n; o.textContent = n; $('oneSel').appendChild(o); });

    // recursos
    root.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
      const n = num('amt', 0); if (!n) return out('Pon una cantidad.');
      if (call(b.dataset.r, n)) out('OK → ' + b.dataset.r + '(' + n + ')');
    });
    $('bMax').onclick = async () => {
      call('BeginBuffering');
      for (const m of ['ChangeMoney', 'ChangeGems', 'ChangeTickets', 'ChangeBlings', 'ChangeCredits', 'ChangeUniversalPoint']) { call(m, 99999); await sleep(60); }
      call('EndBuffering'); out('Recursos al máximo (99999 cada uno).');
    };

    // desbloqueos
    async function unlockOne(name) {
      const both = $('uBoth').checked, alt = $('uAlt').checked;
      const direct = both || !alt, rewards = both || alt;   // directo = CharacterDatabase; recompensas = ModeSelector/Estelares
      if ($('uC').checked) {
        if (direct) call('ChangeCharacter', name);
        if (rewards) call('UnlockSpecificCharacter', name, MODE);
      }
      if ($('uS').checked) {
        if (direct) { call('ChangeCharacterSkin', name); call('ChangeCharacterSkin2', name); }
        if (rewards) call('UnlockSpecificSkin', name, MODE);
      }
      if ($('uG').checked) call('ChangeCharacterGadget', name);
      if ($('uB').checked) {
        if (direct) call('ChangeCharacterBonus', name);
        if (rewards) call('UnlockBonusForCharacter', name, ROAD);
      }
    }
    // mismo procedimiento para uno o para todos: buffer → N pasadas → cerrar buffer
    let busy = false;
    async function runUnlock(names, label) {
      if (busy) return out('Ya hay un desbloqueo en curso…');
      busy = true;
      const PASSES = 2, GAP = 40;   // 2 pasadas por si el juego pierde alguna llamada
      try {
        out('Desbloqueando ' + label + '…');
        call('BeginBuffering'); await sleep(GAP);
        try {
          for (let p = 1; p <= PASSES; p++) {
            for (const n of names) { await unlockOne(n); await sleep(GAP); }
          }
        } finally { call('EndBuffering'); }
        out('Hecho: ' + label + '. Si no ves cambios, pulsa «Reiniciar juego» y repite.');
      } finally { busy = false; }
    }
    $('bUnlock').onclick = () => runUnlock(NAMES, NAMES.length + ' personajes');
    $('bOne').onclick = () => { const n = $('oneSel').value; if (!n) return out('Elige un brawler.'); runUnlock([n], n); };

    // reiniciar / reparar / bloquear (para volver a probar)
    $('bReload').onclick = () => { out('Reiniciando…'); setTimeout(() => window.location.reload(), 150); };
    $('bFix').onclick = () => { busy = false; call('EndBuffering'); out('EndBuffering enviado: buffer cerrado. Prueba a desbloquear de nuevo.'); };
    $('bLock').onclick = async () => {
      const n = $('oneSel').value; if (!n) return out('Elige un brawler.');
      if (!confirm('¿Bloquear «' + n + '» otra vez? (solo para probar el desbloqueo)')) return;
      call('BeginBuffering'); await sleep(40); call('CLoseCharacter', n); await sleep(40); call('EndBuffering');
      out('Bloqueado: ' + n + '. Ahora usa «Solo este:» para desbloquearlo.');
    };

    const sel = $('persSel');
    PERS.forEach((n) => { const o = document.createElement('option'); o.value = n; o.textContent = n.replace(/Pers\d?$/, ''); sel.appendChild(o); });
    try { const sv = localStorage.getItem('mmPers'); if (sv) sel.value = sv; } catch (_) {}
    sel.onchange = () => { try { localStorage.setItem('mmPers', sel.value); } catch (_) {} };

    // bucles de combate
    $('gShield').onchange = (e) => loop('shield', e.target.checked, () => call('EnableShield'), 400);
    $('gHeal').onchange = (e) => loop('heal', e.target.checked, () => call('Heal', 9999), 250);
    $('gAmmo').onchange = (e) => loop('ammo', e.target.checked, () => call('ResetCharge'), 300);
    $('gUlt').onchange = (e) => loop('ult', e.target.checked, () => call('AddPower', 9999, $('persSel').value), 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
