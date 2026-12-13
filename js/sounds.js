// Shared Web Audio helpers and sound presets for all games.
let audioCtx = null;

// Gets or resumes the shared browser audio context.
function getAudioContext() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
            audioCtx = new AudioContextClass();
        }
    }
    if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => { });
    }
    return audioCtx;
}

// Plays a tone with frequency, duration, type, volume, and delay.
function playTone(freq, duration = 0.08, type = "sine", volume = 0.08, delay = 0) {
    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const startTime = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
    } catch {
    }
}

function playSelectSound() {
    playTone(520, 0.06, "sine", 0.06);
}

function playClearSound() {
    playTone(340, 0.07, "triangle", 0.05);
}

function playSubmitSound() {
    playTone(440, 0.07, "triangle", 0.07, 0);
    playTone(587, 0.08, "triangle", 0.07, 0.06);
}

function playWinSound() {
    playTone(523.25, 0.11, "triangle", 0.08, 0);
    playTone(659.25, 0.11, "triangle", 0.08, 0.1);
    playTone(783.99, 0.18, "triangle", 0.09, 0.2);
}

function playLoseSound() {
    playTone(330, 0.14, "sawtooth", 0.05, 0);
    playTone(246.94, 0.2, "sawtooth", 0.05, 0.12);
}

function playCatchSound(isBonus) {
    playTone(isBonus ? 780 : 540, 0.1, "sine", 0.06);
}

function playLevelUpSound() {
    playTone(523.25, 0.1, "triangle", 0.07, 0);
    playTone(659.25, 0.1, "triangle", 0.07, 0.08);
    playTone(783.99, 0.14, "triangle", 0.07, 0.16);
}

function playMissSound() {
    playTone(240, 0.15, "triangle", 0.05);
}

function playBoomSound() {
    playTone(140, 0.25, "sawtooth", 0.08);
}
