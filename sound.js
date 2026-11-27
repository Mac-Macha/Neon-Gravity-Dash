/**
 * Neon Gravity Dash - Procedural Audio & Music Engine (v4.0)
 * 100% Non-Copyright Royalty-Free Multi-Track Synthwave Arcade Soundtrack
 *
 * Features:
 * - Master GainNode with persistent volume (0..1) and mute state
 * - Multi-Channel Synth: 16th-note Bassline, Melodic Arp Leads, Kick, Snare & Hi-Hats
 * - Dynamic Level-Adaptive Tempo & Hyperdrive Harmonics
 * - Tactile Menu Click, Pause, Countdown, Flip, Orb, Smash, Chrono Slow, Level-Up & Game Over SFX
 * - Zero external audio files, zero CORS latency, 100% offline & YouTube Playables compliant
 */

window.SoundManager = (function () {
    let ctx = null;
    let masterGain = null;
    let isMuted = false;
    let platformMuted = false;
    let masterVolume = 0.85;
    let musicTimer = null;
    let musicStep = 0;
    let currentBpm = 126;
    let sfxTimers = [];

    function scheduleSfx(fn, delayMs) {
        const id = setTimeout(() => {
            sfxTimers = sfxTimers.filter(t => t !== id);
            fn();
        }, delayMs);
        sfxTimers.push(id);
    }

    function clearSfxTimers() {
        for (let i = 0; i < sfxTimers.length; i++) {
            clearTimeout(sfxTimers[i]);
        }
        sfxTimers = [];
    }

    // Load persisted audio preferences safely
    try {
        const savedMuted = localStorage.getItem("neon_sound_muted");
        if (savedMuted === "true") isMuted = true;
        const savedVol = parseFloat(localStorage.getItem("neon_sound_volume"));
        if (Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1) {
            masterVolume = savedVol;
        }
    } catch (e) {}

    // Harmonic progression in D-Minor Synthwave (D min, Bb Maj, F Maj, C Maj)
    const BASS_PROGRESSION = [
        73.42, 73.42, 146.83, 73.42, 73.42, 146.83, 73.42, 110.0,
        58.27, 58.27, 116.54, 58.27, 58.27, 116.54, 58.27, 87.31,
        87.31, 87.31, 174.61, 87.31, 87.31, 174.61, 87.31, 130.81,
        65.41, 65.41, 130.81, 65.41, 65.41, 130.81, 65.41, 98.00
    ];

    const LEAD_MELODY = [
        293.66, 349.23, 440.00, 587.33, 523.25, 440.00, 349.23, 392.00,
        466.16, 587.33, 698.46, 587.33, 466.16, 349.23, 466.16, 523.25,
        523.25, 659.25, 698.46, 880.00, 698.46, 523.25, 440.00, 523.25,
        523.25, 392.00, 329.63, 392.00, 523.25, 659.25, 587.33, 440.00
    ];

    function syncMasterGain() {
        if (masterGain && ctx) {
            const target = (isMuted || platformMuted) ? 0 : masterVolume;
            try {
                masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.015);
            } catch (e) {
                masterGain.gain.value = target;
            }
        }
    }

    function initContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                ctx = new AudioCtx();
                masterGain = ctx.createGain();
                masterGain.gain.value = (isMuted || platformMuted) ? 0 : masterVolume;
                masterGain.connect(ctx.destination);
            }
        }
        if (ctx && ctx.state === "suspended") {
            ctx.resume().catch(function () {});
        }
        syncMasterGain();
    }

    function canPlayAudio() {
        return !isMuted && !platformMuted && masterVolume > 0.005 && ctx && masterGain;
    }

    // Generic Oscillator Voice routed through masterGain
    function playTone(freq, type, duration, gainStart, gainEnd = 0.0001, freqEnd = null) {
        if (!canPlayAudio()) return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(Math.max(20, freq), now);
            if (freqEnd !== null) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(15, freqEnd), now + duration);
            }

            gain.gain.setValueAtTime(gainStart, now);
            gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainEnd), now + duration);

            osc.connect(gain);
            gain.connect(masterGain);

            osc.start(now);
            osc.stop(now + duration + 0.01);
        } catch (e) {}
    }

    function playKick() {
        if (!canPlayAudio()) return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(32, now + 0.12);

            gain.gain.setValueAtTime(0.32, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

            osc.connect(gain);
            gain.connect(masterGain);

            osc.start(now);
            osc.stop(now + 0.15);
        } catch (e) {}
    }

    function playSnare() {
        if (!canPlayAudio()) return;
        try {
            const now = ctx.currentTime;
            playTone(180, "triangle", 0.09, 0.20, 0.001, 70);

            const bufferSize = Math.floor(ctx.sampleRate * 0.08);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = "highpass";
            filter.frequency.setValueAtTime(1000, now);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);

            noise.start(now);
            noise.stop(now + 0.09);
        } catch (e) {}
    }

    function playHiHat(open = false) {
        if (!canPlayAudio()) return;
        try {
            const now = ctx.currentTime;
            const dur = open ? 0.09 : 0.04;
            const bufferSize = Math.floor(ctx.sampleRate * dur);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = "highpass";
            filter.frequency.setValueAtTime(6500, now);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(open ? 0.075 : 0.045, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);

            noise.start(now);
            noise.stop(now + dur + 0.01);
        } catch (e) {}
    }

    function stepMusic() {
        if (!canPlayAudio() || !window.GameEngine || window.GameEngine.state !== "PLAYING") {
            return;
        }

        const isHyper = window.GameEngine.isHyper;
        const step = musicStep % 32;

        if (step % 4 === 0) playKick();
        if (step % 8 === 4) playSnare();
        if (step % 2 === 0) playHiHat(step % 8 === 2);
        else if (isHyper) playHiHat(false);

        const bassFreq = BASS_PROGRESSION[step];
        if (bassFreq) {
            playTone(bassFreq, "sawtooth", 0.09, isHyper ? 0.20 : 0.14, 0.001);
        }

        const leadFreq = LEAD_MELODY[step];
        if (leadFreq) {
            const leadGain = isHyper ? 0.14 : 0.095;
            playTone(leadFreq, isHyper ? "square" : "triangle", 0.11, leadGain, 0.001);
            if (isHyper) {
                playTone(leadFreq * 1.5, "sawtooth", 0.07, 0.045, 0.001);
            }
        }

        musicStep++;
    }

    return {
        init: function () {},

        setPlatformMuted: function (muted) {
            platformMuted = Boolean(muted);
            syncMasterGain();
            if (isMuted || platformMuted) {
                this.stopMusic();
            } else if (window.GameEngine && window.GameEngine.state === "PLAYING") {
                this.startMusic(currentBpm);
            }
        },

        isPlatformMuted: function () {
            return platformMuted;
        },

        setMuted: function (muted, persist = true) {
            isMuted = Boolean(muted);
            if (persist) {
                try { localStorage.setItem("neon_sound_muted", isMuted ? "true" : "false"); } catch (e) {}
            }
            syncMasterGain();
            if (isMuted || platformMuted) {
                this.stopMusic();
            } else if (window.GameEngine && window.GameEngine.state === "PLAYING") {
                this.startMusic(currentBpm);
            }
        },

        isMuted: function () {
            return isMuted || platformMuted;
        },

        toggleMute: function () {
            if (platformMuted) {
                return true;
            }
            this.setMuted(!isMuted, true);
            return isMuted;
        },

        setVolume: function (vol) {
            const clamped = Math.max(0, Math.min(1, Number(vol)));
            if (!Number.isFinite(clamped)) return masterVolume;
            masterVolume = clamped;
            if (masterVolume === 0 && !isMuted) {
                this.setMuted(true, true);
            } else if (masterVolume > 0 && isMuted && !platformMuted) {
                this.setMuted(false, true);
            }
            try { localStorage.setItem("neon_sound_volume", masterVolume.toFixed(2)); } catch (e) {}
            syncMasterGain();
            return masterVolume;
        },

        getVolume: function () {
            return masterVolume;
        },

        startMusic: function (bpm = 126) {
            initContext();
            clearSfxTimers();
            this.stopMusic();
            if (isMuted || platformMuted || masterVolume <= 0.005) return;

            currentBpm = bpm;
            musicStep = 0;
            const intervalMs = (15000 / currentBpm);
            musicTimer = setInterval(stepMusic, intervalMs);
        },

        updateTempo: function (bpm) {
            if (Math.abs(currentBpm - bpm) < 1) return;
            currentBpm = bpm;
            if (musicTimer) {
                clearInterval(musicTimer);
                const intervalMs = (15000 / currentBpm);
                musicTimer = setInterval(stepMusic, intervalMs);
            }
        },

        stopMusic: function () {
            clearSfxTimers();
            if (musicTimer) {
                clearInterval(musicTimer);
                musicTimer = null;
            }
        },

        playMenuClick: function () {
            initContext();
            playTone(620, "triangle", 0.06, 0.16, 0.001, 880);
        },

        playPause: function () {
            initContext();
            playTone(440, "sine", 0.09, 0.22, 0.001, 260);
        },

        playLevelUp: function () {
            initContext();
            if (!canPlayAudio()) return;
            const notes = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51];
            notes.forEach((freq, idx) => {
                scheduleSfx(() => {
                    playTone(freq, "triangle", 0.28, 0.26, 0.001);
                    playTone(freq * 0.5, "sine", 0.28, 0.18, 0.001);
                    playTone(freq * 1.5, "sawtooth", 0.18, 0.09, 0.001);
                }, idx * 65);
            });
            scheduleSfx(() => playHiHat(true), 390);
        },

        playGameOver: function () {
            initContext();
            this.stopMusic();
            if (!canPlayAudio()) return;
            const sadNotes = [440.00, 349.23, 293.66, 233.08, 220.00, 110.00];
            sadNotes.forEach((freq, idx) => {
                scheduleSfx(() => {
                    playTone(freq, "sawtooth", 0.35, 0.28, 0.001, freq * 0.95);
                    playTone(freq * 0.5, "triangle", 0.40, 0.22, 0.001);
                }, idx * 110);
            });
            this.playCrash();
        },

        playFlip: function (isCeiling) {
            initContext();
            if (isCeiling) {
                playTone(320, "sine", 0.11, 0.26, 0.01, 840);
            } else {
                playTone(840, "sine", 0.11, 0.26, 0.01, 320);
            }
        },

        playOrb: function (multiplier) {
            initContext();
            const baseFreq = 480 + Math.min(multiplier * 45, 450);
            playTone(baseFreq, "triangle", 0.14, 0.24, 0.01, baseFreq * 1.4);
            playTone(baseFreq * 2, "sine", 0.08, 0.11, 0.01);
        },

        playHyperdrive: function () {
            initContext();
            playTone(180, "sawtooth", 0.42, 0.40, 0.01, 1400);
            setTimeout(() => {
                playTone(440, "square", 0.32, 0.30, 0.01, 1000);
            }, 90);
        },

        playChronoAbility: function () {
            initContext();
            playTone(900, "sine", 0.48, 0.32, 0.001, 180);
            playTone(450, "triangle", 0.55, 0.25, 0.001, 90);
        },

        playNearMiss: function () {
            initContext();
            playTone(760, "triangle", 0.09, 0.20, 0.001, 1280);
            playTone(1140, "sine", 0.07, 0.12, 0.001, 1520);
        },

        playSmash: function () {
            initContext();
            playTone(200, "sawtooth", 0.18, 0.35, 0.01, 50);
            playTone(100, "square", 0.22, 0.28, 0.01, 30);
        },

        playCrash: function () {
            initContext();
            playTone(130, "sawtooth", 0.50, 0.48, 0.01, 25);
            playTone(75, "square", 0.42, 0.40, 0.01, 15);
        },

        playCountdownBeep: function (freq = 440) {
            initContext();
            if (!canPlayAudio()) return;
            playTone(freq, "sine", 0.16, 0.32, 0.001);
            playTone(freq * 2, "triangle", 0.10, 0.15, 0.001);
        },

        playCountdownGo: function () {
            initContext();
            if (!canPlayAudio()) return;
            playTone(880, "triangle", 0.32, 0.35, 0.001);
            playTone(1108.73, "sine", 0.32, 0.26, 0.001);
            playTone(1320, "sawtooth", 0.25, 0.16, 0.001);
        }
    };
})();
