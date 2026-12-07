/* ==========================================================================
   360° 3D SCROLL ORBITAL PROJECTS ENGINE & 40-WEBSITE DIRECTORY
   ========================================================================== */

(function () {
    const track = document.getElementById('projects360Track');
    const ring = document.getElementById('carousel360Ring');
    const stage = document.getElementById('carousel360Stage');
    const degreeValueEl = document.getElementById('orbitDegreeValue');
    const activeTitleEl = document.getElementById('orbitActiveTitle');
    const activeCatEl = document.getElementById('orbitActiveCat');
    const dotsWrap = document.getElementById('orbitDots');
    const prevBtn = document.getElementById('orbitPrevBtn');
    const nextBtn = document.getElementById('orbitNextBtn');

    if (!track || !ring || !stage) return;

    const cards = Array.from(ring.querySelectorAll('.orbit-card'));
    const count = cards.length;
    const stepDeg = 360 / count;

    let radius = 580;
    let cardWidth = 330;

    let scrollAngle = 0;
    let interactiveOffset = 0;
    let currentAngle = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let dragMoved = false;

    function computeGeometry() {
        const w = window.innerWidth;
        if (w >= 1120) {
            cardWidth = 330;
            radius = 590;
        } else if (w >= 768) {
            cardWidth = 286;
            radius = 505;
        } else {
            cardWidth = 246;
            radius = 415;
        }

        ring.style.setProperty('--orbit-card-w', `${cardWidth}px`);

        cards.forEach((card, i) => {
            const angle = i * stepDeg;
            card.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
        });
    }

    // Build interactive 01..10 orbit selector buttons
    const dotBtns = [];
    if (dotsWrap) {
        cards.forEach((card, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'orbit-dot-btn';
            btn.textContent = String(i + 1).padStart(2, '0');
            btn.setAttribute('aria-label', `Focus project ${i + 1}: ${card.dataset.title || ''}`);
            btn.addEventListener('click', () => snapToCardIndex(i));
            dotsWrap.appendChild(btn);
            dotBtns.push(btn);
        });
    }

    function snapToCardIndex(idx) {
        const desiredTotal = -idx * stepDeg;
        // Shortest angular path from current total angle
        const currentTotal = scrollAngle + interactiveOffset;
        let diff = ((desiredTotal - currentTotal) % 360 + 540) % 360 - 180;
        interactiveOffset += diff;
    }

    // Clicking a side card brings it to front without immediately opening link
    cards.forEach((card, i) => {
        card.addEventListener('click', (e) => {
            if (dragMoved) {
                e.preventDefault();
                return;
            }
            if (!card.classList.contains('is-front')) {
                e.preventDefault();
                snapToCardIndex(i);
            }
        });
    });

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            interactiveOffset += stepDeg;
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            interactiveOffset -= stepDeg;
        });
    }

    // Pointer Drag / Touch Swipe to spin 360°
    stage.addEventListener('pointerdown', (e) => {
        if (e.target.closest('a, button')) return;
        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartOffset = interactiveOffset;
        stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 6) dragMoved = true;
        interactiveOffset = dragStartOffset + dx * 0.28;
    });

    const endDrag = () => {
        isDragging = false;
        setTimeout(() => {
            dragMoved = false;
        }, 50);
    };
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    function updateScrollProgressAngle() {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(track.offsetHeight - window.innerHeight, 1);
        const passed = Math.min(Math.max(-rect.top, 0), scrollable);
        const progress = passed / scrollable; // 0 -> 1
        // Complete 360° rotation across the Projects track
        scrollAngle = -progress * 360;
    }

    window.addEventListener('scroll', updateScrollProgressAngle, { passive: true });
    window.addEventListener('resize', () => {
        computeGeometry();
        updateScrollProgressAngle();
    });

    computeGeometry();
    updateScrollProgressAngle();

    let lastActiveIdx = -1;

    function animateOrbit() {
        requestAnimationFrame(animateOrbit);

        const targetAngle = scrollAngle + interactiveOffset;
        currentAngle += (targetAngle - currentAngle) * 0.1;

        ring.style.transform = `translateZ(${-radius}px) rotateY(${currentAngle.toFixed(3)}deg)`;

        // Update normalized 000°..359° telemetry
        const displayDeg = Math.round(((-currentAngle % 360) + 360) % 360);
        if (degreeValueEl) {
            degreeValueEl.textContent = `${String(displayDeg).padStart(3, '0')}°`;
        }

        // Determine front card and apply 3D depth shading
        let closestIdx = 0;
        let minAbsDelta = 999;

        cards.forEach((card, i) => {
            const cardAngle = i * stepDeg;
            const delta = ((cardAngle + currentAngle) % 360 + 540) % 360 - 180;
            const absDelta = Math.abs(delta);

            if (absDelta < minAbsDelta) {
                minAbsDelta = absDelta;
                closestIdx = i;
            }

            const norm = Math.min(absDelta / 180, 1); // 0 front, 1 back
            const opacity = 1 - norm * 0.76;
            const brightness = 1 - norm * 0.52;
            const isFront = absDelta < stepDeg * 0.52;

            card.classList.toggle('is-front', isFront);
            card.style.opacity = opacity.toFixed(3);
            card.style.filter = `brightness(${brightness.toFixed(2)})`;
            card.style.zIndex = String(Math.round((1 - norm) * 100));
        });

        if (closestIdx !== lastActiveIdx) {
            lastActiveIdx = closestIdx;
            const activeCard = cards[closestIdx];
            if (activeTitleEl && activeCard) {
                activeTitleEl.textContent = activeCard.dataset.title || '';
            }
            if (activeCatEl && activeCard) {
                activeCatEl.textContent = activeCard.dataset.category || '';
            }
            dotBtns.forEach((b, idx) => b.classList.toggle('active', idx === closestIdx));
        }
    }

    animateOrbit();

    // ======================================================================
    // 40+ LIVE WEBSITES DIRECTORY & MODAL TABS
    // ======================================================================
    const all40Sites = [
        { name: 'ACC Commerce College', url: 'https://www.acc.edu.in/', cat: 'Education' },
        { name: 'GSM Trust', url: 'https://gsmtrust.org/', cat: 'Non-Profit' },
        { name: 'Accounting Bees', url: 'https://accountingbees.in/', cat: 'Finance' },
        { name: 'Asian Technologies', url: 'https://asiantechnologies.in/', cat: 'Technology' },
        { name: 'ICL Express', url: 'https://iclexpress.in/', cat: 'Logistics' },
        { name: 'Stansys Institute', url: 'https://www.stansys.in/', cat: 'EdTech' },
        { name: 'SAICO Insurance', url: 'https://www.saico.com.sa/', cat: 'Enterprise' },
        { name: 'Sri Vasishta Edu', url: 'https://www.srivasishtaedu.com/', cat: 'Education' },
        { name: 'London Gastro Care', url: 'https://londongastrocare.com/', cat: 'Healthcare' },
        { name: 'Brand Managers', url: 'https://brandmanagers.co.in/', cat: 'Agency' },
        { name: 'Right Turn Overseas', url: 'https://rightturnoverseas.com/', cat: 'Consulting' },
        { name: 'Lalitha Interiors', url: 'https://lalithainteriors.com/', cat: 'Interior Design' },
        { name: 'Six Sigma Edu', url: 'https://www.sixsigmaedu.com/', cat: 'Education' },
        { name: 'Sanskriti Education', url: 'https://sanskritieducation.com/', cat: 'Education' },
        { name: 'Sanskriti Business School', url: 'https://sanskritibusinessschool.com/', cat: 'Education' },
        { name: 'Creative Mentors LP', url: 'https://lp.creativementors.edu.in/', cat: 'Landing Page' },
        { name: 'Sri Sai Industries', url: 'https://srisaiind.in/', cat: 'Industrial' },
        { name: 'Oakron Constructions', url: 'https://oakronconstructions.com/', cat: 'Real Estate' },
        { name: 'AGR Advisors', url: 'https://agradvisors.in/', cat: 'Advisory' },
        { name: 'Arvind Dharmapuri Foundation', url: 'https://arvinddharmapurifoundation.com/', cat: 'Foundation' },
        { name: 'Vishwasamanyu', url: 'https://vishwasamanyu.com/', cat: 'Portfolio' },
        { name: 'Madineni Homes', url: 'https://madinenihomes.com/', cat: 'Real Estate' },
        { name: 'Dharmapuri Arvind', url: 'https://dharmapuriarvind.com/', cat: 'Public Profile' },
        { name: 'Kiran International School', url: 'https://kiraninternationalschool.com/', cat: 'Education' },
        { name: 'Krishna Dental Hospitals', url: 'https://www.krishnadentalhospitals.com/', cat: 'Healthcare' },
        { name: 'Lords Skill Academy', url: 'https://lordsskillacademy.com/', cat: 'Education' },
        { name: 'The Horizon', url: 'https://thehorizon.buzz/', cat: 'Media' },
        { name: 'FCBM', url: 'https://fcbm.org/', cat: 'Organization' },
        { name: 'IBAP Clinics', url: 'https://www.ibapclinics.com/', cat: 'Healthcare' },
        { name: 'Sulochana Eye Centre', url: 'https://sulochanaeyecentre.com/', cat: 'Healthcare' },
        { name: 'Aditya Jewels', url: 'https://adityajewels.com/', cat: 'eCommerce' },
        { name: 'Law Inspire', url: 'https://lawinspire.com/', cat: 'Legal' },
        { name: 'Diva Fitness Club', url: 'https://divafitnessclub.in/', cat: 'Fitness' },
        { name: 'Dr. Anoop Agrawal', url: 'https://dranoopagrawal.com/', cat: 'Healthcare' },
        { name: 'SuperGro', url: 'https://supergro.co.in/', cat: 'Business' },
        { name: 'BrandRevv', url: 'https://brandrevv.com/', cat: 'Agency' },
        { name: 'Corrupack Print India', url: 'https://corrupackprintindia.org/', cat: 'Manufacturing' },
        { name: 'Kavita Agarwal', url: 'https://kavitaagarwal.com/', cat: 'Portfolio' },
        { name: 'PinHigh', url: 'https://pinhigh.in/', cat: 'Sports & Lifestyle' },
        { name: 'EIPL Group', url: 'https://www.eiplgroup.com/', cat: 'Real Estate' }
    ];

    const directoryGrid = document.getElementById('directoryGrid');
    const searchInput = document.getElementById('directorySearchInput');
    const tabBtns = Array.from(document.querySelectorAll('.popup-tab-btn'));
    const tabPanels = Array.from(document.querySelectorAll('.popup-tab-panel'));

    function renderDirectory(filterText) {
        if (!directoryGrid) return;
        const q = (filterText || '').trim().toLowerCase();
        const filtered = all40Sites.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.cat.toLowerCase().includes(q) ||
                s.url.toLowerCase().includes(q)
        );

        directoryGrid.innerHTML = filtered
            .map((site, i) => {
                const num = String(all40Sites.indexOf(site) + 1).padStart(2, '0');
                return `
                    <a class="directory-item" href="${site.url}" target="_blank" rel="noopener noreferrer">
                        <div style="min-width:0;">
                            <div class="directory-item-url">
                                <span class="directory-item-num">${num}</span>
                                <strong>${site.name}</strong>
                            </div>
                            <div style="font-size:0.74rem;color:var(--white-45);">${site.cat}</div>
                        </div>
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                `;
            })
            .join('');
    }

    if (directoryGrid) {
        renderDirectory('');
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderDirectory(e.target.value);
        });
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-tab');
            tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
            tabPanels.forEach((p) => p.classList.toggle('active', p.id === targetId));
        });
    });
})();
