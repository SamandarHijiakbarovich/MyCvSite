// Qishki mavzu: orqa fonda yog'adigan qor. Faqat <html data-season="winter"> da yuklanadi.
(function () {
    const root = document.documentElement;
    const canvas = document.querySelector('.snow-canvas');
    if (!canvas) return;

    const KEY = 'snow';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, flakes = [], frame = 0, last = 0;

    const rand = (a, b) => a + Math.random() * (b - a);

    function makeFlake(anywhere) {
        const depth = Math.random();                    // 0 - uzoq, 1 - yaqin
        return {
            x: rand(0, w), y: anywhere ? rand(0, h) : -8,
            r: 0.8 + depth * 2.4,
            vy: 18 + depth * 42,                        // piksel/soniya
            sway: rand(6, 22), phase: rand(0, 6.28), speed: rand(0.3, 0.9),
            a: 0.3 + depth * 0.5
        };
    }

    function resize() {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const oldW = w, oldH = h;
        w = innerWidth; h = innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(130, Math.round(w * h / 9000));
        // Telefonda manzil paneli yashiringanda qor sakramasin: mavjud zarralar saqlanadi
        if (oldW !== w || !oldH) flakes = [];
        while (flakes.length < count) flakes.push(makeFlake(true));
        flakes.length = count;
    }

    function draw(now) {
        const dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.y += f.vy * dt;
            f.phase += f.speed * dt;
            if (f.y > h + 8) { flakes[i] = makeFlake(false); continue; }
            ctx.globalAlpha = f.a;
            ctx.beginPath();
            ctx.arc(f.x + Math.sin(f.phase) * f.sway, f.y, f.r, 0, 6.2832);
            ctx.fill();
        }
        frame = requestAnimationFrame(draw);
    }

    // Yagona joy: qor yog'ishi kerakmi yoki to'xtashi kerakmi
    function sync() {
        const on = !root.classList.contains('snow-off') && !reduced.matches && !document.hidden;
        if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(draw); }
        if (!on && frame) { cancelAnimationFrame(frame); frame = 0; }
    }

    function store(value) { try { localStorage.setItem(KEY, value); } catch { /* maxfiy rejim */ } }
    function read() { try { return localStorage.getItem(KEY); } catch { return null; } }

    window.toggleSnow = function () {
        store(root.classList.toggle('snow-off') ? 'off' : 'on');
        sync();
    };

    if (read() === 'off') root.classList.add('snow-off');
    resize();
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    sync();
})();
