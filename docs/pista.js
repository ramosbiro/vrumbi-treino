// A página é uma pista vista de cima. Cada pixel rolado é distância; o corredor fica parado na tela e o chão passa.
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
const tela = $('#pista'), g = tela.getContext('2d'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, raiz = document.documentElement;
let lg = new URLSearchParams(location.search).get('lang') || localStorage.getItem('idioma') || (navigator.language.startsWith('pt') ? 'pt' : 'en'); if (lg !== 'pt') lg = 'en';
let dizer = (t) => t, lingua = lg === 'pt' ? 'pt' : 'en'; // o texto no idioma escolhido, a partir do inglês
const LOCAL = () => ({ pt: 'pt-BR', en: 'en-US', zh: 'zh-CN', ar: 'ar-u-nu-latn' }[lingua] || lingua);
const T = (pt, en) => (lg === 'pt' ? pt : dizer(en)), idioma = $('.idioma'), virgula = () => (1.1).toLocaleString(LOCAL())[1];
let W, H, L, marcas = [], fimY, largadaY, grao, dpr, celular;
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const corredorY = () => H * (celular ? 0.5 : 0.6);

function medir() {
    W = raiz.clientWidth; H = innerHeight; celular = W <= 820; dpr = Math.min(devicePixelRatio || 1, 1.75); tela.width = W * dpr; tela.height = H * dpr; L = celular ? W * 0.21 : W * 0.125;
    const cy = corredorY(); marcas = $$('section').map((s) => { const r = s.getBoundingClientRect(); return r.top + scrollY; });
    marcas[0] = cy; largadaY = $('h1').getBoundingClientRect().top + scrollY + (celular || !/^(pt|en|es|fr|de|it|nl|pl|tr|id|vi)$/.test(lingua) ? -18 : parseFloat(getComputedStyle($('h1')).fontSize) * 1.27); fimY = marcas[5] + (celular ? 120 : H * 0.14); marcas[5] = fimY;
    // o grão da borracha: um ladrilho sorteado uma vez só
    grao = document.createElement('canvas'); grao.width = grao.height = 220; const q = grao.getContext('2d');
    for (let i = 0; i < 2600; i++) { q.fillStyle = Math.random() < 0.5 ? 'rgba(70,14,6,.17)' : 'rgba(255,190,165,.11)'; q.fillRect(Math.random() * 220, Math.random() * 220, 1.6, 1.6); }
}
// borda esquerda da pista em cada altura da página: cheia na largada, em curva para a esquerda, cheia de novo na chegada
function borda(y) {
    const cheia = W - 8 * L - (celular ? -0.02 * W : 0.02 * W), lado = W * (celular ? 0.21 : 0.3) - 8 * L;
    const ida = suave(H * 0.85, marcas[1] - H * 0.02, y), volta = suave(fimY - H * (celular ? 0.5 : 0.74), fimY - H * 0.06, y);
    return mix(mix(cheia, lado, ida), cheia, volta) + Math.sin(y / H * 1.5) * W * (celular ? 0 : 0.012) * ida * (1 - volta);
}
const raia = () => (celular ? 7.5 : 6.5);
const distancia = (y) => { for (let i = 1; i < marcas.length; i++) if (y < marcas[i]) return Math.max(0, i - 1 + (y - marcas[i - 1]) / (marcas[i] - marcas[i - 1])); return 5; };

function chao(sy) {
    g.fillStyle = '#2c684b'; g.fillRect(0, 0, W, H);
    const f = celular ? 150 : 210; g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = -((sy) % (2 * f)); y < H; y += 2 * f) g.fillRect(0, y, W, f); // grama cortada em faixas
    const passo = 14, caminho = (k) => { g.beginPath(); for (let y = -passo; y <= H + passo; y += passo) g.lineTo(borda(y + sy) + k * L, y); };
    caminho(0); for (let y = H + passo; y >= -passo; y -= passo) g.lineTo(borda(y + sy) + 8 * L, y); g.closePath(); g.fillStyle = '#b23f2b'; g.fill();
    g.save(); g.clip(); const p = g.createPattern(grao, 'repeat'); g.translate(0, -(sy % 220)); g.fillStyle = p; g.fillRect(0, 0, W, H + 220); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = celular ? 3 : 5; caminho(8); g.stroke(); caminho(0); g.stroke();
    const apaga = 0.3 + 0.62 * suave(H * 0.9, H * 1.6, sy + H / 2) * (1 - suave(fimY - H, fimY - H * 0.4, sy + H / 2)); // sob os textos grandes a tinta é gasta
    for (let k = 1; k < 8; k++) { g.strokeStyle = `rgba(255,255,255,${k >= raia() - 0.6 ? 0.92 : apaga})`; caminho(k); g.stroke(); }
    // linhas e números pintados
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    marcas.forEach((m, i) => {
        const y = (i ? m : largadaY) - sy; if (y < -H * 0.4 || y > H * 1.4) return; const e = borda(m);
        if (i === 0) { g.fillRect(e, y - L * 0.55, 8 * L, celular ? 5 : 9); g.font = `900 ${L * 0.62}px Placa`; for (let k = 0; k < 8; k++) if (k > (celular ? 6 : 5)) g.fillText(k + 1, e + (k + 0.5) * L, y - L * 0.75); return; }
        if (i === 5) { const c = L / 6; for (let a = 0; a < 48; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2) g.fillRect(e + a * c, y + b * c, c, c); g.fillRect(e, y - 4, 8 * L, 4); g.fillRect(e, y + 3 * c, 8 * L, 4); return; }
        g.fillRect(e, y, 8 * L, celular ? 5 : 9); const x = celular ? e + 7.5 * L : e + 7 * L, t = celular ? L * 1.15 : L * 1.75;
        g.font = `900 ${t}px Placa`; g.fillText(i, x, y + t * 0.86); g.font = `800 ${t * 0.3}px Placa`; g.fillText('KM', x, y + t * 1.16);
    });
}
// o corredor: um esqueleto visto de cima, e a sombra que ele projeta (cada ponto a uma altura cai no chão na direção do sol)
let fase = 0, forca = 0;
function pose(f, a) {
    const perna = (s) => { const c = Math.sin(f + s), v = Math.cos(f + s), coxa = a * 0.78 * c + 0.06 * a, dobra = a * (0.35 + 0.95 * Math.max(0, v)) + 0.05; const jx = 0.46 * Math.sin(coxa), jh = 0.94 - 0.46 * Math.cos(coxa); return { q: [0, 0.94], j: [jx, jh], p: [jx + 0.46 * Math.sin(coxa - dobra), Math.max(0.03, jh - 0.46 * Math.cos(coxa - dobra))] }; };
    const braco = (s) => { const b = a * 0.75 * Math.sin(f + s); const cx = 0.12 + 0.3 * Math.sin(b), ch = 1.46 - 0.3 * Math.cos(b); const d = b + 0.25 + a * 1.25; return { o: [0.1 * a, 1.46], c: [cx, ch], m: [cx + 0.27 * Math.sin(d), ch - 0.27 * Math.cos(d)] }; };
    return { pulo: a * 0.05 * Math.abs(Math.sin(f)), pd: perna(0), pe: perna(Math.PI), bd: braco(Math.PI), be: braco(0) };
}
function corredor(x, y, curva, giro) {
    const s = celular ? W * 0.17 : Math.min(L * 0.92, 150), p = pose(fase, 0.12 + 0.88 * forca); g.save(); g.translate(x, y); g.rotate(curva); g.lineCap = g.lineJoin = 'round';
    const sol = [Math.cos(giro), Math.sin(giro)], alt = 1.35, cai = ([f, h], lat = 0) => [lat * s + (h + p.pulo) * alt * s * sol[0], f * s + (h + p.pulo) * alt * s * sol[1]];
    const risco = (pts, w) => { g.lineWidth = w * s; g.beginPath(); pts.forEach((q) => g.lineTo(...q)); g.stroke(); };
    // sombra numa camada só, para os membros não escurecerem uns sobre os outros
    g.save(); g.strokeStyle = g.fillStyle = '#4a130a'; g.globalAlpha = 1; const so = sombra.getContext('2d'); g.restore();
    const R = s * 3.2; sombra.width = sombra.height = R * 2 * dpr; so.scale(dpr, dpr); so.translate(R, R); so.lineCap = so.lineJoin = 'round'; so.strokeStyle = so.fillStyle = '#3d0f07';
    const rs = (pts, w) => { so.lineWidth = w * s; so.beginPath(); pts.forEach((q) => so.lineTo(...q)); so.stroke(); };
    for (const [m, lat] of [[p.pd, 0.09], [p.pe, -0.09]]) { rs([cai(m.q, lat), cai(m.j, lat)], 0.17); rs([cai(m.j, lat), cai(m.p, lat)], 0.12); rs([cai(m.p, lat), cai([m.p[0] + 0.17, m.p[1]], lat)], 0.09); }
    for (const [m, lat] of [[p.bd, 0.2], [p.be, -0.2]]) { rs([cai(m.o, lat), cai(m.c, lat)], 0.1); rs([cai(m.c, lat), cai(m.m, lat)], 0.085); }
    rs([cai([0, 0.96]), cai([0.07 * forca, 1.42])], 0.31); const cab = cai([0.13 * forca + 0.02, 1.72]); so.beginPath(); so.arc(cab[0], cab[1], 0.135 * s, 0, 7); so.fill(); rs([cai([0.08 * forca, 1.45]), cab], 0.1);
    g.globalAlpha = 0.55; g.drawImage(sombra, -R, -R, R * 2, R * 2); g.globalAlpha = 1;
    // o corpo, de cima para baixo: pés, pernas, braços, camiseta, cabeça
    const pele = '#8d5a3c', de = ([f], lat) => [lat * s, f * s];
    for (const [m, lat] of [[p.pd, 0.1], [p.pe, -0.1]]) { g.strokeStyle = pele; risco([de(m.q, lat), de(m.j, lat), de(m.p, lat)], 0.13); g.strokeStyle = '#ffc22e'; risco([de(m.p, lat), [lat * s, (m.p[0] + 0.17) * s]], 0.13); g.strokeStyle = '#14201b'; risco([de(m.q, lat), de([m.j[0] * 0.6], lat)], 0.18); }
    for (const [m, lat] of [[p.bd, 0.27], [p.be, -0.27]]) { g.strokeStyle = pele; risco([de(m.o, lat * 0.85), de(m.c, lat * 1.12), de(m.m, lat * 0.85)], 0.1); }
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0.06 * s, 0.27 * s, 0.155 * s, Math.sin(fase) * 0.16 * forca, 0, 7); g.fill(); g.fillStyle = '#2c684b'; g.fillRect(-0.05 * s, -0.08 * s, 0.1 * s, 0.28 * s);
    g.fillStyle = '#1d120d'; g.beginPath(); g.arc(0, 0.15 * s, 0.125 * s, 0, 7); g.fill(); g.restore();
}
const sombra = document.createElement('canvas');

