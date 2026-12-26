// Entregable privado de Crafted Partners.
// El enlace es /para/#codigo. Los datos de cada negocio están cifrados en d/ y solo se abren con ese código.
// Para regenerar para.js: npm i three esbuild && npx esbuild src.js --bundle --minify --format=esm --outfile=para.js
import {
  WebGLRenderer, Scene, Color, Fog, PerspectiveCamera, DirectionalLight, HemisphereLight, MeshStandardMaterial,
  Mesh, PlaneGeometry, BoxGeometry, ExtrudeGeometry, InstancedMesh, Object3D, Group, TextureLoader, CanvasTexture,
  RepeatWrapping, SRGBColorSpace, PCFShadowMap, ACESFilmicToneMapping, Vector3,
} from 'three';
import { Font } from 'three/examples/jsm/loaders/FontLoader.js';

const $ = (s) => document.querySelector(s);
const HTML = document.documentElement;
const frag = new URLSearchParams(location.search);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const tramo = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const mezcla = (a, b, t) => a + (b - a) * t;

const FRASES = {
  es: { para: 'Preparado para ', desliza: 'Desliza', roto: 'Este enlace no está completo. Ábrelo desde el mensaje original.' },
  en: { para: 'Made for ', desliza: 'Scroll', roto: 'This link is incomplete. Please open it from the original message.' },
};

// ---------- Datos ----------
async function abrir(codigo) {
  const te = new TextEncoder();
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const nombre = hex(await crypto.subtle.digest('SHA-256', te.encode('archivo:' + codigo))).slice(0, 20);
  const r = await fetch('d/' + nombre + '.txt');
  if (!r.ok) throw new Error('sin archivo');
  const crudo = Uint8Array.from(atob((await r.text()).trim()), (c) => c.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', te.encode(codigo), 'PBKDF2', false, ['deriveKey']);
  const clave = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: crudo.slice(0, 16), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: crudo.slice(16, 28) }, clave, crudo.slice(28))));
}

// Texto con **negrita**, sin HTML dentro de los datos
function rico(el, texto) {
  texto.split('**').forEach((t, i) => { if (!t) return; if (i % 2) { const b = document.createElement('b'); b.textContent = t; el.append(b); } else el.append(t); });
  return el;
}
const nodo = (tag, texto, clase) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto) rico(e, texto); return e; };

// ---------- Guion: qué se ve y en qué pantalla de scroll ----------
function montarGuion(d) {
  const g = { textos: [], fin: 0 };
  const T = (a, b, dato, solo) => {
    const p = nodo('p', '', 't');
    if (solo) p.append(nodo('span', solo, 'solo'));
    rico(p, dato.t); if (dato.s) p.append(nodo('small', dato.s));
    $('#textos').append(p); g.textos.push({ a, b, el: p });
  };
  let y = 0;
  g.nombre = { a: 0, sale: 0.5, llega: 1.7, b: 2.5 };
  T(-1, 0.62, d.nombre.antes); T(1.45, 2.4, d.nombre.despues, d.nombre.letras.join(' ')); y = 2.5;
  if (d.numero) {
    g.numero = { a: y, llega: y + 0.6, cae: y + 1.45, caido: y + 2.05, b: y + 2.85 };
    T(y + 0.45, y + 1.5, d.numero.antes, d.numero.texto); T(y + 1.75, y + 2.75, d.numero.despues); y += 2.85;
  }
  if (d.pilas) {
    g.pilas = { a: y, llega: y + 0.6, sube: y + 1.3, arriba: y + 2.75, b: y + 3.5 };
    T(y + 0.45, y + 1.3, d.pilas.antes, String(d.pilas.tuyo)); T(y + 2.55, y + 3.4, d.pilas.despues, String(d.pilas.suyo)); y += 3.5;
  }
  if (d.guion) {
    const paso = 0.8;
    g.guion = { a: y, llega: y + 0.7, paso, b: y + 0.7 + d.guion.tomas.length * paso };
    T(y + 0.4, g.guion.b + 0.1, d.guion.texto);
    const pasos = nodo('span', '', 'pasos'); d.guion.tomas.forEach(([a, b, c]) => { const e = nodo('span'); e.append(nodo('b', a), nodo('span', b), nodo('small', c)); pasos.append(e); }); g.textos.at(-1).el.append(pasos); y = g.guion.b;
  }
  g.fin = y + 0.55;
  return g;
}

