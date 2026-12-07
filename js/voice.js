/* ==========================================================================
   PORTFOLIO VOICE READER STUDIO (WEB SPEECH API)
   Full-portfolio guided audio tour, per-section listen & project card narration
   ========================================================================== */

(function () {
    const synth = window.speechSynthesis;
    const dock = document.getElementById('voiceDock');
    const stateLabel = document.getElementById('voiceStateLabel');
    const sectionTitleEl = document.getElementById('voiceSectionTitle');
    const captionBar = document.getElementById('voiceCaptionBar');

    const playPauseBtn = document.getElementById('voicePlayPauseBtn');
    const prevBtn = document.getElementById('voicePrevBtn');
    const nextBtn = document.getElementById('voiceNextBtn');
    const stopBtn = document.getElementById('voiceStopBtn');
    const voiceSelect = document.getElementById('voiceSelect');
    const speedBtn = document.getElementById('voiceSpeedBtn');
    const collapseBtn = document.getElementById('voiceCollapseBtn');
    const expandBtn = document.getElementById('voiceExpandBtn');
    const headerVoiceToggle = document.getElementById('headerVoiceToggle');

    if (!dock) return;

    const sections = Array.from(document.querySelectorAll('section[data-voice-text]'));
    const speeds = [1.0, 1.15, 1.35, 0.85];
    let speedIndex = 0;

    let voices = [];
    let currentIndex = 0;
    let isPlaying = false;
    let isPaused = false;
    let queueMode = false; // true = read through all sections sequentially
    let activeUtterance = null;
    let manualCancel = false;

    function populateVoices() {
        if (!synth) return;
        const allVoices = synth.getVoices();
        if (!allVoices.length) return;

        const englishVoices = allVoices.filter((v) => v.lang.toLowerCase().startsWith('en'));
        voices = englishVoices.length ? englishVoices : allVoices;

        const previous = voiceSelect.value;
        voiceSelect.innerHTML = '';

        voices.forEach((voice, i) => {
            const opt = document.createElement('option');
            opt.value = String(i);
            const shortName = voice.name
                .replace(/Microsoft |Google |Apple /g, '')
                .slice(0, 22);
            opt.textContent = `${shortName} (${voice.lang})`;
            voiceSelect.appendChild(opt);
        });

        // Pick natural-sounding default English voice
        const preferredIdx = voices.findIndex((v) =>
            /natural|neural|google us|google uk|samantha|aria|jenny|ravi|neerja/i.test(v.name)
        );
        if (previous && voices[Number(previous)]) {
            voiceSelect.value = previous;
        } else if (preferredIdx >= 0) {
            voiceSelect.value = String(preferredIdx);
        }
    }

    if (synth) {
        populateVoices();
        if (typeof synth.onvoiceschanged !== 'undefined') {
            synth.onvoiceschanged = populateVoices;
        }
    } else {
        stateLabel.textContent = 'Voice Unavailable';
        sectionTitleEl.textContent = 'Browser lacks Speech API';
        playPauseBtn.disabled = true;
    }

    function clearVisualHighlights() {
        sections.forEach((sec) => sec.classList.remove('is-speaking-section'));
        document.querySelectorAll('.voice-trigger, .voice-card-btn').forEach((btn) => {
            btn.classList.remove('speaking');
        });
    }

    function updateDockUI() {
        dock.classList.toggle('is-speaking', isPlaying && !isPaused);
        dock.classList.toggle('is-paused', isPaused);

        if (headerVoiceToggle) {
            headerVoiceToggle.classList.toggle('active', isPlaying);
        }

        if (typeof window.setSceneSpeaking === 'function') {
            window.setSceneSpeaking(isPlaying && !isPaused);
        }

        const icon = playPauseBtn.querySelector('i');
        const label = playPauseBtn.querySelector('span');

        if (isPlaying && !isPaused) {
            icon.className = 'fas fa-pause';
            label.textContent = 'Pause';
            stateLabel.textContent = 'Speaking Now';
        } else if (isPaused) {
            icon.className = 'fas fa-play';
            label.textContent = 'Resume';
            stateLabel.textContent = 'Narration Paused';
        } else {
            icon.className = 'fas fa-play';
            label.textContent = 'Read All';
            stateLabel.textContent = 'Voice Reader Ready';
        }
    }

    function scrollToSection(sectionEl) {
        if (!sectionEl) return;
        if (window.portfolioLenis) {
            window.portfolioLenis.scrollTo(sectionEl, { offset: -60, duration: 1.1 });
        } else {
            sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function speakText(text, title, sectionEl, triggerBtn) {
        if (!synth) return;

        manualCancel = true;
        synth.cancel();
        clearVisualHighlights();

        // Small tick after cancel() to avoid Chrome Web Speech race
        setTimeout(() => {
            manualCancel = false;
            const utterance = new SpeechSynthesisUtterance(text);
            const selectedVoice = voices[Number(voiceSelect.value)];
            if (selectedVoice) utterance.voice = selectedVoice;
            utterance.rate = speeds[speedIndex];
            utterance.pitch = 1.0;

            activeUtterance = utterance;
            isPlaying = true;
            isPaused = false;

            dock.classList.remove('collapsed');
            sectionTitleEl.textContent = title;
            captionBar.textContent = text;

            if (sectionEl) {
                sectionEl.classList.add('is-speaking-section');
                scrollToSection(sectionEl);
            }
            if (triggerBtn) {
                triggerBtn.classList.add('speaking');
            }

            updateDockUI();

            utterance.onend = () => {
                if (manualCancel) return;
                clearVisualHighlights();
                if (queueMode && currentIndex < sections.length - 1) {
                    currentIndex++;
                    speakSectionByIndex(currentIndex, true);
                } else {
                    isPlaying = false;
                    isPaused = false;
                    queueMode = false;
                    sectionTitleEl.textContent = 'Narration Complete';
                    updateDockUI();
                }
            };

            utterance.onerror = () => {
                if (manualCancel) return;
                clearVisualHighlights();
                isPlaying = false;
                isPaused = false;
                queueMode = false;
                updateDockUI();
            };

            synth.speak(utterance);
        }, 60);
    }

    function speakSectionByIndex(index, continuous) {
        const clamped = Math.max(0, Math.min(index, sections.length - 1));
        currentIndex = clamped;
        queueMode = continuous;
        const sec = sections[clamped];
        const title = sec.getAttribute('data-voice-title') || sec.id;
        const text = sec.getAttribute('data-voice-text') || '';
        const matchingTrigger = document.querySelector(`.voice-trigger[data-voice-section="${sec.id}"]`);
        speakText(text, title, sec, matchingTrigger);
    }

    function stopNarration() {
        if (!synth) return;
        manualCancel = true;
        synth.cancel();
        clearVisualHighlights();
        isPlaying = false;
        isPaused = false;
        queueMode = false;
        activeUtterance = null;
        sectionTitleEl.textContent = 'Full Portfolio Narration';
        captionBar.textContent = "Ready to narrate Balakrishna's portfolio...";
        updateDockUI();
    }

    // Play / Pause / Resume main dock button
    playPauseBtn.addEventListener('click', () => {
        if (!synth) return;
        if (!isPlaying) {
            speakSectionByIndex(currentIndex, true);
        } else if (!isPaused) {
            synth.pause();
            isPaused = true;
            updateDockUI();
        } else {
            synth.resume();
            isPaused = false;
            updateDockUI();
        }
    });

    stopBtn.addEventListener('click', stopNarration);

    prevBtn.addEventListener('click', () => {
        const targetIdx = currentIndex > 0 ? currentIndex - 1 : 0;
        speakSectionByIndex(targetIdx, true);
    });

    nextBtn.addEventListener('click', () => {
        const targetIdx = currentIndex < sections.length - 1 ? currentIndex + 1 : 0;
        speakSectionByIndex(targetIdx, true);
    });

    speedBtn.addEventListener('click', () => {
        speedIndex = (speedIndex + 1) % speeds.length;
        const rate = speeds[speedIndex];
        speedBtn.textContent = `${rate.toFixed(rate % 1 === 0 ? 1 : 2).replace(/0$/, '')}x`;
        // If currently speaking, restart current section at new speed
        if (isPlaying && !isPaused) {
            speakSectionByIndex(currentIndex, queueMode);
        }
    });

    voiceSelect.addEventListener('change', () => {
        if (isPlaying && !isPaused) {
            speakSectionByIndex(currentIndex, queueMode);
        }
    });

    collapseBtn.addEventListener('click', () => {
        dock.classList.add('collapsed');
    });

    expandBtn.addEventListener('click', () => {
        dock.classList.remove('collapsed');
    });

    if (headerVoiceToggle) {
        headerVoiceToggle.addEventListener('click', () => {
            dock.classList.remove('collapsed');
            if (!isPlaying) {
                speakSectionByIndex(0, true);
            } else {
                stopNarration();
            }
        });
    }

    // Per-Section "Listen" buttons
    document.querySelectorAll('.voice-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
            const secId = btn.getAttribute('data-voice-section');
            const idx = sections.findIndex((s) => s.id === secId);
            if (idx === -1) return;

            if (isPlaying && currentIndex === idx && btn.classList.contains('speaking')) {
                stopNarration();
                return;
            }
            // Hero "Listen Portfolio" reads the entire portfolio sequentially
            const continuous = secId === 'home';
            speakSectionByIndex(idx, continuous);
        });
    });

    // Per-Project Card mini speaker buttons
    document.querySelectorAll('.voice-card-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const text = btn.getAttribute('data-voice-card');
            if (!text) return;
            if (btn.classList.contains('speaking')) {
                stopNarration();
                return;
            }
            queueMode = false;
            speakText(text, 'Project Spotlight', null, btn);
        });
    });

    // Clean up speech on page unload
    window.addEventListener('beforeunload', () => {
        if (synth) synth.cancel();
    });

    updateDockUI();
})();
