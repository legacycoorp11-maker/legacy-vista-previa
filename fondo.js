// Fondo vivo de las cabeceras oscuras: una red de puntos que se mueve, datos que viajan
// por las líneas y, en la portada, pantallitas de LEGACY flotando a los lados del título.
// Todo se dibuja aquí (sin video): pesa poco, se detiene cuando no se ve y respeta
// a quien pidió menos movimiento en su equipo.
(() => {
  const secciones = [...document.querySelectorAll('.heroe, main > .oscura:first-child')];
  if (!secciones.length || !window.ResizeObserver) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const COLORES = ['#6f9df5', '#6f9df5', '#6f9df5', '#8fb4f2', '#5fd3b3', '#d4af37'];
  const TINTA = '#e3e9f3', TENUE = '#e3e9f35c', ORO = '#d4af37', MENTA = '#5fd3b3', AZUL = '#2d6be0', ROJO = '#ff9585';

  // Un destello redondo por color, hecho una sola vez.
  const destellos = {};
  const destello = c => destellos[c] || (destellos[c] = (() => {
    const t = document.createElement('canvas'); t.width = t.height = 64;
    const x = t.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, c); g.addColorStop(.22, c + '99'); g.addColorStop(1, c + '00');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return t;
  })());

  const redondo = (x, X, Y, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); };
  const barra = (x, X, Y, w, h, c) => { x.fillStyle = c; redondo(x, X, Y, w, h, h / 2); x.fill(); };
  const texto = (x, s, X, Y, tam, c, peso = 600, alin = 'left') => {
    x.font = `${peso} ${tam}px "Segoe UI",system-ui,sans-serif`; x.fillStyle = c; x.textAlign = alin; x.fillText(s, X, Y);
  };

  // Pantallitas del sistema, con datos inventados como en el resto del sitio.
  const PANTALLAS = {
    venta: ['Venta', 150, (x, w, h) => {
      [.42, .3, .5].forEach((a, i) => { barra(x, 14, 36 + i * 17, w * a, 6, TENUE); barra(x, w - 14 - w * .17, 36 + i * 17, w * .17, 6, TENUE); });
      x.strokeStyle = '#8fb4f240'; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(14, 93); x.lineTo(w - 14, 93); x.stroke(); x.setLineDash([]);
      texto(x, 'Total', 14, 112, 11, TENUE);
      texto(x, 'L 135.00', w - 14, 113, 16, ORO, 800, 'right');
      barra(x, 14, h - 28, w - 28, 18, AZUL); texto(x, 'Cobrar', w / 2, h - 15, 10, '#fff', 700, 'center');
    }],
    grafica: ['Ventas de la semana', 132, (x, w, h) => {
      const v = [40, 55, 48, 70, 62, 92, 74], ancho = (w - 28) / v.length;
      v.forEach((n, i) => { const alto = (h - 56) * n / 100; x.fillStyle = i === 5 ? ORO : MENTA; redondo(x, 14 + i * ancho + 3, h - 14 - alto, ancho - 6, alto, 3); x.fill(); });
      x.fillStyle = '#8fb4f240'; x.fillRect(14, h - 13, w - 28, 1);
    }],
    caja: ['Cierre de caja', 122, (x, w) => {
      texto(x, 'Debe haber', w / 2, 46, 10, TENUE, 600, 'center');
      texto(x, 'L 2,570.00', w / 2, 74, 21, TINTA, 800, 'center');
      barra(x, w / 2 - 44, 88, 88, 19, '#5fd3b32e'); texto(x, 'Cuadra ✓', w / 2, 101, 10, MENTA, 700, 'center');
    }],
    fiado: ['Fiado', 128, (x, w) => {
      ['#8fb4f24d', '#5fd3b34d', '#d4af374d'].forEach((c, i) => {
        const y = 34 + i * 27;
        x.fillStyle = c; x.beginPath(); x.arc(24, y + 7, 9, 0, 7); x.fill();
        barra(x, 40, y + 4, w * (.32 + i * .06), 6, TENUE);
        if (i < 2) barra(x, w - 14 - w * .2, y + 4, w * .2, 6, '#e3e9f38c'); else texto(x, 'Al día', w - 14, y + 11, 10, MENTA, 700, 'right');
      });
    }],
    factura: ['Factura', 160, (x, w, h) => {
      texto(x, 'FACTURA', 14, 42, 11, TINTA, 800);
      texto(x, 'CAI XXXXXX-XXXXXX', 14, 56, 8.5, TENUE, 500);
      [.5, .38].forEach((a, i) => { barra(x, 14, 68 + i * 15, w * a, 6, TENUE); barra(x, w - 14 - w * .18, 68 + i * 15, w * .18, 6, TENUE); });
      texto(x, 'L 3,100.00', w - 14, 118, 15, ORO, 800, 'right');
      x.strokeStyle = ROJO; x.lineWidth = 1.4; redondo(x, w / 2 - 40, h - 30, 80, 18, 4); x.stroke();
      texto(x, 'PRÁCTICA', w / 2, h - 17, 9, ROJO, 800, 'center');
    }],
  };
  const MARGEN = 26;   // espacio para el brillo alrededor de cada pantalla
  function pantalla(tipo, w, dpr) {
    const [titulo, h, dibujar] = PANTALLAS[tipo];
    const t = document.createElement('canvas');
    t.width = Math.ceil((w + MARGEN * 2) * dpr); t.height = Math.ceil((h + MARGEN * 2) * dpr);
    const x = t.getContext('2d'); x.scale(dpr, dpr); x.translate(MARGEN, MARGEN);
    x.shadowColor = '#2563d670'; x.shadowBlur = 24;
    redondo(x, 0, 0, w, h, 12); x.fillStyle = '#0f2a52eb'; x.fill();
    x.shadowBlur = 0; x.lineWidth = 1; x.strokeStyle = '#8fb4f25c'; x.stroke();
    x.save(); redondo(x, 0, 0, w, h, 12); x.clip();
    x.fillStyle = '#8fb4f214'; x.fillRect(0, 0, w, 22);
    [12, 20, 28].forEach(cx => { x.fillStyle = '#ffffff40'; x.beginPath(); x.arc(cx, 11, 2.3, 0, 7); x.fill(); });
    texto(x, titulo, 40, 15, 10, '#c3cee2');
    x.restore();
    dibujar(x, w, h);
    return { img: t, w, h };
  }

  function preparar(sec) {
    const lienzo = document.createElement('canvas');
    lienzo.className = 'fondo-vivo'; lienzo.setAttribute('aria-hidden', 'true');
    sec.prepend(lienzo); sec.classList.add('con-fondo');
    const s = { sec, lienzo, x: lienzo.getContext('2d'), w: 0, h: 0, dpr: 1, nodos: [], paquetes: [], pantallas: [], puntero: null, zona: null, visible: true, id: 0, antes: 0, ultimo: 0 };
    if (!s.x) return;
    new ResizeObserver(() => { medir(s); if (quieto.matches) pintar(s, 0); else arrancar(s); }).observe(sec);
    new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; s.visible ? arrancar(s) : parar(s); }).observe(sec);
    sec.addEventListener('pointermove', e => { const r = lienzo.getBoundingClientRect(); s.puntero = { x: e.clientX - r.left, y: e.clientY - r.top }; }, { passive: true });
    sec.addEventListener('pointerleave', () => { s.puntero = null; });
    return s;
  }

  function nuevo(s) {
    const ang = Math.random() * Math.PI * 2, vel = 6 + Math.random() * 16;
    return { x: Math.random() * s.w, y: Math.random() * s.h, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
      r: .9 + Math.random() * 1.4, c: COLORES[Math.random() * COLORES.length | 0], brilla: Math.random() < .17, fase: Math.random() * 6.3 };
  }

  function medir(s) {
    const w = s.sec.clientWidth, h = s.sec.clientHeight, dpr = Math.min(1.5, window.devicePixelRatio || 1);
    if (!w || !h) return;
    const cambioDpr = dpr !== s.dpr;
    s.lienzo.width = Math.round(w * dpr); s.lienzo.height = Math.round(h * dpr);
    s.x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cuantos = Math.round(Math.min(80, Math.max(22, w * h / 15000)));
    if (!s.nodos.length || Math.abs(cuantos - s.nodos.length) > cuantos * .2) { s.w = w; s.h = h; s.nodos = Array.from({ length: cuantos }, () => nuevo(s)); s.paquetes = []; }
    else s.nodos.forEach(n => { n.x *= w / s.w; n.y *= h / s.h; });
    s.w = w; s.h = h; s.dpr = dpr; s.alcance = w < 620 ? 110 : 150;

    // Zona del título: ahí el fondo se calma para que el texto se lea bien.
    const caja = s.sec.getBoundingClientRect();
    const partes = [...s.sec.querySelectorAll('h1, .entrada, .acciones > *')].map(e => e.getBoundingClientRect()).filter(r => r.width);
    if (partes.length) {
      const iz = Math.min(...partes.map(r => r.left)) - caja.left, de = Math.max(...partes.map(r => r.right)) - caja.left;
      const ar = Math.min(...partes.map(r => r.top)) - caja.top, ab = Math.max(...partes.map(r => r.bottom)) - caja.top;
      s.zona = { cx: (iz + de) / 2, cy: (ar + ab) / 2, rx: (de - iz) / 2 + 70, ry: (ab - ar) / 2 + 60, iz, de, ar, ab };
    }

    // Pantallitas solo en la portada y solo si caben a los lados del título.
    s.pantallas = [];
    if (s.sec.classList.contains('heroe') && s.zona) {
      const hueco = Math.min(s.zona.iz, w - s.zona.de), ancho = Math.min(210, hueco - 36);
      if (ancho >= 160) {
        const alto = s.zona.ab - s.zona.ar + 40;
        [['venta', 0, 0, -.05, .9], ['grafica', 0, .55, .04, .6], ['caja', 1, .04, .05, .7], ['fiado', 1, .58, -.04, 1]].forEach(([tipo, lado, y, giro, d], i) => {
          const p = pantalla(tipo, ancho, dpr);
          const libre = lado ? w - s.zona.de : s.zona.iz;
          p.x = (lado ? s.zona.de : 0) + (libre - ancho) / 2 + (i % 2 ? 10 : -10);
          p.y = s.zona.ar - 30 + y * alto;
          Object.assign(p, { giro, d, fase: i * 1.7, vel: .35 + i * .07 });
          s.pantallas.push(p);
        });
      }
    }
    if (cambioDpr) s.ultimo = 0;
  }

  function calma(s, px, py) {
    const z = s.zona; if (!z) return 1;
    const e = ((px - z.cx) / z.rx) ** 2 + ((py - z.cy) / z.ry) ** 2;
    return e >= 1 ? 1 : .38 + .62 * e;
  }

  function mover(s, dt, t) {
    const k = dt / 1000, m = 20;
    for (const n of s.nodos) {
      n.x += n.vx * k; n.y += n.vy * k;
      if (n.x < -m) n.x = s.w + m; else if (n.x > s.w + m) n.x = -m;
      if (n.y < -m) n.y = s.h + m; else if (n.y > s.h + m) n.y = -m;
    }
    // Datos que viajan de un punto a otro: cada tanto sale uno nuevo.
    if (t - s.ultimo > 380 && s.paquetes.length < 9) {
      s.ultimo = t;
      const a = s.nodos[Math.random() * s.nodos.length | 0];
      const b = s.nodos.find(o => o !== a && Math.hypot(o.x - a.x, o.y - a.y) < s.alcance * .9);
      if (b) s.paquetes.push({ a, b, t: 0, dur: 900 + Math.random() * 900, c: Math.random() < .5 ? ORO : MENTA });
    }
    s.paquetes = s.paquetes.filter(p => (p.t += dt / p.dur) < 1 && Math.hypot(p.b.x - p.a.x, p.b.y - p.a.y) < s.alcance * 1.15);
  }

  function pintar(s, t) {
    const x = s.x, D = s.alcance, seg = t / 1000;
    x.clearRect(0, 0, s.w, s.h);

    const px = s.puntero ? s.puntero.x / s.w - .5 : 0, py = s.puntero ? s.puntero.y / s.h - .5 : 0;
    for (const p of s.pantallas) {
      x.save();
      x.globalAlpha = .62;
      x.translate(p.x + p.w / 2 - px * 18 * p.d, p.y + p.h / 2 + Math.sin(seg * p.vel + p.fase) * 9 * p.d - py * 12 * p.d);
      x.rotate(p.giro + Math.sin(seg * p.vel * .7 + p.fase) * .012);
      x.drawImage(p.img, -p.w / 2 - MARGEN, -p.h / 2 - MARGEN, p.w + MARGEN * 2, p.h + MARGEN * 2);
      x.restore();
    }

    x.lineWidth = .8;
    const N = s.nodos;
    for (let i = 0; i < N.length; i++) {
      const a = N[i];
      for (let j = i + 1; j < N.length; j++) {
        const b = N[j], dx = a.x - b.x, dy = a.y - b.y;
        if (dx > D || dx < -D || dy > D || dy < -D) continue;
        const d = Math.sqrt(dx * dx + dy * dy); if (d > D) continue;
        const al = (1 - d / D) * .42 * calma(s, (a.x + b.x) / 2, (a.y + b.y) / 2);
        x.strokeStyle = `rgba(111,157,245,${al.toFixed(3)})`;
        x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
      }
    }
    if (s.puntero) {
      for (const n of N) {
        const d = Math.hypot(n.x - s.puntero.x, n.y - s.puntero.y); if (d > 170) continue;
        x.strokeStyle = `rgba(143,180,242,${((1 - d / 170) * .45).toFixed(3)})`;
        x.beginPath(); x.moveTo(s.puntero.x, s.puntero.y); x.lineTo(n.x, n.y); x.stroke();
      }
    }

    for (const n of N) {
      const c = calma(s, n.x, n.y);
      if (n.brilla) {
        x.globalAlpha = (.45 + .4 * Math.sin(seg * 1.4 + n.fase)) * c;
        x.drawImage(destello(n.c), n.x - 13, n.y - 13, 26, 26);
      }
      x.globalAlpha = .8 * c; x.fillStyle = n.c;
      x.beginPath(); x.arc(n.x, n.y, n.r, 0, 7); x.fill();
    }
    for (const p of s.paquetes) {
      const X = p.a.x + (p.b.x - p.a.x) * p.t, Y = p.a.y + (p.b.y - p.a.y) * p.t, c = calma(s, X, Y);
      x.globalAlpha = Math.sin(p.t * Math.PI) * c;
      x.drawImage(destello(p.c), X - 9, Y - 9, 18, 18);
      x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, 1.3, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
  }

  function cuadro(s, t) {
    const dt = s.antes ? Math.min(50, t - s.antes) : 16;
    s.antes = t;
    mover(s, dt, t); pintar(s, t);
    s.id = requestAnimationFrame(u => cuadro(s, u));
  }
  function arrancar(s) {
    if (s.id || quieto.matches || document.hidden || !s.visible || !s.w) return;
    s.antes = 0; s.id = requestAnimationFrame(t => cuadro(s, t));
  }
  function parar(s) { cancelAnimationFrame(s.id); s.id = 0; }

  const todos = secciones.map(preparar).filter(Boolean);
  const revisar = () => todos.forEach(s => { if (quieto.matches) { parar(s); pintar(s, 0); } else arrancar(s); });
  document.addEventListener('visibilitychange', () => todos.forEach(s => document.hidden ? parar(s) : arrancar(s)));
  quieto.addEventListener?.('change', revisar);
  requestAnimationFrame(revisar);
})();