function montarCierre(d) {
  const f = $('#final');
  f.append(nodo('h2', d.cierre.titulo));
  const tres = nodo('div', '', 'tres');
  d.cierre.tres.forEach(([h, p]) => { const c = nodo('div'); c.append(nodo('h3', h), nodo('p', p)); tres.append(c); });
  const datos = nodo('div', '', 'datos');
  (d.cierre.datos || []).forEach(([n, p]) => { const c = nodo('div'); c.append(nodo('strong', n), nodo('p', p)); datos.append(c); });
  f.append(tres, datos, nodo('p', d.cierre.objetivo, 'obj'));
  const s = d.sesion, l = nodo('div', '', 'losa'), ul = nodo('ul');
  l.append(nodo('h2', s.titulo)); s.puntos.forEach((p) => ul.append(nodo('li', p))); l.append(ul, nodo('p', s.pide));
  if (s.whatsapp) {
    const a = nodo('a', s.boton, 'boton'); a.href = 'https://wa.me/' + s.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(s.mensaje); a.rel = 'noopener'; l.append(a);
  }
  const pie = nodo('div', '', 'pie'); pie.append(nodo('span', d.fuentes || ''));
  if (d.web !== false) { const w = nodo('a', 'craftedpartners.es'); w.href = 'https://craftedpartners.es/'; pie.append(w); }
  f.append(l, pie);
}

