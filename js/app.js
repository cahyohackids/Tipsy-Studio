/* ═══════════════════════════════════════════
   TIPSY STUDIO — Main JavaScript
   Preloader, Navbar, Scroll Reveal, Commands
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Generate noise overlay texture
    generateNoise();

    // ── Preloader ──────────────────────────
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.classList.add('loaded');
        // Trigger hero entrance animations
        document.querySelectorAll('.hero-entrance').forEach(el => {
            el.classList.add('animate');
        });
    }, 2000);

    // ── Navbar Shrink on Scroll ────────────
    const navbar = document.getElementById('navbar');
    const handleNavbarScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });

    // ── Scroll Reveal (IntersectionObserver) ──
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));

    // ── Smooth Scroll (Nav Links) ──────────
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            // Close command palette if open
            closeCommandPalette();
        });
    });

    // ── Back to Top ────────────────────────
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ── Command Palette ────────────────────
    const commandPalette = document.getElementById('commandPalette');
    const cmdInput = document.getElementById('cmdInput');
    const cmdTrigger = document.getElementById('cmdTrigger');
    const cmdItems = document.querySelectorAll('.command-palette__item');

    function openCommandPalette() {
        commandPalette.classList.add('open');
        setTimeout(() => cmdInput.focus(), 100);
    }

    function closeCommandPalette() {
        commandPalette.classList.remove('open');
        cmdInput.value = '';
        filterCmdItems('');
    }

    function filterCmdItems(query) {
        const q = query.toLowerCase();
        cmdItems.forEach((item) => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(q) ? '' : 'none';
        });
    }

    // Trigger button
    if (cmdTrigger) {
        cmdTrigger.addEventListener('click', openCommandPalette);
    }

    // Keyboard shortcut: Ctrl+K / Cmd+K
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            if (commandPalette.classList.contains('open')) {
                closeCommandPalette();
            } else {
                openCommandPalette();
            }
        }
        if (e.key === 'Escape') {
            closeCommandPalette();
        }
    });

    // Click backdrop to close
    commandPalette.addEventListener('click', (e) => {
        if (e.target === commandPalette) {
            closeCommandPalette();
        }
    });

    // Filter input
    cmdInput.addEventListener('input', (e) => {
        filterCmdItems(e.target.value);
    });

    // Click command items
    cmdItems.forEach((item) => {
        item.addEventListener('click', () => {
            const target = document.querySelector(item.dataset.target);
            if (target) {
                closeCommandPalette();
                setTimeout(() => {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 150);
            }
        });
    });

    // ── Filter Bar (Project Categories) ────
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;
            projectCards.forEach((card) => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = '';
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        if (!card.dataset.category.includes(filter) && filter !== 'all') {
                            card.style.display = 'none';
                        }
                    }, 300);
                }
            });
        });
    });

    // ── Theme Switcher ─────────────────────
    const themeDots = document.querySelectorAll('.theme-dot');
    themeDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const theme = dot.dataset.theme;
            // Remove all theme classes
            document.body.classList.remove('theme-aurora', 'theme-void');

            if (theme === 'aurora') {
                document.body.classList.add('theme-aurora');
            } else if (theme === 'void') {
                document.body.classList.add('theme-void');
            }
            // 'neon' = default, no class needed

            // Update active state
            themeDots.forEach((d) => d.classList.remove('active'));
            dot.classList.add('active');
        });
    });

    // ── Contact Form (Prevent Default) ─────
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i data-lucide="check" style="width:18px;height:18px;"></i> Sent!';
            btn.disabled = true;
            btn.style.opacity = '0.7';
            if (typeof lucide !== 'undefined') lucide.createIcons();
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.disabled = false;
                btn.style.opacity = '1';
                if (typeof lucide !== 'undefined') lucide.createIcons();
                contactForm.reset();
            }, 2500);
        });
    }

    // ── Active Nav Link on Scroll ──────────
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navbar__link');

    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach((link) => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        },
        { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' }
    );
    sections.forEach((section) => navObserver.observe(section));
});

// ── Noise Generator ────────────────────────
function generateNoise() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.createImageData(256, 256);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        data[i] = v;       // R
        data[i + 1] = v;   // G
        data[i + 2] = v;   // B
        data[i + 3] = 255; // A
    }

    ctx.putImageData(imageData, 0, 0);
    const noiseEl = document.getElementById('noise');
    if (noiseEl) {
        noiseEl.style.backgroundImage = `url(${canvas.toDataURL('image/png')})`;
    }
}
