/* ═══════════════════════════════════════════
   TIPSY STUDIO — Interactions
   Custom Cursor, Magnetic, Text Scramble,
   Tilt, Smooth Scroll, Counters
   ═══════════════════════════════════════════ */

// ── Custom Cursor ────────────────────────
class CustomCursor {
    constructor() {
        this.dot = document.createElement('div');
        this.ring = document.createElement('div');
        this.dot.className = 'cursor-dot';
        this.ring.className = 'cursor-ring';
        document.body.appendChild(this.dot);
        document.body.appendChild(this.ring);

        this.pos = { x: 0, y: 0 };
        this.ringPos = { x: 0, y: 0 };
        this.visible = false;
        this.enlarged = false;
        this.magnetTarget = null;

        this.bindEvents();
        this.render();
    }

    bindEvents() {
        document.addEventListener('mousemove', (e) => {
            this.pos.x = e.clientX;
            this.pos.y = e.clientY;
            if (!this.visible) {
                this.visible = true;
                this.dot.style.opacity = '1';
                this.ring.style.opacity = '1';
            }
        });

        document.addEventListener('mousedown', () => {
            this.dot.classList.add('cursor-click');
            this.ring.classList.add('cursor-click');
        });

        document.addEventListener('mouseup', () => {
            this.dot.classList.remove('cursor-click');
            this.ring.classList.remove('cursor-click');
        });

        // Enlarge on interactive elements
        const interactives = document.querySelectorAll('a, button, .card, .project-card, .social-link, .filter-btn, .tech-item, input, textarea');
        interactives.forEach((el) => {
            el.addEventListener('mouseenter', () => {
                this.enlarged = true;
                this.ring.classList.add('cursor-enlarged');
                this.dot.classList.add('cursor-enlarged');
            });
            el.addEventListener('mouseleave', () => {
                this.enlarged = false;
                this.ring.classList.remove('cursor-enlarged');
                this.dot.classList.remove('cursor-enlarged');
            });
        });

        // Hide on mobile
        document.addEventListener('touchstart', () => {
            this.dot.style.display = 'none';
            this.ring.style.display = 'none';
        });
    }

    render() {
        // Smooth follow for ring
        this.ringPos.x += (this.pos.x - this.ringPos.x) * 0.15;
        this.ringPos.y += (this.pos.y - this.ringPos.y) * 0.15;

        this.dot.style.transform = `translate(${this.pos.x}px, ${this.pos.y}px)`;
        this.ring.style.transform = `translate(${this.ringPos.x}px, ${this.ringPos.y}px)`;

        requestAnimationFrame(() => this.render());
    }
}

// ── Text Scramble Effect ─────────────────
class TextScramble {
    constructor(el) {
        this.el = el;
        this.chars = '!<>-_\\/[]{}—=+*^?#_ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.frame = 0;
        this.queue = [];
        this.resolve = null;
    }

    setText(newText) {
        const oldText = this.el.innerText;
        const length = Math.max(oldText.length, newText.length);
        const promise = new Promise((resolve) => (this.resolve = resolve));
        this.queue = [];

        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }

        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        return promise;
    }

    update() {
        let output = '';
        let complete = 0;

        for (let i = 0; i < this.queue.length; i++) {
            let { from, to, start, end, char } = this.queue[i];

            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.chars[Math.floor(Math.random() * this.chars.length)];
                    this.queue[i].char = char;
                }
                output += `<span class="scramble-char">${char}</span>`;
            } else {
                output += from;
            }
        }

        this.el.innerHTML = output;

        if (complete === this.queue.length) {
            this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(() => this.update());
            this.frame++;
        }
    }
}

// ── Magnetic Button Effect ───────────────
class MagneticElement {
    constructor(el, strength = 0.3) {
        this.el = el;
        this.strength = strength;
        this.rect = el.getBoundingClientRect();

        el.addEventListener('mousemove', (e) => this.onMove(e));
        el.addEventListener('mouseleave', () => this.onLeave());
        window.addEventListener('resize', () => {
            this.rect = el.getBoundingClientRect();
        });
    }

    onMove(e) {
        this.rect = this.el.getBoundingClientRect();
        const x = e.clientX - this.rect.left - this.rect.width / 2;
        const y = e.clientY - this.rect.top - this.rect.height / 2;
        this.el.style.transform = `translate(${x * this.strength}px, ${y * this.strength}px)`;
        this.el.style.transition = 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
    }

    onLeave() {
        this.el.style.transform = 'translate(0, 0)';
        this.el.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    }
}