// ---------- Escena ----------
async function montarEscena(d, g) {
  const lienzo = $('#lienzo');
  const r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  r.toneMapping = ACESFilmicToneMapping; r.outputColorSpace = SRGBColorSpace;
  const [letras, tex] = await Promise.all([
    window.LETRAS || fetch('letras.json').then((x) => x.json()),
    new TextureLoader().loadAsync(window.HORMIGON || '/img/hormigon.webp'),
  ]);
  await document.fonts.load("900 40px 'Big Shoulders Display'").catch(() => {});
  await document.fonts.load("800 40px 'Inter Tight'").catch(() => {});
  const fuente = new Font(letras);
  tex.wrapS = tex.wrapT = RepeatWrapping; tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  const hormigon = (rep, color = 0xffffff, relieve = 1.4) => {
    const t = tex.clone(); t.repeat.set(rep, rep); t.needsUpdate = true;
    return new MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: relieve, roughness: 0.94, metalness: 0, color });
  };
  const esc = new Scene(); const niebla = new Color(0xb9b7b3); esc.background = niebla; esc.fog = new Fog(niebla, 26, 80);
  const cam = new PerspectiveCamera(40, 1, 0.05, 160);
  const cielo = new HemisphereLight(0xffffff, 0x8d8a85, 1); const sol = new DirectionalLight(0xfffaf3, 3);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; sol.shadow.radius = 3;
  esc.add(cielo, sol, sol.target);
  const pon = (m, padre = esc) => { m.castShadow = m.receiveShadow = true; padre.add(m); return m; };

  // Muro y suelo continuos: todas las paradas están en la misma casa
  const ANCHO = 120, ALTO = 60;
  const muro = pon(new Mesh(new PlaneGeometry(ANCHO, ALTO), hormigon(1, 0xc9c6c0))); muro.castShadow = false; muro.position.set(40, ALTO / 2, 0);
  muro.material.map.repeat.set(ANCHO / 7, ALTO / 7);
  const suelo = pon(new Mesh(new PlaneGeometry(ANCHO, 50), hormigon(1, 0x55544f))); suelo.castShadow = false; suelo.rotation.x = -Math.PI / 2; suelo.position.set(40, 0, 25);
  suelo.material.map.repeat.set(ANCHO / 6, 50 / 6);
  // Vigas fuera de plano: dan las sombras en diagonal de la portada de la web
  const mv = new MeshStandardMaterial({ color: 0x111111 });
  for (let i = 0; i < 14; i++) { const v = new Mesh(new BoxGeometry(170, 0.75, 0.75), mv); v.position.set(40, -26 + i * 9.4, 30); v.rotation.z = -0.42; v.castShadow = true; esc.add(v); }

  const mLetra = hormigon(0.42, 0xf3f1ec, 1.8);
  // Palabra en relieve; devuelve un grupo con cada letra suelta
  function palabra(txt, alto, fondo, material, hueco = 0.035) {
    const gr = new Group(); let x = 0; const k = alto / 0.8;
    for (const ch of txt.toUpperCase()) {
      const gl = letras.glyphs[ch] || letras.glyphs[ch.normalize('NFD')[0]]; if (!gl) continue;
      const formas = fuente.generateShapes(letras.glyphs[ch] ? ch : ch.normalize('NFD')[0], k);
      const av = (gl.ha / letras.resolution) * k;
      if (formas.length) {
        const geo = new ExtrudeGeometry(formas, { depth: fondo, curveSegments: 6, bevelEnabled: true, bevelSize: alto * 0.012, bevelThickness: alto * 0.012, bevelSegments: 2 });
        geo.translate(-av / 2, 0, 0); const m = pon(new Mesh(geo, material), gr); m.position.x = x + av / 2; m.userData.av = av;
      }
      x += av + alto * hueco;
    }
    gr.userData.ancho = x - alto * hueco; return gr;
  }

  // 1 · Su nombre
  const X1 = 0, Y1 = 1.0; const nombre = new Group(); esc.add(nombre);
  const lineas = d.nombre.letras.map((t) => palabra(t, 1.5, 0.75, mLetra));
  const W1 = 5.4; let yy = 0;
  [...lineas].reverse().forEach((l) => { const s = Math.min(W1 / l.userData.ancho, 1.5); l.scale.set(s, s, 1); l.position.set(-W1 / 2, yy, 0); if (l.userData.ancho * s < W1 - 0.01) l.position.x = -(l.userData.ancho * s) / 2; yy += 1.5 * s + 0.22; nombre.add(l); });
  const H1 = yy - 0.22; nombre.position.set(X1, Y1, 0);

  // 2 · El número (o la palabra) con lo que le sobra
  const X2 = 16; let numero, W2 = 5.6, H2 = 0;
  if (g.numero) {
    numero = palabra(d.numero.texto, 1, 0.62, mLetra, 0.075); const s = W2 / numero.userData.ancho; H2 = s;
    numero.scale.setScalar(s); numero.position.set(X2 - W2 / 2, 2.1, 0); numero.userData.x = X2; esc.add(numero);
    // Reparto final: al caer lo que sobra, el resto se junta y queda el correcto
    const ls = numero.children; const quedan = ls.filter((_, i) => !d.numero.sobran.includes(i));
    const total = quedan.reduce((a, l) => a + l.userData.av + 0.075, -0.075); let x = (numero.userData.ancho - total) / 2;
    ls.forEach((l, i) => { l.userData.x0 = l.position.x; l.userData.cae = d.numero.sobran.includes(i); });
    quedan.forEach((l) => { l.userData.x1 = x + l.userData.av / 2; x += l.userData.av + 0.075; });
  }

  // 3 · Las pilas: una losa por comentario
  const X3 = 34, hl = 0.115, D = 0.95, WL = 1.5; let altoPila = 0;
  if (g.pilas) {
    const { tuyo, suyo } = d.pilas; altoPila = suyo * hl;
    const mat = hormigon(0.5, 0xffffff, 1.2); const im = new InstancedMesh(new BoxGeometry(WL, hl * 0.86, D), mat, tuyo + suyo);
    const o = new Object3D(); let s = 7; const az = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
    const losa = (i, x, n) => { o.position.set(x + az() * 0.07, hl * (n + 0.5), 1.35 + az() * 0.06); o.rotation.y = az() * 0.07; o.updateMatrix(); im.setMatrixAt(i, o.matrix); const v = 0.62 + az() * 0.2; im.setColorAt(i, new Color(v, v, v * 0.985)); };
    for (let n = 0; n < tuyo; n++) losa(n, X3 - 1.15, n); for (let n = 0; n < suyo; n++) losa(tuyo + n, X3 + 0.95, n);
    im.frustumCulled = false; pon(im).userData.x = X3;
    // Comentarios reales sobre el canto de algunas losas
    (d.pilas.citas || []).forEach((c, i, todas) => {
      const n = Math.round(((i + 0.55) / todas.length) * (suyo - 6)) + 4;
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 150; const x = cv.getContext('2d');
      x.fillStyle = '#17181a'; x.fillRect(0, 0, 1024, 150); x.fillStyle = '#f4f3f0'; x.textBaseline = 'middle'; x.textAlign = 'center';
      let px = 84; do { x.font = `800 ${px}px 'Inter Tight',sans-serif`; px -= 4; } while (x.measureText('«' + c + '»').width > 960);
      x.fillText('«' + c + '»', 512, 80);
      const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
      const placa = pon(new Mesh(new BoxGeometry(WL * 1.08, WL * 1.08 * 150 / 1024, 0.05), [mv, mv, mv, mv, new MeshStandardMaterial({ map: t, roughness: 0.8 }), mv]));
      placa.userData.x = X3; placa.position.set(X3 + 0.95, hl * n, 1.35 + D / 2 + 0.06);
    });
  }

  // 4 · El guion: una losa de pie por toma
  const X4 = 51, SEP = 2.6, WM = 1.7, HM = 2.75;
  if (g.guion) d.guion.tomas.forEach(([seg, frase, plano], i) => {
    const m = pon(new Mesh(new BoxGeometry(WM, HM, 0.34), hormigon(0.62, 0xd9d6cf, 1.2))); m.position.set(X4 + i * SEP, HM / 2, 1.2); m.userData.x = X4 + i * SEP; m.rotation.y = i % 2 ? -0.05 : 0.05;
    const cv = document.createElement('canvas'); cv.width = 1020; cv.height = 1650; const x = cv.getContext('2d');
    x.fillStyle = '#111214'; x.font = "900 150px 'Big Shoulders Display',sans-serif"; x.fillText(seg, 90, 210);
    x.fillRect(90, 262, 840, 5);
    const parte = (txt, font, alto, y0) => { x.font = font; let l = '', y = y0; for (const p of txt.split(' ')) { if (x.measureText(l + p).width > 840) { x.fillText(l.trim(), 90, y); y += alto; l = ''; } l += p + ' '; } x.fillText(l.trim(), 90, y); return y; };
    parte(frase, "800 122px 'Inter Tight',sans-serif", 134, 430);
    x.fillStyle = '#2f3032'; parte(plano, "600 62px 'Inter Tight',sans-serif", 78, 1400);
    const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
    const p = new Mesh(new PlaneGeometry(WM, HM), new MeshStandardMaterial({ map: t, transparent: true, roughness: 0.95 })); p.receiveShadow = true; p.position.z = 0.173; m.add(p);
  });

  // ---------- Cámara ----------
  let claves = [], W = 1, H = 1, alto = 1;
  function claves_() {
    const v = Math.tan((cam.fov * Math.PI) / 360), h = v * cam.aspect, ancha = cam.aspect > 1;
    // Distancia para que quepa un objeto de w × hh dejando sitio al texto
    const dist = (w, hh, mw = 0.88, mh = 0.42) => Math.max(w / (2 * h) / mw, hh / (2 * v) / mh);
    const K = (s, px, py, pz, lx, ly, lz, luz, sx, fov = cam.userData.fov) => ({ fov, s, p: new Vector3(px, py, pz), l: new Vector3(lx, ly, lz), luz, sx });
    const baja = (z) => z * v * (ancha ? 0.16 : 0.2); // baja la mira: el objeto queda por encima del texto
    const c = [], y1 = Y1 + H1 / 2, z1 = dist(W1, H1, ancha ? 0.62 : 0.88);
    c.push(K(0, -W1 * 0.36, Y1 + H1 * 0.8, 1.5, -W1 * 0.2, Y1 + H1 * 0.72, 0.4, 0.1, -1.7));
    c.push(K(g.nombre.sale, -W1 * 0.12, Y1 + H1 * 0.74, 1.62, W1 * 0.02, Y1 + H1 * 0.66, 0.4, 0.2, -1.35));
    c.push(K(g.nombre.llega, z1 * 0.1, y1 + z1 * 0.04, z1 + 0.75, 0, y1 - baja(z1), 0.4, 1, -0.95));
    c.push(K(g.nombre.b, z1 * 0.03, y1 + z1 * 0.02, z1 * 0.97 + 0.75, 0.1, y1 - baja(z1), 0.4, 1, -0.82));
    if (g.numero) {
      const n = g.numero, z = dist(W2, H2, ancha ? 0.6 : 0.9), y = 2.1 + H2 / 2, b = baja(z);
      c.push(K(n.llega, X2 - z * 0.08, y + 0.1, z + 0.4, X2, y - b, 0, 1, -0.5), K(n.cae, X2, y, z + 0.3, X2, y - b, 0, 1, -0.44));
      c.push(K(n.caido, X2 + z * 0.04, y - 0.25, z + 0.4, X2, y - b * 1.15, 0, 1, -0.46), K(n.b, X2 + z * 0.06, y - 0.2, z + 0.2, X2, y - b * 1.15, 0, 1, -0.5));
    }
    if (g.pilas) {
      const n = g.pilas, z = dist(4.2, 1.6, ancha ? 0.5 : 0.95), top = altoPila;
      c.push(K(n.llega, X3 - 0.5, 1.7, z + 1.4, X3 - 0.05, 0.95 - baja(z) * 0.4, 1.3, 1, -0.3), K(n.sube, X3 - 0.45, 1.6, z + 1.2, X3 + 0.05, 1.0 - baja(z) * 0.4, 1.3, 1, -0.2));
      const zc = dist(ancha ? 2.1 : 2.75, 1.4, ancha ? 0.4 : 0.92), xc = X3 + (ancha ? 0.85 : 0.4);
      c.push(K(n.sube + 0.3, xc - 0.1, 3.4, zc + 1.9, xc, 3.9, 1.3, 1, -0.15), K(n.arriba - 0.3, xc - 0.1, top - 3, zc + 1.9, xc, top - 2.4, 1.3, 1, 0.1));
      // Desde arriba se ve lo pequeña que es la otra pila
      const F = ancha ? 62 : 75, cy = top + 3.8, cz = 5.6, ang = ((40 + F / 2 - (ancha ? 10 : 7)) * Math.PI) / 180, ly = cy - (cz - 1.2) * Math.tan(ang), lx = X3 + (ancha ? -0.4 : 0.1);
      c.push(K(n.arriba, lx + 0.1, cy, cz, lx, ly, 1.2, 1, 0.15, F), K(n.b, lx + 0.05, cy + 0.7, cz, lx, ly, 1.2, 1, 0.2, F));
    }
    if (g.guion) {
      const n = g.guion, z = dist(WM, HM, ancha ? 0.3 : 0.86, ancha ? 0.72 : 0.56), off = ancha ? -z * h * 0.3 : 0, b = ancha ? 0 : z * v * 0.22;
      d.guion.tomas.forEach((_, i) => { const x = X4 + i * SEP + off, s = n.llega + i * n.paso; c.push(K(s, x - 0.12, HM / 2 + 0.05, z + 1.4, x, HM / 2 - b, 1.3, 1, -0.42 + i * 0.03), K(s + n.paso * 0.45, x + 0.08, HM / 2 + 0.05, z + 1.34, x, HM / 2 - b, 1.3, 1, -0.4 + i * 0.03)); });
      const x = X4 + ((d.guion.tomas.length - 1) * SEP) / 2, zz = dist(d.guion.tomas.length * SEP, HM);
      c.push(K(g.fin, x, 2.4, Math.min(zz, 22), x, 1.3, 1, 0.04, 0.5));
    } else { const u = c[c.length - 1]; c.push({ ...u, s: g.fin, luz: 0.04 }); }
    claves = c;
  }
  const p = new Vector3(), m = new Vector3(), dirSol = new Vector3();
  function pintar(s) {
    let i = 0; while (i < claves.length - 2 && s > claves[i + 1].s) i++;
    const a = claves[i], b = claves[i + 1], t = suave(a.s, b.s, s);
    p.lerpVectors(a.p, b.p, t); m.lerpVectors(a.l, b.l, t);
    // Los viajes largos se alejan del muro a mitad de camino
    const salto = Math.abs(b.p.x - a.p.x); if (salto > 6) p.z += Math.sin(t * Math.PI) * 2.2;
    cam.fov = mezcla(a.fov, b.fov, t); cam.updateProjectionMatrix(); cam.position.copy(p); cam.lookAt(m);
    const luz = mezcla(a.luz, b.luz, t), sx = mezcla(a.sx, b.sx, t);
    dirSol.set(sx, 0.95, 1.05 + luz * 0.25).normalize(); sol.target.position.copy(m); sol.position.copy(m).addScaledVector(dirSol, 60);
    const lado = Math.min(15, 5.5 + p.distanceTo(m) * 0.55), sc = sol.shadow.camera; sc.left = -lado; sc.right = lado; sc.top = lado; sc.bottom = -lado; sc.near = 5; sc.far = 110; sc.updateProjectionMatrix();
    sol.intensity = 0.55 + 3.3 * luz; cielo.intensity = 0.05 + 0.72 * luz; niebla.setRGB(0.012 + 0.47 * luz, 0.013 + 0.46 * luz, 0.015 + 0.44 * luz);
    for (const o of esc.children) if (o.userData.x !== undefined) o.visible = Math.abs(o.userData.x - m.x) < 14;
    if (numero) {
      const k = tramo(g.numero.cae, g.numero.caido, s), junta = suave(0.55, 1, k);
      numero.children.forEach((l, j) => {
        if (!l.userData.cae) { l.position.x = mezcla(l.userData.x0, l.userData.x1, junta); return; }
        const kk = tramo(j * 0.012, 0.72 + j * 0.012, k), suelo_ = -2.1 / numero.scale.x + 0.1;
        const y = Math.max(suelo_, -9 * kk * kk + 0.25 * kk); l.position.set(l.userData.x0 + kk * (j % 2 ? 0.35 : -0.3), y, kk * 1.1); l.rotation.set(-0.3 * kk - Math.sin(kk * Math.PI) * 0.5, 0, kk * (j % 2 ? -0.24 : 0.2));
      });
    }
    r.render(esc, cam);
  }
  function medir() {
    const e = $('#escena'); W = e.clientWidth; H = e.clientHeight; alto = innerHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, W * H > 3e6 ? 1 : 2)); r.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.userData.fov = cam.aspect < 1 ? 48 : 38; cam.updateProjectionMatrix(); claves_();
  }
  return { pintar, medir, compila: () => r.compile(esc, cam) };
}

