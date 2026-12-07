/* ==========================================================================
   MAIN INTERACTION CONTROLLER
   Lenis Smooth Scroll, 3D Card Tilt, Scroll Spy, Preloader & Modal
   ========================================================================== */

(function () {
    // ----------------------------------------------------------------------
    // 1. 3D SPATIAL PRELOADER
    // ----------------------------------------------------------------------
    const preloader = document.getElementById('preloader');
    const preloaderPercent = document.getElementById('preloaderPercent');
    const preloaderBarFill = document.getElementById('preloaderBarFill');

    let progress = 0;
    const bootTimer = setInterval(() => {
        progress = Math.min(progress + Math.floor(Math.random() * 22) + 14, 100);
        if (preloaderPercent) preloaderPercent.textContent = `${progress}%`;
        if (preloaderBarFill) preloaderBarFill.style.width = `${progress}%`;

        if (progress >= 100) {
            clearInterval(bootTimer);
            setTimeout(() => {
                if (preloader) preloader.classList.add('hidden');
            }, 220);
        }
    }, 65);

    // Safety fallback so preloader never sticks
    window.addEventListener('load', () => {
        setTimeout(() => {
            clearInterval(bootTimer);
            if (preloaderPercent) preloaderPercent.textContent = '100%';
            if (preloaderBarFill) preloaderBarFill.style.width = '100%';
            if (preloader) preloader.classList.add('hidden');
        }, 420);
    });

    // ----------------------------------------------------------------------
    // 2. LENIS ULTRA-SMOOTH SCROLL
    // ----------------------------------------------------------------------
    let lenis = null;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
        lenis = new Lenis({
            duration: 1.25,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.5
        });

        window.portfolioLenis = lenis;

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    function smoothScrollTo(target) {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (!el) return;
        if (lenis) {
            lenis.scrollTo(el, { offset: -36, duration: 1.2 });
        } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // ----------------------------------------------------------------------
    // 3. HEADER, MOBILE MENU & ANCHOR LINKS
    // ----------------------------------------------------------------------
    const mainHeader = document.getElementById('mainHeader');
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
    const depthDots = Array.from(document.querySelectorAll('.depth-dot'));
    const scrollProgressTop = document.getElementById('scrollProgressTop');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
            }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();
            smoothScrollTo(target);

            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                if (menuToggle) {
                    menuToggle.setAttribute('aria-expanded', 'false');
                    const icon = menuToggle.querySelector('i');
                    if (icon) icon.className = 'fas fa-bars';
                }
            }
        });
    });

    depthDots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const target = dot.getAttribute('data-target');
            if (target) smoothScrollTo(target);
        });
    });

    // ----------------------------------------------------------------------
    // 4. SCROLL PROGRESS & ACTIVE SECTION SPY
    // ----------------------------------------------------------------------
    const observedSections = Array.from(document.querySelectorAll('main section[id]'));

    function updateScrollUI() {
        const y = window.scrollY;
        const maxScroll = Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
        );
        const pct = Math.min(Math.max((y / maxScroll) * 100, 0), 100);

        if (scrollProgressTop) {
            scrollProgressTop.style.width = `${pct}%`;
        }
        if (mainHeader) {
            mainHeader.classList.toggle('scrolled', y > 40);
        }

        // Determine active section
        let activeId = observedSections[0]?.id || 'home';
        const probeY = y + window.innerHeight * 0.35;
        for (const sec of observedSections) {
            if (sec.offsetTop <= probeY) {
                activeId = sec.id;
            }
        }

        navLinks.forEach((link) => {
            const match = link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('active', match);
        });

        depthDots.forEach((dot) => {
            const match = dot.getAttribute('data-target') === `#${activeId}`;
            dot.classList.toggle('active', match);
        });
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    // ----------------------------------------------------------------------
    // 5. 3D SCROLL REVEAL OBSERVER
    // ----------------------------------------------------------------------
    const revealItems = Array.from(document.querySelectorAll('.reveal-3d'));
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealItems.forEach((item) => observer.observe(item));
    } else {
        revealItems.forEach((item) => item.classList.add('in-view'));
    }

    // ----------------------------------------------------------------------
    // 6. REAL-TIME 3D PERSPECTIVE TILT & SPECULAR GLARE
    // ----------------------------------------------------------------------
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover && !prefersReducedMotion) {
        document.querySelectorAll('.tilt-card').forEach((card) => {
            const maxTilt = Number(card.getAttribute('data-tilt-max')) || 10;

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width;
                const py = (e.clientY - rect.top) / rect.height;

                const rotateY = (px - 0.5) * (maxTilt * 2);
                const rotateX = (0.5 - py) * (maxTilt * 2);

                card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px)`;
                card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
                card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
            });
        });

        // Subtle cursor aura glow
        const cursorAura = document.getElementById('cursorAura');
        if (cursorAura) {
            window.addEventListener('mousemove', (e) => {
                cursorAura.classList.add('visible');
                cursorAura.style.left = `${e.clientX}px`;
                cursorAura.style.top = `${e.clientY}px`;
            }, { passive: true });
        }
    }

    // ----------------------------------------------------------------------
    // 7. POPUP MODAL (VIEW ALL PROJECTS)
    // ----------------------------------------------------------------------
    const projectPopup = document.getElementById('projectPopup');
    const openPopupBtn = document.getElementById('openProjectsPopupBtn');
    const closePopupBtn = document.getElementById('closeProjectsPopupBtn');

    function openPopup() {
        if (!projectPopup) return;
        projectPopup.classList.add('active');
        if (lenis) lenis.stop();
        document.body.style.overflow = 'hidden';
    }

    function closePopup() {
        if (!projectPopup) return;
        projectPopup.classList.remove('active');
        if (lenis) lenis.start();
        document.body.style.overflow = '';
    }

    if (openPopupBtn) openPopupBtn.addEventListener('click', openPopup);
    if (closePopupBtn) closePopupBtn.addEventListener('click', closePopup);
    if (projectPopup) {
        projectPopup.addEventListener('click', (e) => {
            if (e.target === projectPopup) closePopup();
        });
    }
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && projectPopup && projectPopup.classList.contains('active')) {
            closePopup();
        }
    });
})();
