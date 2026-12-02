const academyAudio = (() => {
  const effects = {
    tap: [[440, 0, 0.07]],
    paint: [[523, 0, 0.09]],
    correct: [[784, 0, 0.11], [1047, 0.075, 0.16]],
    retry: [[294, 0, 0.11], [247, 0.1, 0.16]],
    capture: [[980, 0, 0.045], [250, 0.026, 0.11], [784, 0.12, 0.13]],
    spin: [[392, 0, 0.12], [494, 0.09, 0.12], [587, 0.18, 0.14]],
    complete: [[523, 0, 0.16], [659, 0.11, 0.16], [784, 0.22, 0.18], [1047, 0.34, 0.38]]
  };
  const melody = [
    [60, 64, 67, null, 72, 67, 64, null],
    [62, 65, 69, null, 74, 69, 65, null],
    [59, 62, 67, null, 71, 67, 62, null],
    [60, 64, 67, 69, 67, null, 64, null],
    [64, 67, 72, null, 76, 72, 67, null],
    [65, 69, 72, null, 74, 72, 69, null],
    [62, 67, 71, null, 74, 71, 67, null],
    [64, 67, 72, null, 67, 64, 60, null]
  ];
  const bass = [48, 50, 43, 48, 48, 41, 43, 48];
  const patrolMelody = [
    [57, 57, 60, 64, null, 62, 60, null],
    [55, 55, 59, 62, null, 64, 62, null],
    [53, 53, 57, 60, null, 64, 60, null],
    [55, 59, 62, 67, 64, 62, 59, null]
  ];
  const patrolBass = [45, 43, 41, 43];
  const scores = {
    academy: { melody, bass, beat: 0.3, sustain: 0.31, bassSustain: 0.63 },
    villainGame: { melody: patrolMelody, bass: patrolBass, beat: 0.21, sustain: 0.17, bassSustain: 0.34 },
    colorGame: {
      melody: [
        [69, null, 72, null, 76, 74, 72, null],
        [67, null, 71, null, 74, 72, 71, null],
        [65, null, 69, 72, 76, null, 72, null],
        [67, null, 74, 71, 69, null, 67, null]
      ],
      bass: [53, 55, 53, 48], beat: 0.36, sustain: 0.48, bassSustain: 0.71, voice: "sine"
    },
    traceGame: {
      melody: [
        [62, 65, 69, 74, null, 69, 65, 62],
        [58, 62, 65, 70, null, 65, 62, 58],
        [60, 64, 67, 72, null, 67, 64, 60],
        [57, 60, 64, 69, 72, null, 69, null]
      ],
      bass: [50, 46, 48, 45], beat: 0.27, sustain: 0.23, bassSustain: 0.52, voice: "sine"
    },
    typing: {
      melody: [
        [76, null, 71, 76, 78, null, 71, null],
        [74, 76, null, 74, 71, null, 69, null],
        [73, null, 69, 73, 76, null, 69, null],
        [71, 74, null, 71, 69, 66, 64, null]
      ],
      bass: [52, 47, 45, 47], beat: 0.24, sustain: 0.14, bassSustain: 0.29
    }
  };
  let activeScore = "academy";
  let victoryUntil = 0;
  let context, musicBus, scoreBus, effectsBus, timer;
  let musicEnabled = true;
  let nextStep = 0;
  let nextTime = 0;

  function note(destination, frequency, start, duration, peak, type = "sine") {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(peak, start + 0.017);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function pitch(midi) {
    return 440 * 2 ** ((midi - 69) / 12);
  }

  function scheduleMusic() {
    if (context.state !== "running") return;
    if (context.currentTime < victoryUntil) return;
    if (nextTime < context.currentTime) nextTime = context.currentTime + 0.025;
    const score = scores[activeScore];
    while (nextTime < context.currentTime + 0.16) {
      const bar = Math.floor(nextStep / 8);
      const pulse = nextStep % 8;
      const melodyNote = score.melody[bar][pulse];
      if (melodyNote !== null) {
        note(scoreBus, pitch(melodyNote), nextTime, score.sustain, 0.10, score.voice || "triangle");
      }
      if (pulse === 0 || pulse === 4) {
        note(scoreBus, pitch(score.bass[bar] + (pulse === 4 ? 7 : 0)), nextTime, score.bassSustain, 0.04, "triangle");
      }
      nextStep = (nextStep + 1) % (score.melody.length * 8);
      nextTime += score.beat;
    }
  }

  function syncMusic() {
    clearInterval(timer);
    if (musicEnabled && !document.hidden) {
      scheduleMusic();
      timer = setInterval(scheduleMusic, 80);
    }
  }

  function update(settings) {
    musicEnabled = settings.music && settings.volume > 0;
    if (!context) return;
    const volume = settings.volume / 100;
    musicBus.gain.setTargetAtTime(musicEnabled && !document.hidden ? volume : 0, context.currentTime, 0.035);
    effectsBus.gain.setTargetAtTime(settings.sound && !document.hidden ? volume : 0, context.currentTime, 0.02);
    syncMusic();
  }

  async function unlock(settings) {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      try {
        context = new AudioContextClass();
      } catch {
        return false;
      }
      musicBus = context.createGain();
      scoreBus = context.createGain();
      scoreBus.connect(musicBus);
      effectsBus = context.createGain();
      musicBus.gain.value = 0;
      effectsBus.gain.value = 0;
      musicBus.connect(context.destination);
      effectsBus.connect(context.destination);
      document.addEventListener("visibilitychange", () => update(settings));
      update(settings);
    }
    if (context.state === "running") return true;
    let timeout;
    try {
      await Promise.race([
        context.resume(),
        new Promise((resolve) => { timeout = setTimeout(resolve, 850); })
      ]);
    } catch {
      return false;
    } finally {
      clearTimeout(timeout);
    }
    return context.state === "running";
  }

  function play(effect) {
    if (!context || document.hidden || !Object.hasOwn(effects, effect)) return;
    const start = context.currentTime + 0.01;
    for (const [frequency, offset, duration] of effects[effect]) {
      note(effectsBus, frequency, start + offset, duration, 0.15);
    }
  }

  function setScore(score) {
    if (score === activeScore) return;
    activeScore = score;
    nextStep = 0;
    victoryUntil = 0;
    if (!context) return;
    const previous = scoreBus;
    previous.gain.setTargetAtTime(0, context.currentTime, 0.02);
    setTimeout(() => previous.disconnect(), 120);
    scoreBus = context.createGain();
    scoreBus.connect(musicBus);
    nextTime = context.currentTime + 0.025;
    syncMusic();
  }

  function celebratePatrol() {
    if (!musicEnabled) {
      play("complete");
      return;
    }
    if (!context || document.hidden) return;
    const start = Math.max(context.currentTime + 0.025, nextTime);
    [60, 64, 67, 72, 76, 79].forEach((midi, index) => note(scoreBus, pitch(midi), start + index * 0.15,
      index === 5 ? 0.54 : 0.22, 0.15, "triangle"));
    note(scoreBus, pitch(48), start + 0.45, 0.76, 0.08, "triangle");
    victoryUntil = start + 1.45;
  }

  return { unlock, update, play, setScore, celebratePatrol };
})();