// ---------- Arranque ----------
async function arranca() {
  let d;
  try {
    d = window.DATOS || (await abrir(decodeURIComponent(location.hash.slice(1))));
  } catch (e) {
    const a = $('#aviso'); a.textContent = FRASES[(navigator.language || 'es').startsWith('en') ? 'en' : 'es'].roto; a.hidden = false; return;
  }
  document.title = d.para + ' · Crafted Partners'; const fr = FRASES[d.idioma] || FRASES.es; HTML.lang = d.idioma || 'es'; $('#para').textContent = fr.para + d.para; $('#sigue span').textContent = fr.desliza;
  const g = montarGuion(d); montarCierre(d);
  const ev = (n) => { if (location.hostname === 'craftedpartners.es' && window.goatcounter?.count) window.goatcounter.count({ path: n, title: n, event: true }); };
  let e3;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || frag.has('plano');
  if (!quieto) try { e3 = await montarEscena(d, g); } catch (e) { console.warn(e); }
  if (!e3) { HTML.classList.add('plano'); return; }
  const viaje = $('#viaje'), cuenta = $('#cuenta'), sigue = $('#sigue'); let paso = 1, ahora = 0, pend = false, ultimo = 0;
  const medir = () => { paso = $('#escena').clientHeight; viaje.style.height = (g.fin + 1) * paso + 'px'; e3.medir(); };
  const donde = () => Math.min(g.fin, Math.max(0, -viaje.getBoundingClientRect().top / paso));
  function cuadro(t) {
    const meta = donde(), dt = Math.min(0.1, (t - ultimo) / 1000 || 0.016); ultimo = t;
    ahora += (meta - ahora) * (1 - Math.exp(-dt * 9)); if (Math.abs(meta - ahora) < 0.0006) ahora = meta;
    poner(ahora);
    if (ahora !== meta) requestAnimationFrame(cuadro); else pend = false;
  }
  function poner(s) {
    e3.pintar(s);
    for (const x of g.textos) { const o = Math.min(x.a < 0 ? 1 : suave(x.a, x.a + 0.25, s), 1 - suave(x.b - 0.2, x.b, s)); x.el.style.opacity = o; x.el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; x.el.style.transform = `translateY(${(s < (x.a + x.b) / 2 ? 1 - o : o - 1) * 18}px)`; }
    if (g.pilas) { const n = g.pilas, o = Math.min(suave(n.a + 0.4, n.a + 0.65, s), 1 - suave(n.b - 0.1, n.b + 0.1, s)); cuenta.style.opacity = o; cuenta.textContent = Math.round(mezcla(d.pilas.tuyo, d.pilas.suyo, suave(n.sube + 0.1, n.arriba - 0.12, s))); }
    sigue.style.opacity = s > 0.25 ? 0 : 1;
  }
  const mover = () => { if (!pend) { pend = true; ultimo = performance.now(); requestAnimationFrame(cuadro); } };
  medir(); e3.compila(); ahora = donde(); poner(ahora); HTML.classList.add('lista');
  addEventListener('scroll', mover, { passive: true });
  let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth === ancho && 'ontouchstart' in window) return; ancho = innerWidth; const s = donde(); medir(); scrollTo(0, s * paso); ahora = s; poner(s); });
  if (frag.has('prueba')) window.irA = (s) => { ahora = s; poner(s); };
  new IntersectionObserver((es, o) => es.forEach((x) => { if (x.isIntersecting) { ev('entregable-leido'); o.disconnect(); } }), { threshold: 0.2 }).observe($('#final .losa'));
  ev('entregable-abierto');
}
arranca();