let inicio = 0, fim = 0, ult = 0, ultY = scrollY, sy = scrollY, km = 0, visto = '';
const hms = (s, d) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + (d ? x.toFixed(1).padStart(4, '0') : String(Math.floor(x)).padStart(2, '0')); };
const num = (n, c) => n.toLocaleString(LOCAL(), { minimumFractionDigits: c, maximumFractionDigits: c });
function resultado() {
    const t = fim ? hms((fim - inicio) / 1000, true).replace('.', virgula()) : '';
    const novo = t ? T('5 km em {0}. Na rua leva um pouco mais.', '5 km in {0}. On the road it takes a bit longer.').replace('{0}', t) : T('Falta pouco', 'Almost there'); if (novo !== visto) $('#resultado').textContent = visto = novo;
}
function laco(ms) {
    requestAnimationFrame(laco); if (document.hidden) return; const dt = Math.min(0.1, (ms - ult) / 1000) || 0.016; ult = ms;
    sy = scrollY; const passo = sy - ultY; ultY = sy; const y = sy + corredorY(); km = distancia(y);
    if (km > 0.01 && !inicio && passo) inicio = ms; if (km >= 5 && inicio && !fim) { fim = ms; resultado(); }
    fase += passo / (celular ? 46 : 62) + (forca > 0.03 ? dt * 1.2 * Math.sign(passo || 1) : 0); forca += ((calmo ? 0 : Math.min(1, Math.abs(passo) / 5)) - forca) * Math.min(1, dt * (passo ? 12 : 4));
    $('#tempo').textContent = hms(inicio ? ((fim || ms) - inicio) / 1000 : 0, true).replace('.', virgula()); $('#dist').textContent = num(km, 2);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); chao(sy); const d = (borda(y + 20) - borda(y - 20)) / 40, dentro = suave(H * 0.85, marcas[1], y) * (1 - suave(fimY - H * 0.74, fimY - H * 0.05, y));
    corredor(borda(y) + raia() * L, y - sy, -Math.atan(d), mix(Math.PI * 1.08, celular ? Math.PI * 1.62 : Math.PI * 2.07, dentro));
}
function contas() {
    const s = +$('#cinco').value; $('#cincoT').textContent = hms(s); const r = (d) => hms(s * (d / 5) ** 1.06), itens = [T('Ritmo', 'Pace'), '10 km', T('Meia', 'Half'), T('Maratona', 'Marathon')], v = [hms(s / 5) + '/km', r(10), r(21.0975), r(42.195)];
    $('#provas').innerHTML = itens.map((n, i) => `<div><dt>${n}</dt><dd>${v[i]}</dd></div>`).join('');
}
function traduzir() {
    raiz.lang = lg === 'pt' ? 'pt-BR' : 'en'; $$('[data-en]').forEach((e) => { e.dataset.pt ??= e.textContent; e.textContent = lg === 'pt' ? e.dataset.pt : e.dataset.en; });
    document.title = T('Vrumbi Treino: esta página tem 5 km', 'Vrumbi Treino: this page is 5 km long');
    idioma.textContent = lg === 'pt' ? 'EN' : 'PT'; idioma.setAttribute('aria-label', lg === 'pt' ? 'English' : 'Português'); visto = ''; resultado(); contas(); medir();
}
idioma.addEventListener('click', () => { lg = lg === 'pt' ? 'en' : 'pt'; localStorage.setItem('idioma', lg); traduzir(); });
$('#cinco').addEventListener('input', contas);
$('#denovo').addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); inicio = fim = 0; visto = ''; resultado(); ultY = 0; });
addEventListener('resize', medir); addEventListener('load', medir); const olho = new ResizeObserver(medir); [$('main'), ...$$('.caixa')].forEach((e) => olho.observe(e)); document.fonts.ready.then(medir); document.fonts.addEventListener('loadingdone', medir);
medir(); traduzir(); requestAnimationFrame(laco);
// os outros idiomas, com as bandeiras, e o movimento; sem eles o botão acima continua valendo
import('/idiomas/vida.js?v=2').then((m) => m.page(idioma, new URL('textos.js?v=1', document.baseURI).href, (k, diz) => { lingua = k; lg = k === 'pt' ? 'pt' : 'en'; dizer = diz; traduzir(); }, { cards: '.lado > *, .gift' })).catch(() => {});