// ── 3D Card Tilt Effect ──────────────────
class TiltCard {
    constructor(el, maxTilt = 8) {
        this.el = el;
        this.maxTilt = maxTilt;
        this.shine = document.createElement('div');
        this.shine.className = 'tilt-shine';
        el.style.position = 'relative';
        el.style.overflow = 'hidden';
        el.appendChild(this.shine);

        el.addEventListener('mousemove', (e) => this.onMove(e));
        el.addEventListener('mouseleave', () => this.onLeave());
    }

    onMove(e) {
        const rect = this.el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const tiltX = (this.maxTilt * (0.5 - y)).toFixed(2);
        const tiltY = (this.maxTilt * (x - 0.5)).toFixed(2);

        this.el.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
        this.el.style.transition = 'transform 0.1s ease-out';

        // Shine effect
        this.shine.style.opacity = '1';
        this.shine.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(0,240,255,0.12) 0%, transparent 60%)`;
    }

    onLeave() {
        this.el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        this.el.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        this.shine.style.opacity = '0';
    }
}

// ── Animated Counter ─────────────────────
class AnimatedCounter {
    constructor(el, target, duration = 2000) {
        this.el = el;
        this.target = target;
        this.duration = duration;
        this.started = false;
    }

    start() {
        if (this.started) return;
        this.started = true;
        const startTime = performance.now();
        const suffix = this.el.dataset.suffix || '';

        const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / this.duration, 1);
            // Ease out expo
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(eased * this.target);
            this.el.textContent = current + suffix;

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                this.el.textContent = this.target + suffix;
            }
        };

        requestAnimationFrame(tick);
    }
}

// ── Split Text Reveal ────────────────────
function splitTextReveal() {
    document.querySelectorAll('.split-reveal').forEach((el) => {
        const text = el.textContent;
        const words = text.split(' ');
        el.innerHTML = words
            .map(
                (word, i) =>
                    `<span class="split-word" style="animation-delay:${i * 60}ms"><span class="split-word__inner">${word}</span></span>`
            )
            .join(' ');
    });
}

// ── Parallax on Scroll ───────────────────
function initParallax() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');

    if (parallaxElements.length === 0) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                parallaxElements.forEach((el) => {
                    const speed = parseFloat(el.dataset.parallax) || 0.5;
                    const rect = el.getBoundingClientRect();
                    const center = rect.top + rect.height / 2;
                    const offset = (center - window.innerHeight / 2) * speed * -0.1;
                    el.style.transform = `translateY(${offset}px)`;
                });
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// ── Smooth Scroll (Override native for buttery feel) ───
function initSmoothScroll() {
    // Add smooth scrolling class for CSS
    document.documentElement.classList.add('smooth-scroll-active');
}

// ══════════════════════════════════════════
// INIT ALL INTERACTIONS
// ══════════════════════════════════════════
function initInteractions() {
    // Custom Cursor (desktop only)
    if (window.matchMedia('(pointer: fine)').matches) {
        new CustomCursor();
        document.body.classList.add('custom-cursor-active');
    }

    // Magnetic buttons
    document.querySelectorAll('.btn-primary, .btn-pill, .social-link, .navbar__logo').forEach((el) => {
        new MagneticElement(el, 0.25);
    });

    // 3D Tilt on cards
    document.querySelectorAll('.card, .testimonial-card').forEach((el) => {
        new TiltCard(el, 6);
    });

    // 3D Tilt on project cards (lighter)
    document.querySelectorAll('.project-card').forEach((el) => {
        new TiltCard(el, 4);
    });

    // Text scramble on hero title
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
        // Clone text content to preserve gradient span
        const originalHTML = heroTitle.innerHTML;
        const scrambleTarget = document.createElement('span');
        scrambleTarget.className = 'scramble-target';

        // Only scramble the first line "Tipsy"
        const firstLine = heroTitle.childNodes[0];
        if (firstLine && firstLine.nodeType === Node.TEXT_NODE) {
            const scramble = new TextScramble(scrambleTarget);
            scrambleTarget.textContent = firstLine.textContent.trim();
            firstLine.replaceWith(scrambleTarget);

            // Trigger scramble after preloader
            setTimeout(() => {
                scramble.setText('Tipsy');
            }, 2200);
        }
    }

    // Animated counters
    document.querySelectorAll('[data-count]').forEach((el) => {
        const target = parseInt(el.dataset.count);
        const counter = new AnimatedCounter(el, target);
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    counter.start();
                    observer.unobserve(el);
                }
            },
            { threshold: 0.5 }
        );
        observer.observe(el);
    });

    // Split text reveal
    splitTextReveal();

    // Parallax
    initParallax();

    // Smooth scroll
    initSmoothScroll();

    // Typing effect for section labels
    document.querySelectorAll('.section-label').forEach((el) => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    el.classList.add('label-animate');
                    observer.unobserve(el);
                }
            },
            { threshold: 0.5 }
        );
        observer.observe(el);
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractions);
} else {
    initInteractions();
}
