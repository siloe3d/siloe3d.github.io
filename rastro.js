/* De qual loja a pessoa veio (?p=K7M no QR Code) e até onde ela foi. Cada link vale como um site à parte. */
window.Rastro = (() => {
  const REGISTRO = '';   // endereço da planilha que grava as visitas. Vazio: não grava nada e não pede contato
  const p = (new URLSearchParams(location.search).get('p') || '').toUpperCase(), loja = /^[A-Z0-9]{1,5}$/.test(p) ? p : '';
  /* entre o site e o catálogo, o código da loja vai junto */
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (loja && a && a.origin === location.origin && !a.search) a.search = '?p=' + loja; }, true);
  const chave = 'siloe_v' + loja; let v, t = 0, espera;
  try { v = JSON.parse(sessionStorage[chave]); } catch {}
  v = v || {id:Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join(''), n:0, seg:0, loja, passo:0, tela:matchMedia('(min-width:900px)').matches ? 'computador' : 'celular'};
  const conta = () => { const a = Date.now(); if (t) v.seg += (a - t) / 1000; t = document.hidden ? 0 : a; };
  const envia = () => { clearTimeout(espera); conta(); v.n++; try { sessionStorage[chave] = JSON.stringify(v); } catch {}
    if (!REGISTRO) return; const d = JSON.stringify({...v, seg:Math.round(v.seg)});
    navigator.sendBeacon?.(REGISTRO, d) || fetch(REGISTRO, {method:'POST', mode:'no-cors', keepalive:true, body:d}).catch(() => {}); };
  const anota = (d, ja) => { Object.assign(v, d, {passo:Math.max(v.passo, d.passo || 0)}); clearTimeout(espera); if (ja) envia(); else espera = setTimeout(envia, 1500); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) envia(); else conta(); });
  conta(); anota({});
  return {loja, anota, liga:!!REGISTRO, cod:loja && '\n\nCód. ' + loja};
})();
