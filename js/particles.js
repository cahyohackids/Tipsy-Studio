/* ═══════════════════════════════════════════
   TIPSY STUDIO — Particle System & Visual FX
   Canvas particles, Gradient Orb, Dot Grid
   ═══════════════════════════════════════════ */

// ── Floating Particles ───────────────────
class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 120 };
        this.animationId = null;
        this.isVisible = true;

        this.resize();
        this.createParticles();
        this.bindEvents();
        this.animate();
    }

    resize() {
        const hero = this.canvas.closest('.hero') || this.canvas.parentElement;
        this.canvas.width = hero.offsetWidth;
        this.canvas.height = hero.offsetHeight;
    }

    createParticles() {
        this.particles = [];
        const count = Math.min(Math.floor((this.canvas.width * this.canvas.height) / 12000), 80);

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * 0.4,
                speedY: (Math.random() - 0.5) * 0.4,
                opacity: Math.random() * 0.5 + 0.1,
                hue: Math.random() > 0.5 ? 185 : 260, // cyan or violet
            });
        }
    }

    bindEvents() {
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticles();
        });

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        // Reduce animation when not visible
        const observer = new IntersectionObserver(
            (entries) => {
                this.isVisible = entries[0].isIntersecting;
            },
            { threshold: 0.1 }
        );
        observer.observe(this.canvas);
    }

    drawParticle(p) {
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fillStyle = `hsla(${p.hue}, 100%, 75%, ${p.opacity})`;
        this.ctx.fill();
    }

    drawConnections() {
        const maxDist = 100;
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    const opacity = (1 - dist / maxDist) * 0.15;
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(0, 240, 255, ${opacity})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }

    update() {
        this.particles.forEach((p) => {
            p.x += p.speedX;
            p.y += p.speedY;

            // Mouse repulsion
            if (this.mouse.x !== null) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < this.mouse.radius) {
                    const force = (this.mouse.radius - dist) / this.mouse.radius;
                    p.x += (dx / dist) * force * 2;
                    p.y += (dy / dist) * force * 2;
                }
            }

            // Wrap around edges
            if (p.x < -10) p.x = this.canvas.width + 10;
            if (p.x > this.canvas.width + 10) p.x = -10;
            if (p.y < -10) p.y = this.canvas.height + 10;
            if (p.y > this.canvas.height + 10) p.y = -10;

            // Gentle opacity pulse
            p.opacity += (Math.random() - 0.5) * 0.01;
            p.opacity = Math.max(0.05, Math.min(0.5, p.opacity));
        });
    }

    animate() {
        if (this.isVisible) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.update();
            this.drawConnections();
            this.particles.forEach((p) => this.drawParticle(p));
        }
        this.animationId = requestAnimationFrame(() => this.animate());
    }
}

// ── Animated Gradient Mesh Orb ───────────
class GradientOrb {
    constructor(selector) {
        this.el = document.querySelector(selector);
        if (!this.el) return;
        this.time = 0;
        this.animate();
    }

    animate() {
        this.time += 0.005;

        const x1 = 30 + Math.sin(this.time * 0.7) * 15;
        const y1 = 30 + Math.cos(this.time * 0.5) * 15;
        const x2 = 70 + Math.sin(this.time * 0.9) * 10;
        const y2 = 60 + Math.cos(this.time * 0.6) * 10;
        const blur1 = 40 + Math.sin(this.time) * 10;

        this.el.style.background = `
      radial-gradient(circle at ${x1}% ${y1}%,
        rgba(0, 240, 255, 0.3),
        transparent 50%),
      radial-gradient(circle at ${x2}% ${y2}%,
        rgba(139, 92, 246, 0.25),
        transparent 50%),
      radial-gradient(circle at 50% 50%,
        rgba(217, 70, 239, 0.15),
        transparent 60%)
    `;
        this.el.style.filter = `blur(${blur1}px)`;

        requestAnimationFrame(() => this.animate());
    }
}

// ── Dot Grid Background ──────────────────
class DotGrid {
    constructor() {
        this.element = document.createElement('div');
        this.element.className = 'dot-grid';
        this.element.setAttribute('aria-hidden', 'true');

        // Insert after hero section
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.position = 'relative';
            hero.insertBefore(this.element, hero.firstChild);
        }
    }
}

// ── Glow Trail Effect (follows cursor) ───
class GlowTrail {
    constructor() {
        this.trails = [];
        this.maxTrails = 8;
        this.container = document.createElement('div');
        this.container.className = 'glow-trail-container';
        this.container.setAttribute('aria-hidden', 'true');
        document.body.appendChild(this.container);

        for (let i = 0; i < this.maxTrails; i++) {
            const dot = document.createElement('div');
            dot.className = 'glow-trail-dot';
            dot.style.opacity = (1 - i / this.maxTrails) * 0.3;
            dot.style.width = dot.style.height = `${8 - i * 0.6}px`;
            this.container.appendChild(dot);
            this.trails.push({ el: dot, x: 0, y: 0 });
        }

        this.targetX = 0;
        this.targetY = 0;

        document.addEventListener('mousemove', (e) => {
            this.targetX = e.clientX;
            this.targetY = e.clientY;
        });

        // Only on desktop
        if (window.matchMedia('(pointer: fine)').matches) {
            this.animate();
        }
    }

    animate() {
        let prevX = this.targetX;
        let prevY = this.targetY;

        this.trails.forEach((trail, i) => {
            const speed = 0.3 - i * 0.025;
            trail.x += (prevX - trail.x) * speed;
            trail.y += (prevY - trail.y) * speed;
            trail.el.style.transform = `translate(${trail.x}px, ${trail.y}px)`;
            prevX = trail.x;
            prevY = trail.y;
        });

        requestAnimationFrame(() => this.animate());
    }
}

// ── Scan Line Decoration ─────────────────
function createScanLines() {
    const scanline = document.createElement('div');
    scanline.className = 'scan-line';
    scanline.setAttribute('aria-hidden', 'true');

    const hero = document.querySelector('.hero');
    if (hero) {
        hero.appendChild(scanline);
    }
}

// ══════════════════════════════════════════
// INIT ALL VISUAL EFFECTS
// ══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
    // Wait for preloader to finish
    setTimeout(() => {
        // Particle System in hero
        new ParticleSystem('particleCanvas');

        // Animated gradient orb
        new GradientOrb('.hero__orb');

        // Dot grid background
        new DotGrid();

        // Glow trail (desktop only)
        if (window.matchMedia('(pointer: fine)').matches) {
            new GlowTrail();
        }

        // Scan lines
        createScanLines();
    }, 100);
});
