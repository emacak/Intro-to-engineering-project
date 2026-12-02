let currentScreen = "menu";
let mainCanvas;
const academyStage = document.getElementById("academy-stage");
const canvasActions = document.getElementById("canvas-actions");
const settingsPanel = document.getElementById("academy-settings");
const exercisePanel = document.getElementById("academy-exercise");
const exerciseFrame = document.getElementById("exercise-frame");
const gameTools = document.getElementById("game-tools");
const difficultyBadge = document.getElementById("game-difficulty");
const difficultyOptions = document.getElementById("difficulty-options");
const attemptClock = document.getElementById("attempt-clock");
const attemptTime = document.getElementById("attempt-time");
let attemptStartedAt = null;
let attemptElapsed = 0;
let attemptRunning = false;
const exerciseBackButton = document.getElementById("exercise-back");
const academyStatus = document.getElementById("academy-status");
const canvasButtons = new Map();
const reduceCoverMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const PREFERENCES_KEY = "heroAcademyPreferences";
const SPIN_DURATION = 1800;
const EXERCISES = {
  colorGame: { file: "ColorGame.js", title: "Color in the Lines", layout: "comic",
    instructions: "Pick a color, then drag to paint inside the picture." },
  villainGame: { file: "Crushthevillian.js", title: "Crush the Villain", layout: "rooftop",
    instructions: "Drag both gloves onto their matching dots. Use one finger or two. The first glove stays attached." },
  traceGame: { file: "TraceGame.js", title: "Trace the Signal", layout: "trace",
    instructions: "Drag from the bright dot and follow the line. Lift and resume at the bright dot anytime." }
};
let activeExercise = null;
const SCREEN_TITLES = {
  menu: "Hero Academy",
  selection: "Choose a Game",
  typing: "Superhero Typing",
  typingComplete: "Training complete",
  cosmetics: "Hero Gear Shop",
  character: "Create Your Superhero"
};
let cinematicStars = [];
const DISTANT_CITY = [
  { x: 0, w: 92, h: 78 }, { x: 86, w: 74, h: 122 },
  { x: 154, w: 88, h: 96 }, { x: 236, w: 70, h: 145 },
  { x: 300, w: 105, h: 105 }, { x: 397, w: 70, h: 132 },
  { x: 461, w: 94, h: 86 }, { x: 549, w: 78, h: 158 },
  { x: 621, w: 110, h: 118 }, { x: 725, w: 75, h: 150 },
  { x: 794, w: 106, h: 91 }
];
const NEAR_CITY = [
  { x: 0, w: 62, h: 92 }, { x: 55, w: 90, h: 142 },
  { x: 140, w: 70, h: 103 }, { x: 205, w: 110, h: 168 },
  { x: 310, w: 76, h: 117 }, { x: 380, w: 95, h: 151 },
  { x: 470, w: 66, h: 98 }, { x: 530, w: 105, h: 178 },
  { x: 630, w: 82, h: 126 }, { x: 708, w: 94, h: 160 },
  { x: 796, w: 104, h: 108 }
];
const LEVEL_COMPLETION_REWARD = 25;
const COSMETIC_SPIN_COST = 50;
const REWARD_PROGRESS_KEY = "heroAcademyRewardProgress";
const capeCosmetics = [
  { id: "classic", category: "cape", name: "Classic Crimson", color: "#EF496E", accent: "#A82D56" },
  { id: "midnight", category: "cape", name: "Midnight Shadow", color: "#536B9A", accent: "#29385F" },
  { id: "emerald", category: "cape", name: "Emerald Guardian", color: "#38B88E", accent: "#176F59" },
  { id: "cosmic", category: "cape", name: "Cosmic Violet", color: "#A477ED", accent: "#6943A4" },
  { id: "gold", category: "cape", name: "Golden Champion", color: "#F4C653", accent: "#B77D20" }
];
const cosmeticCatalog = {
  cape: capeCosmetics,
  backbling: [
    { id: "starpack", category: "backbling", name: "Starburst Pack", color: "#48C8E8", accent: "#FFE06B", style: "pack" },
    { id: "comet", category: "backbling", name: "Comet Buddy", color: "#FF9C52", accent: "#FFE06B", style: "comet" },
    { id: "guardian", category: "backbling", name: "Guardian Shield", color: "#65A8F5", accent: "#F4D45E", style: "shield" }
  ],
  mask: [
    { id: "sky-mask", category: "mask", name: "Sky Ranger Mask", color: "#46B8F2", accent: "#DFF8FF" },
    { id: "berry-mask", category: "mask", name: "Berry Bolt Mask", color: "#F65B91", accent: "#FFE6F0" },
    { id: "mint-mask", category: "mask", name: "Mint Comet Mask", color: "#52D1A1", accent: "#E4FFF5" }
  ],
  hat: [
    { id: "star-crown", category: "hat", name: "Star Crown", color: "#F4C653", accent: "#FFF0A4", style: "crown" },
    { id: "cloud-cap", category: "hat", name: "Cloud Cap", color: "#56A8E8", accent: "#E8F7FF", style: "cap" },
    { id: "comet-hood", category: "hat", name: "Comet Hood", color: "#A477ED", accent: "#FFE06B", style: "hood" }
  ]
};
const allCosmetics = Object.values(cosmeticCatalog).flat();
const cosmeticCategoryNames = {
  cape: "Capes",
  backbling: "Back Bling",
  mask: "Masks",
  hat: "Hats"
};
let cosmeticCategory = "cape";
let rewardProgress = loadRewardProgress();
let cosmeticSpinInProgress = false;
let cosmeticSpinStartedAt = 0;
let cosmeticSpinPrizeId = "";
let cosmeticSpinMessage = "";
let exerciseRewardReceived = false;
let typingRewardReceived = false;
const typingPhrasesByDifficulty = {
  Easy: [
    "H", "E", "R", "O", "GO", "RUN", "HELP", "HERO"
  ],
  Normal: [
    "Heroes never give up.",
    "I can save the city!",
    "Courage is my superpower.",
    "Together, we are stronger.",
    "Every hero starts somewhere.",
    "A kite is stuck in a tree.",
    "I can help get the kite down.",
    "Everyone in the park cheers!"
  ],
  Hard: [
    "A brave hero protects everyone.",
    "Together, we can rescue the city!",
    "Courage grows when we help others.",
    "Use your powers to make a difference.",
    "The strongest heroes never give up.",
    "Storm clouds roll across the city.",
    "Guide everyone safely to the shelter.",
    "The rescue team is ready for your signal!"
  ]
};
const typingChallengeNames = {
  Easy: "Hero Letters and Words",
  Normal: "Superhero Sentence Sprint",
  Hard: "Rescue Briefing · No Key Hints"
};
const PASS_ACCURACY_BY_DIFFICULTY = {
  Easy: 70,
  Normal: 85,
  Hard: 95
};
let typingPhrases = typingPhrasesByDifficulty.Normal;
let typingPhraseIndex = 0;
let typingAnswer = "";
let typingMessage = "";
let typingMessageUntil = 0;
let typingCorrectTaps = 0;
let typingTotalTaps = 0;
let typingLastAccuracy = 0;
let typingTutorialOpen = false;
const character = { hero: "female", shirt: 0, pants: 0, shoes: 0, headwear: 0 };
const characterOptions = {
  shirt: [
    { name: "Royal blue", color: "#477BEE" },
    { name: "Crimson", color: "#e33030" },
    { name: "Emerald", color: "#269C79" },
    { name: "Violet", color: "#9862DD" }
  ],
  pants: [
    { name: "Navy", color: "#263C70" },
    { name: "Charcoal", color: "#343947" },
    { name: "Purple", color: "#603E85" },
    { name: "White", color: "#E1E8F3" }
  ],
  shoes: [
    { name: "Gold", color: "#F4C653" },
    { name: "Red", color: "#e33030" },
    { name: "Black", color: "#252C3A" },
    { name: "White", color: "#E1E8F3" }
  ],
  headwear: [
    { name: "Hero swoop" }, { name: "Short curls" }, { name: "Long waves" }
  ]
};
const settings = {
  name: "",
  sound: true,
  music: true,
  volume: 100,
  difficulty: "Normal",
  hapticFeedback: true
};

function setup() {
  loadPreferences();
  mainCanvas = createCanvas(800, 500);
  academyStage.prepend(mainCanvas.elt);
  mainCanvas.elt.tabIndex = -1;
  cinematicStars = Array.from({ length: 95 }, () => ({
    x: random(width),
    y: random(height),
    size: random(1, 2.8),
    phase: random(TWO_PI),
    speed: random(0.02, 0.06)
  }));
  textAlign(CENTER, CENTER);
  rectMode(CENTER);
  setupSettings();
  function startAudio(event) {
    if (event.type === "keydown" && (event.repeat || event.key === "Escape")) return;
    academyAudio.unlock(settings).then((running) => {
      if (!running) return;
      document.removeEventListener("click", startAudio, true);
      document.removeEventListener("keydown", startAudio, true);
    });
  }
  document.addEventListener("click", startAudio, true);
  document.addEventListener("keydown", startAudio, true);
  document.getElementById("sound-check").addEventListener("click", async () => {
    const status = document.getElementById("sound-check-status");
    status.hidden = false;
    const running = await academyAudio.unlock(settings);
    if (!running) {
      status.textContent = "The browser could not start audio. Check whether this tab is muted, then retry.";
      return;
    }
    settings.sound = true;
    if (settings.volume === 0) settings.volume = 60;
    academyAudio.update(settings);
    savePreferences();
    if (!settingsPanel.hidden) syncSettings();
    academyAudio.play("complete");
    status.textContent = "Test chime played. If it was silent, check your tab and device volume.";
  });
  setupFullscreen();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseAttemptClock();
    else if (attemptRunning) attemptStartedAt = performance.now();
  });
  window.setInterval(updateAttemptClock, 250);
  exerciseBackButton.addEventListener("click", exitExercise);
  difficultyBadge.addEventListener("click", () => setDifficultyOptions(difficultyOptions.hidden));
  difficultyOptions.addEventListener("click", (event) => {
    const difficulty = event.target.dataset.difficulty;
    if (!difficulty) return;
    setDifficultyOptions(false, true);
    if (difficulty === settings.difficulty) return;
    setDifficulty(difficulty);
    if (activeExercise) enterExercise(activeExercise);
    else useButton("restartTyping");
    difficultyBadge.focus({ preventScroll: true });
    announce(settings.difficulty + " difficulty. New game started.");
  });
  document.addEventListener("pointerdown", (event) => {
    if (!gameTools.contains(event.target)) setDifficultyOptions(false);
  });
  window.addEventListener("blur", () => setDifficultyOptions(false));
  setScreen("menu", false);

  window.addEventListener("message", (event) => {
    const expectedOrigin = window.location.protocol === "file:" ? "null" : window.location.origin;
    if (exercisePanel.hidden || event.origin !== expectedOrigin ||
        event.source !== exerciseFrame.contentWindow) return;
    if (event.data === "hero-academy-attempt-finished") {
      stopAttemptClock();
      return;
    }
    if (event.data === "hero-academy-attempt-restarted") {
      startAttemptClock();
      return;
    }
    if (event.data?.type === "hero-academy-exercise-size") {
      const height = event.data.height;
      if (Number.isInteger(height) && height >= 0 && height < 2000) {
        exerciseFrame.style.height = height ? height + "px" : "";
      }
      return;
    }
    if (event.data?.type === "hero-academy-effect") {
      if (event.data.effect === "patrolVictory" && activeExercise === "villainGame") academyAudio.celebratePatrol();
      else academyAudio.play(event.data.effect);
      return;
    }
    if (event.data !== "hero-academy-level-completed" || exerciseRewardReceived) return;
    exerciseRewardReceived = true;
    awardCoins(LEVEL_COMPLETION_REWARD);
    announce("Mission complete. You earned " + LEVEL_COMPLETION_REWARD + " coins.");
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !difficultyOptions.hidden) {
      event.preventDefault();
      setDifficultyOptions(false, true);
      return;
    }
    if (event.target instanceof HTMLElement && gameTools.contains(event.target)) return;
    if (event.target instanceof HTMLSelectElement) return;
    const nativeButtonKey = event.target instanceof HTMLButtonElement &&
      (event.key === "Enter" || event.key === " ");
    if (nativeButtonKey) return;
    if (currentScreen === "typing") {
      handleTypingKeydown(event);
    } else if (currentScreen === "typingComplete" && event.key === "Enter" && !event.repeat) {
      event.preventDefault();
      useButton("restartTyping");
    } else if (event.key === "Escape" && currentScreen !== "menu" && exercisePanel.hidden) {
      setScreen(currentScreen === "typingComplete" ? "selection" : "menu");
    }
  });
}

function setDifficultyOptions(open, restoreFocus = false) {
  difficultyOptions.hidden = !open;
  difficultyBadge.setAttribute("aria-expanded", String(open));
  if (restoreFocus) difficultyBadge.focus({ preventScroll: true });
}

// Count elapsed play without imposing a deadline or using time to award coins.
function updateAttemptClock() {
  const elapsed = attemptElapsed + (attemptStartedAt === null ? 0 : performance.now() - attemptStartedAt);
  const seconds = Math.floor(elapsed / 1000);
  const display = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  if (attemptTime.textContent !== display) {
    attemptTime.dateTime = "PT" + seconds + "S";
    attemptTime.textContent = display;
  }
}

function pauseAttemptClock() {
  if (attemptStartedAt !== null) attemptElapsed += performance.now() - attemptStartedAt;
  attemptStartedAt = null;
}

function stopAttemptClock() {
  pauseAttemptClock();
  attemptRunning = false;
  updateAttemptClock();
}

function startAttemptClock() {
  attemptElapsed = 0;
  attemptRunning = true;
  attemptStartedAt = document.hidden ? null : performance.now();
  updateAttemptClock();
}

function setScreen(screen, moveFocus = true) {
  const changed = currentScreen !== screen;
  if (changed && moveFocus && screen !== "typingComplete") academyAudio.play("tap");
  currentScreen = screen;
  const inExercise = screen === "exercise";
  academyStage.dataset.screen = screen;
  academyAudio.setScore(inExercise ? activeExercise : screen.startsWith("typing") ? "typing" : "academy");
  const inSettings = screen === "settings";
  document.getElementById("typing-touch-prompt").hidden = screen !== "typing";
  const inGame = inExercise || screen === "typing" || screen === "typingComplete";
  attemptClock.hidden = !inGame;
  if (!inGame || screen === "typingComplete") stopAttemptClock();
  gameTools.hidden = !inGame;
  setDifficultyOptions(false);
  if (inExercise) {
    const viewport = document.getElementById("exercise-viewport");
    if (gameTools.parentElement !== viewport) viewport.prepend(gameTools);
  } else if (gameTools.nextElementSibling !== academyStage) {
    academyStage.before(gameTools);
  }
  difficultyBadge.textContent = settings.difficulty;
  difficultyBadge.setAttribute("aria-label", "Difficulty: " + settings.difficulty);
  for (const button of difficultyOptions.querySelectorAll("[data-difficulty]")) {
    button.setAttribute("aria-pressed", String(button.dataset.difficulty === settings.difficulty));
  }
  settingsPanel.hidden = !inSettings;
  exercisePanel.hidden = !inExercise;
  mainCanvas.elt.hidden = inExercise || inSettings;
  canvasActions.hidden = mainCanvas.elt.hidden;
  if (SCREEN_TITLES[screen]) mainCanvas.elt.setAttribute("aria-label", SCREEN_TITLES[screen]);
  if (!changed || !moveFocus) return;
  if (inSettings) {
    syncSettings();
    document.getElementById("settings-back").focus({ preventScroll: true });
  } else if (inExercise) {
    exerciseBackButton.focus({ preventScroll: true });
  } else {
    mainCanvas.elt.focus({ preventScroll: true });
  }
}

function announce(message) {
  academyStatus.textContent = message;
}

function setupFullscreen() {
  const button = document.getElementById("fullscreen-toggle");
  if (!document.fullscreenEnabled) return;
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      announce("Full screen is unavailable in this window.");
    }
  });
  document.addEventListener("fullscreenchange", () => {
    button.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  });
}

function draw() {
  if (cosmeticSpinInProgress && millis() - cosmeticSpinStartedAt >= SPIN_DURATION) finishCosmeticSpin();

  if (currentScreen === "menu") {
    drawMenu();
  } else if (currentScreen === "selection") {
    drawSelection();
  } else if (currentScreen === "typing") {
    drawTypingGame();
  } else if (currentScreen === "typingComplete") {
    drawTypingComplete();
  } else if (currentScreen === "cosmetics") {
    drawCosmetics();
  } else if (currentScreen === "character") {
    drawCharacter();
  }

  for (const [key, entry] of canvasButtons) {
    if (entry.frame === frameCount) continue;
    if (document.activeElement === entry.button && !mainCanvas.elt.hidden) {
      mainCanvas.elt.focus({ preventScroll: true });
    }
    entry.button.remove();
    canvasButtons.delete(key);
  }
}

// Draw buttons on the canvas and give them native pointer and keyboard targets.
function registerCanvasButton(x, y, w, h, label, action, options = {}) {
  const key = currentScreen + ":" + x + ":" + y;
  let entry = canvasButtons.get(key);
  if (!entry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "canvas-action";
    button.style.left = 100 * x / width + "%";
    button.style.top = 100 * y / height + "%";
    button.style.width = 100 * w / width + "%";
    button.style.height = 100 * h / height + "%";
    entry = { button };
    button.addEventListener("click", (event) => {
      entry.action();
      if (event.detail > 0 && currentScreen === "typing" && !typingTutorialOpen) {
        mainCanvas.elt.focus({ preventScroll: true });
      }
    });
    canvasActions.append(button);
    canvasButtons.set(key, entry);
  }
  entry.frame = frameCount;
  entry.action = action;
  const accessibleLabel = options.label || label;
  if (entry.button.getAttribute("aria-label") !== accessibleLabel) {
    entry.button.setAttribute("aria-label", accessibleLabel);
  }
  if (typeof options.pressed === "boolean") {
    const pressed = String(options.pressed);
    if (entry.button.getAttribute("aria-pressed") !== pressed) entry.button.setAttribute("aria-pressed", pressed);
  }
  entry.button.disabled = Boolean(options.disabled);
  const mobileLabel = options.touchLabel || accessibleLabel;
  if (entry.button.textContent !== mobileLabel) entry.button.textContent = mobileLabel;
  entry.button.classList.toggle("typing-touch-key", Boolean(options.touchKey));
  entry.button.classList.toggle("typing-touch-row-start", Boolean(options.touchRowStart));
  entry.button.classList.toggle("typing-touch-next", Boolean(options.touchNext));
  return !entry.button.disabled && entry.button.matches(":hover");
}

function drawMenu() {
  drawCinematicMenuBackground();
  push();
  fill(14, 24, 47, 156);
  stroke("#5b719a");
  rect(400, 250, 768, 466, 22);
  drawStudioPanel(137, 307, 214, 263, color(36, 54, 85, 150), "#4a5f86", 16);
  drawStudioPanel(663, 307, 214, 263, color(67, 49, 96, 155), "#685795", 16);
  drawStudioPanel(400, 312, 270, 274, color(12, 21, 43, 220), "#43577e", 18);
  pop();

  drawComicBurst(137, 289, 83, color("#ffd46d"));
  drawSuperhero(137, 301, 1.18);
  drawComicBurst(663, 289, 83, color("#ae91f7"));
  drawVillain(663, 301, 1.11);
  drawPlayfulTitle("Hero Academy", 400, 91);

  push();
  noStroke();
  textFont("system-ui");
  textSize(16);
  fill("#dce6ff");
  const nickname = settings.name.trim();
  text(nickname ? "Welcome, " + nickname + "!" : "Train your super skills", 400, 139);
  pop();

  drawCharacterChoice(400, 220, 224, 52, "Start Training", true, () => useButton("selection"), { size: 18 });
  drawCharacterChoice(400, 283, 224, 43, "Character", false, () => useButton("character"), { size: 16 });
  drawCharacterChoice(400, 342, 224, 43, "Hero Gear Shop", false, () => useButton("cosmetics"), { size: 16 });
  drawCharacterChoice(400, 401, 224, 43, "Settings", false, () => useButton("settings"), { size: 16 });
  drawStudioPanel(696, 42, 146, 35, "#162441", "#5b6486", 17);
  drawWallet(696, 42);
}
function drawCinematicMenuBackground() {
  push();
  rectMode(CORNER);
  noStroke();
  const topColor = color(10, 17, 38);
  const bottomColor = color(37, 46, 82);
  for (let band = 0; band < 32; band++) {
    fill(lerpColor(topColor, bottomColor, band / 31));
    rect(0, band * height / 32, width, height / 32 + 1);
  }

  fill(105, 121, 205, 18);
  circle(650, 200, 290);
  fill(140, 160, 235, 22);
  circle(650, 200, 190);
  fill(203, 213, 255, 75);
  circle(650, 200, 78);
  fill(44, 58, 101, 110);
  circle(670, 184, 70);

  push();
  translate(405, height - 12);
  rotate(-0.15 + sin(frameCount * 0.008) * 0.24);
  fill(135, 160, 255, 12);
  triangle(-13, 0, 13, 0, 180, -430);
  pop();

  for (let i = 0; i < cinematicStars.length; i++) {
    const star = cinematicStars[i];
    const glow = 115 + 100 * (0.5 + 0.5 * sin(frameCount * star.speed + star.phase));
    fill(220, 231, 255, glow);
    circle(star.x, star.y, star.size);
  }

  drawCityLayer(
    DISTANT_CITY,
    900,
    frameCount * 0.32,
    height + 12,
    color(27, 38, 73, 205),
    color(177, 197, 255, 100),
    13
  );
  drawCityLayer(
    NEAR_CITY,
    900,
    frameCount * 1.05,
    height + 12,
    color(12, 19, 39, 235),
    color(255, 214, 125, 145),
    11
  );
  fill(255, 184, 112, 90);
  for (let i = 0; i < 6; i++) {
    const streakX = (frameCount * (2.1 + i * 0.16) + i * 143) % (width + 60) - 30;
    rect(streakX, height - 12 - i % 2 * 7, 42, 2, 1);
  }
  pop();
}

function drawCityLayer(buildings, period, offset, bottomY, buildingColor, windowColor, spacing) {
  push();
  rectMode(CORNER);
  noStroke();
  for (const building of buildings) {
    for (let copy = -1; copy <= 1; copy++) {
      const x = building.x - offset % period + copy * period;
      if (x + building.w < 0 || x > width) {
        continue;
      }
      fill(buildingColor);
      rect(x, bottomY - building.h, building.w, building.h);
      fill(windowColor);
      for (let windowY = bottomY - building.h + 14;
        windowY < bottomY - 12;
        windowY += spacing
      ) {
        for (let windowX = x + 12; windowX < x + building.w - 8; windowX += 19) {
          rect(windowX, windowY, 4, 6);
        }
      }
    }
  }
  pop();
}

function drawComicBurst(x, y, size, burstColor) {
  push();
  translate(x, y);
  noStroke();
  fill(burstColor);
  beginShape();
  for (let i = 0; i < 20; i++) {
    const angle = TWO_PI * i / 20;
    const radius = i % 2 === 0 ? size : size * 0.83;
    vertex(cos(angle) * radius, sin(angle) * radius);
  }
  endShape(CLOSE);
  fill(255, 255, 255, 100);
  circle(0, 0, size * 1.15);
  pop();
}

function drawPlayfulTitle(label, x, y) {
  push();
  textFont("Comic Sans MS");
  textStyle(BOLD);
  textSize(43);
  textAlign(CENTER, CENTER);
  const letterColors = ["#FF6B6B", "#FFB84D", "#FFE05D", "#53D6A3", "#54B8F5", "#9A83FF"];
  const fullWidth = textWidth(label);
  let cursor = x - fullWidth / 2;
  for (let i = 0; i < label.length; i++) {
    const characterWidth = textWidth(label[i]);
    push();
    translate(cursor + characterWidth / 2, y + sin(frameCount * 0.045 + i) * 2);
    rotate(sin(i * 3) * 0.025);
    stroke("#17233E");
    strokeWeight(5);
    fill(letterColors[i % letterColors.length]);
    text(label[i], 0, 0);
    pop();
    cursor += characterWidth;
  }
  pop();
}

function drawAnimatedCape(x, y, capeWidth, capeHeight, capeColor, accentColor, phase = 0) {
  const flutter = sin(frameCount * 0.075 + phase);
  const tip = flutter * capeWidth * 0.075;
  const half = capeWidth / 2;
  push();
  translate(x, y);
  stroke("#18243e");
  strokeWeight(1.35);
  gearGradient(accentColor, 0, capeHeight);
  beginShape();
  vertex(-half * 0.32, 0);
  vertex(half * 0.32, 0);
  vertex(half * 0.72, capeHeight * 0.16);
  vertex(half + tip, capeHeight);
  vertex(half * 0.34 + tip * 0.65, capeHeight * 0.91);
  vertex(tip * 0.28, capeHeight * 0.97);
  vertex(-half * 0.24 + tip * 0.45, capeHeight * 0.88);
  vertex(-half - tip * 0.35, capeHeight);
  vertex(-half * 0.69 - tip * 0.2, capeHeight * 0.18);
  endShape(CLOSE);
  noStroke();
  gearGradient(capeColor, 0, capeHeight);
  beginShape();
  vertex(-half * 0.24, capeHeight * 0.05);
  vertex(half * 0.23, capeHeight * 0.05);
  vertex(half * 0.49, capeHeight * 0.24);
  vertex(half * 0.73 + tip, capeHeight * 0.81);
  vertex(half * 0.27 + tip * 0.55, capeHeight * 0.76);
  vertex(tip * 0.25, capeHeight * 0.84);
  vertex(-half * 0.2 + tip * 0.3, capeHeight * 0.73);
  vertex(-half * 0.7 - tip * 0.25, capeHeight * 0.84);
  vertex(-half * 0.48, capeHeight * 0.22);
  endShape(CLOSE);
  noFill();
  stroke(255, 255, 255, 100);
  strokeWeight(Math.max(1, capeWidth * 0.018));
  bezier(-half * 0.18, capeHeight * 0.2, -half * 0.3, capeHeight * 0.42,
    -half * 0.04 + tip * 0.2, capeHeight * 0.65, -half * 0.12 + tip * 0.3, capeHeight * 0.83);
  bezier(half * 0.18, capeHeight * 0.2, half * 0.3, capeHeight * 0.42,
    half * 0.04 + tip * 0.5, capeHeight * 0.65, half * 0.12 + tip * 0.55, capeHeight * 0.81);
  stroke(255, 229, 170, 185);
  drawingContext.setLineDash([2, 2]);
  bezier(-half * 0.72, capeHeight * 0.83, -half * 0.31, capeHeight * 0.69,
    half * 0.24, capeHeight * 0.93, half * 0.72 + tip, capeHeight * 0.8);
  drawingContext.setLineDash([]);
  noStroke();
  fill("#fff1bd");
  circle(-half * 0.2, capeHeight * 0.1, Math.max(3, capeWidth * 0.065));
  circle(half * 0.2, capeHeight * 0.1, Math.max(3, capeWidth * 0.065));
  pop();
}

function drawMascotCape(x, y, direction, colors, phase) {
  const flutter = sin(frameCount * 0.075 + phase) * 6;
  push();
  translate(x, y);
  scale(direction, 1);
  stroke(colors.outline);
  strokeWeight(2.5);
  fill(colors.shade);
  beginShape();
  vertex(-13, 0);
  bezierVertex(-42, -3, -41, 45, -79, 78 + flutter);
  bezierVertex(-55, 76 + flutter, -42, 91, -14, 88);
  bezierVertex(-10, 59, 17, 32, 19, 6);
  endShape(CLOSE);
  noStroke();
  fill(colors.light);
  beginShape();
  vertex(-16, 5);
  bezierVertex(-37, 7, -42, 54, -68, 74 + flutter);
  bezierVertex(-50, 74 + flutter, -42, 80, -34, 81);
  bezierVertex(-36, 53, -8, 24, -9, 5);
  endShape(CLOSE);
  pop();
}

function drawSuperhero(x, y, scaleFactor) {
  push();
  translate(x, y + sin(frameCount * 0.045) * 1.5);
  scale(scaleFactor);
  rectMode(CENTER);
  strokeJoin(ROUND);
  strokeCap(ROUND);
  const ink = "#142444";

  noStroke();
  fill(8, 13, 30, 100);
  ellipse(0, 72, 92, 12);
  drawMascotCape(-5, -29, 1, {
    outline: "#551e45", shade: "#b32e55", light: "#f05370"
  }, 0);

  // Legs and boots
  stroke(ink);
  strokeWeight(2.5);
  fill("#2455a1");
  quad(-22, 15, 0, 22, -8, 54, -27, 53);
  quad(0, 22, 22, 14, 29, 53, 9, 55);
  fill("#163260");
  beginShape();
  vertex(-27, 47);
  vertex(-7, 50);
  vertex(-8, 66);
  bezierVertex(-11, 72, -29, 70, -37, 70);
  bezierVertex(-41, 66, -36, 62, -28, 60);
  endShape(CLOSE);
  beginShape();
  vertex(9, 50);
  vertex(29, 47);
  vertex(31, 60);
  bezierVertex(40, 61, 43, 67, 38, 70);
  vertex(12, 70);
  endShape(CLOSE);
  stroke("#6ab8ed");
  line(-25, 51, -11, 53);
  line(13, 53, 26, 51);

  // Bent arm and raised fist
  stroke(ink);
  strokeWeight(2.5);
  fill("#3477ce");
  beginShape();
  vertex(-20, -31);
  bezierVertex(-38, -34, -40, -15, -49, -6);
  bezierVertex(-55, 2, -42, 15, -28, 12);
  vertex(-21, 0);
  vertex(-33, -5);
  vertex(-17, -17);
  endShape(CLOSE);
  beginShape();
  vertex(20, -31);
  bezierVertex(32, -34, 37, -21, 43, -26);
  vertex(48, -49);
  vertex(63, -45);
  bezierVertex(63, -17, 52, -4, 41, -5);
  bezierVertex(31, -5, 22, -12, 16, -17);
  endShape(CLOSE);
  push();
  translate(55, -50);
  rotate(0.2);
  fill("#183463");
  rect(0, 0, 22, 26, 7);
  noStroke();
  fill("#ffcb59");
  rect(0, 8, 18, 5, 2);
  fill("#5483bc");
  rect(1, -6, 11, 3, 2);
  pop();

  // Suit, belt and lightning insignia
  fill("#3477ce");
  beginShape();
  vertex(-21, -31);
  bezierVertex(-13, -39, 15, -39, 24, -30);
  bezierVertex(32, -20, 27, -1, 22, 13);
  vertex(22, 23);
  quadraticVertex(0, 29, -22, 23);
  vertex(-23, 12);
  bezierVertex(-26, -1, -31, -20, -21, -31);
  endShape(CLOSE);
  noStroke();
  fill("#2455a1");
  quad(17, -29, 25, -22, 19, 18, 9, 18);
  fill("#72baee");
  quad(-22, -23, -15, -30, -11, 11, -18, 15);
  fill("#ffd366");
  rect(0, 19, 45, 8, 3);
  stroke(ink);
  fill("#ffdf85");
  rect(0, 19, 13, 10, 3);
  fill("#183463");
  ellipse(0, -9, 32, 32);
  noStroke();
  fill("#ffe17d");
  beginShape();
  vertex(3, -23);
  vertex(-10, -7);
  vertex(-2, -7);
  vertex(-5, 4);
  vertex(10, -13);
  vertex(2, -13);
  endShape(CLOSE);
  stroke(ink);
  fill("#183463");
  rect(-28, 3, 19, 15, 6);
  noStroke();
  fill("#ffcb59");
  rect(-32, 3, 4, 9, 2);

  // Face and swept hair
  stroke(ink);
  strokeWeight(2.5);
  fill("#eaa47c");
  ellipse(-24, -53, 11, 15);
  ellipse(24, -53, 11, 15);
  fill("#ffbf91");
  beginShape();
  vertex(-24, -66);
  quadraticVertex(0, -83, 24, -67);
  vertex(24, -48);
  bezierVertex(23, -35, 15, -29, 0, -29);
  bezierVertex(-15, -29, -23, -36, -24, -49);
  endShape(CLOSE);
  fill("#35253b");
  beginShape();
  vertex(-25, -56);
  bezierVertex(-33, -71, -27, -84, -13, -88);
  bezierVertex(-4, -90, 7, -83, 22, -93);
  quadraticVertex(26, -86, 20, -80);
  quadraticVertex(32, -81, 24, -58);
  vertex(18, -66);
  quadraticVertex(7, -75, -16, -65);
  endShape(CLOSE);
  noFill();
  stroke("#89506a");
  strokeWeight(2);
  bezier(-20, -78, -11, -87, 2, -76, 13, -82);
  noStroke();
  fill("#17335c");
  beginShape();
  vertex(-25, -61);
  quadraticVertex(-12, -65, 0, -60);
  quadraticVertex(12, -65, 25, -61);
  vertex(21, -49);
  quadraticVertex(13, -44, 1, -53);
  quadraticVertex(-13, -44, -21, -49);
  endShape(CLOSE);
  fill("#f3f8ff");
  ellipse(-12, -55, 13, 7);
  ellipse(12, -55, 13, 7);
  fill("#183463");
  circle(-10, -55, 4);
  circle(14, -55, 4);
  fill("#f18d79");
  ellipse(-17, -44, 6, 3);
  ellipse(17, -44, 6, 3);
  fill("#603349");
  arc(1, -42, 16, 13, 0, PI, CHORD);
  fill("#fff2de");
  arc(1, -42, 13, 5, 0, PI, CHORD);
  pop();
}

function drawVillain(x, y, scaleFactor) {
  push();
  translate(x, y + sin(frameCount * 0.05 + 1) * 1.2);
  scale(scaleFactor);
  rectMode(CENTER);
  strokeJoin(ROUND);
  strokeCap(ROUND);
  const ink = "#21182f";

  noStroke();
  fill(7, 8, 24, 100);
  ellipse(0, 72, 94, 12);
  drawMascotCape(5, -31, -1, {
    outline: "#301c4e", shade: "#683ea0", light: "#a475d6"
  }, 2);

  // Wide shoulders, narrow stance, and angular gauntlets
  stroke(ink);
  strokeWeight(2.5);
  fill("#3e315b");
  quad(-22, 13, 0, 22, -8, 55, -25, 53);
  quad(0, 22, 22, 13, 25, 53, 8, 55);
  fill("#26233f");
  quad(-25, 48, -8, 50, -7, 69, -35, 69);
  quad(8, 50, 25, 48, 35, 69, 7, 69);
  fill("#9d77bc");
  quad(-25, 51, -12, 52, -12, 56, -27, 55);
  quad(12, 52, 25, 51, 27, 55, 12, 56);

  fill("#584075");
  quad(-28, -30, -14, -24, -28, 8, -44, 3);
  quad(14, -24, 28, -30, 44, 3, 28, 8);
  fill("#312447");
  quad(-39, -4, -29, 2, -33, 19, -49, 14);
  quad(29, 2, 39, -4, 49, 14, 33, 19);
  stroke("#b68cdb");
  strokeWeight(2);
  line(-44, 3, -35, 7);
  line(35, 7, 44, 3);

  stroke(ink);
  strokeWeight(2.5);
  fill("#644889");
  beginShape();
  vertex(-30, -34);
  vertex(-13, -40);
  vertex(13, -40);
  vertex(30, -34);
  vertex(37, -21);
  vertex(24, -14);
  vertex(18, 19);
  vertex(0, 26);
  vertex(-18, 19);
  vertex(-24, -14);
  vertex(-37, -21);
  endShape(CLOSE);
  noStroke();
  fill("#3e315b");
  quad(-22, -23, -8, -26, -7, 13, -17, 16);
  quad(8, -26, 22, -23, 17, 16, 7, 13);
  fill("#b68cdb");
  triangle(-31, -22, -27, -31, -13, -33);
  triangle(31, -22, 27, -31, 13, -33);
  fill("#292039");
  quad(-19, 15, 19, 15, 18, 21, -18, 21);
  fill("#221e37");
  quad(0, -23, 14, -8, 0, 8, -14, -8);
  fill("#87ebbd");
  quad(0, -19, 9, -8, 0, 3, -9, -8);
  fill("#d7ffe4");
  triangle(0, -17, 0, -8, -7, -8);

  // Horned hood frames the face
  stroke(ink);
  strokeWeight(2.5);
  fill("#4a326d");
  beginShape();
  vertex(-27, -36);
  quadraticVertex(-34, -51, -31, -66);
  quadraticVertex(-43, -76, -40, -96);
  quadraticVertex(-34, -83, -18, -80);
  quadraticVertex(0, -90, 18, -80);
  quadraticVertex(34, -83, 40, -96);
  quadraticVertex(43, -76, 31, -66);
  quadraticVertex(34, -51, 27, -36);
  quadraticVertex(0, -22, -27, -36);
  endShape(CLOSE);
  noFill();
  stroke("#b68cdb");
  strokeWeight(2);
  bezier(-36, -85, -32, -74, -26, -73, -21, -73);
  bezier(36, -85, 32, -74, 26, -73, 21, -73);
  stroke(ink);
  strokeWeight(2.5);
  fill("#96d6a5");
  beginShape();
  vertex(-22, -62);
  quadraticVertex(-13, -74, 0, -66);
  quadraticVertex(13, -74, 22, -62);
  vertex(20, -48);
  quadraticVertex(15, -34, 0, -33);
  quadraticVertex(-15, -34, -20, -48);
  endShape(CLOSE);
  noStroke();
  fill("#2c2444");
  quad(-19, -61, -4, -59, -7, -49, -16, -50);
  quad(19, -62, 4, -59, 7, -49, 16, -51);
  fill("#fff4ba");
  quad(-16, -57, -6, -55, -8, -52, -15, -53);
  quad(16, -58, 6, -55, 8, -52, 15, -54);
  fill("#67465c");
  beginShape();
  vertex(-9, -42);
  quadraticVertex(3, -39, 13, -45);
  quadraticVertex(9, -32, -2, -35);
  quadraticVertex(-7, -37, -9, -42);
  endShape(CLOSE);
  fill("#fdf5db");
  beginShape();
  vertex(-7, -41);
  quadraticVertex(3, -38, 11, -43);
  quadraticVertex(9, -37, 2, -37);
  endShape(CLOSE);
  pop();
}

function drawStudioPanel(x, y, w, h, fillColor = "#172645", border = "#405985", radius = 16) {
  push();
  rectMode(CENTER);
  stroke(border);
  strokeWeight(1);
  fill(fillColor);
  rect(x, y, w, h, radius);
  pop();
}

function drawStudioHeader(title, subtitle, backAction, backLabel = "Menu") {
  drawCinematicMenuBackground();
  push();
  rectMode(CORNER);
  noStroke();
  fill(10, 19, 38, 195);
  rect(0, 0, width, height);
  stroke("#354b74");
  line(28, 84, width - 28, 84);
  noStroke();
  textFont("system-ui");
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(28);
  fill("#f5f8ff");
  text(title, 143, 33);
  textStyle(NORMAL);
  textSize(13);
  fill("#c2d2f0");
  text(subtitle, 144, 63);
  pop();
  if (backAction) {
    drawCharacterChoice(76, 42, 96, 36, "‹  " + backLabel, false, () => useButton(backAction));
  }
}

function drawSelection() {
  drawStudioHeader("Choose a Game", "Pick a challenge and train your superhero skills.", "menu");
  push();
  textFont("system-ui");
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(15);
  fill("#f5f8ff");
  text("Difficulty", 35, 121);
  textStyle(NORMAL);
  textSize(13);
  fill("#c2d2f0");
  text("Changes each game's missions", 35, 145);
  ["Easy", "Normal", "Hard"].forEach((difficulty, index) => {
    const selected = settings.difficulty === difficulty;
    drawCharacterChoice(484 + index * 113, 131, 104, 38, difficulty,
      selected, () => setDifficulty(difficulty), { pressed: selected });
  });
  pop();

  const easy = settings.difficulty === "Easy";
  const hard = settings.difficulty === "Hard";
  drawGameCard(116, 311, "Color in the Lines", easy ? "Color a hero badge" : "Finish a hero comic", "#7cebc4", "colorGame");
  drawGameCard(305, 311, "Crush the Villain", hard ? "Catch roaming drones" : "Clear the rooftop patrol", "#ffc78c", "villainGame");
  drawGameCard(495, 311, "Trace the Signal", easy ? "Trace lines and a circle" : "Trace turns and curves", "#96dcff", "traceGame");
  drawGameCard(684, 311, "Superhero Typing", easy ? "Try letters and words" : hard ? "Type without key hints" : "Copy rescue sentences", "#c9b9ff", "typing");
}
function enterExercise(action) {
  const { file, title, layout, instructions } = EXERCISES[action];
  activeExercise = action;
  exercisePanel.dataset.exercise = layout;
  document.getElementById("exercise-name").textContent = title;
  document.getElementById("exercise-touch-hint").textContent = instructions;
  exerciseFrame.title = title;
  exerciseFrame.style.height = "";
  exerciseRewardReceived = false;
  const params = new URLSearchParams({ sketch: file, difficulty: settings.difficulty });
  exerciseFrame.src = "./exercise.html?" + params;
  startAttemptClock();
  setScreen("exercise");
}

function exitExercise() {
  if (exercisePanel.hidden) return;
  activeExercise = null;
  exerciseFrame.src = "about:blank";
  setScreen("selection");
}
function drawGameCard(x, y, title, blurb, accent, action) {
  const w = 180;
  const h = 262;
  const hovering = registerCanvasButton(x, y, w, h, title, () => useButton(action));
  push();
  translate(x, y - (hovering ? 3 : 0));
  drawStudioPanel(0, 5, w, h, "#090f21", "#090f21");
  drawStudioPanel(0, 0, w, h, hovering ? "#22385d" : "#172645", hovering ? accent : "#405985");
  const tint = color(accent);
  tint.setAlpha(37);
  noStroke();
  fill(tint);
  rect(0, -50, w - 16, 143, 11);
  drawComicBurst(0, -49, 58, color(accent));
  if (action === "villainGame") {
    drawVillain(0, -44, 0.64);
  } else if (action === "traceGame") {
    drawTraceCover(accent);
  } else if (action === "colorGame") {
    drawColoringCover();
  } else {
    drawSuperhero(-11, -44, 0.58);
    drawTypingCoverProp(54, -28);
  }
  textFont("system-ui");
  textStyle(BOLD);
  noStroke();
  textSize(16);
  fill("#f5f8ff");
  text(title, 0, 39);
  textStyle(NORMAL);
  textSize(12);
  fill("#c2d2f0");
  text(blurb, 0, 64);
  fill(accent);
  textStyle(BOLD);
  textSize(14);
  text("Play  →", 0, 101);
  pop();

}

function drawTraceCover(accent) {
  const progress = reduceCoverMotion.matches ? 1 : Math.min((millis() % 2700) / 2000, 1);
  const traceX = (t) => bezierPoint(-53, -30, 17, 53, t);
  const traceY = (t) => bezierPoint(-30, -119, 27, -75, t);
  noFill();
  stroke("#253a61");
  strokeWeight(19);
  bezier(-53, -30, -30, -119, 17, 27, 53, -75);
  stroke("#7ba4bc");
  strokeWeight(2);
  bezier(-53, -30, -30, -119, 17, 27, 53, -75);
  stroke(accent);
  strokeWeight(6);
  beginShape();
  for (let i = 0; i < 28; i++) {
    const t = progress * i / 27;
    vertex(traceX(t), traceY(t));
  }
  endShape();
  noStroke();
  fill("#ffda82");
  starShape(53, -75, 13, 5, 5);
  if (progress < 1) {
    fill("#f1fbff");
    circle(traceX(progress), traceY(progress), 10);
  }
}

function drawColoringCover() {
  const progress = reduceCoverMotion.matches ? 1 : Math.min((millis() % 3400) / 2300, 1);
  push();
  translate(-7, -49);
  rotate(-0.10);
  stroke("#354461");
  strokeWeight(2);
  fill("#fef5df");
  rect(0, 0, 86, 111, 9);
  fill("#d8c5ec");
  rect(0, -51, 33, 13, 5);
  noStroke();
  fill("#e9dcf2");
  starShape(0, -6, 29, 13, 5);
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(-32, -39, 64 * progress, 66);
  drawingContext.clip();
  fill("#f2a15d");
  starShape(0, -6, 29, 13, 5);
  drawingContext.restore();
  noFill();
  stroke("#51426a");
  strokeWeight(2);
  starShape(0, -6, 29, 13, 5);
  noStroke();
  for (const [index, swatch] of ["#ef779b", "#76dba9", "#7b95ea"].entries()) {
    fill(swatch);
    circle(-19 + index * 19, 34, 10);
  }
  pop();

  push();
  translate(-34 + 65 * progress, -54);
  rotate(0.63);
  stroke("#3f3151");
  strokeWeight(2);
  fill("#7b95ea");
  rect(0, -27, 9, 50, 4);
  fill("#c9d8e9");
  rect(0, -5, 11, 13, 2);
  fill("#f2a15d");
  triangle(-5, 0, 5, 0, 0, 13);
  pop();
}

function drawTypingCoverProp(x, y) {
  push();
  translate(x, y);
  strokeWeight(2);
  rotate(-0.2);
  stroke("#282446");
  fill("#6456a9");
  rect(0, 0, 67, 40, 8);
  noStroke();
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      fill(row === 0 && col === 2 ? "#ffe39a" : "#dcd0fb");
      rect(-23 + col * 11.5, -10 + row * 10, 8, 6, 2);
    }
  }
  fill("#dcd0fb");
  rect(0, 10, 32, 5, 2);
  pop();
}

function drawTypingGame() {
  const targetLabel = document.getElementById("typing-touch-target");
  const answerLabel = document.getElementById("typing-touch-answer");
  const prompt = typingPhrases[typingPhraseIndex];
  const response = typingAnswer || "What you type will appear here.";
  if (targetLabel.textContent !== prompt) targetLabel.textContent = prompt;
  if (answerLabel.textContent !== response) answerLabel.textContent = response;
  drawStudioHeader("Superhero Typing", typingChallengeNames[settings.difficulty],
    typingTutorialOpen ? null : "selection", "Games");
  push();
  textFont("system-ui");
  if (!typingTutorialOpen) {
    drawCharacterChoice(710, 42, 132, 36, "How to Play", false, () => { typingTutorialOpen = true; });
  }

  drawTypingMissionTrail();
  drawStudioPanel(101, 213, 146, 123, "#604c99", "#bfa9ef", 14);
  drawComicBurst(101, 211, 52, color("#ffd97d"));
  drawSuperhero(101, 215, 0.66);

  drawStudioPanel(478, 184, 587, 57, "#fff3d5", "#ffdc87", 13);
  noStroke();
  textStyle(BOLD);
  textSize(21);
  fill("#35274f");
  text(typingPhrases[typingPhraseIndex], 478, 184);
  drawStudioPanel(478, 245, 587, 43, "#171f3f", "#7964af", 11);
  drawTypedAnswer();
  const showFeedback = typingMessage && millis() < typingMessageUntil;
  const needsRetry = showFeedback && typingMessage !== "Correct!";
  fill(needsRetry ? "#ffd192" : showFeedback ? "#a3f8cb" : "#e4d8ff");
  textStyle(showFeedback ? BOLD : NORMAL);
  textSize(14);
  const guidance = settings.difficulty === "Hard"
    ? "Copy the message and its punctuation. Use DEL to fix mistakes."
    : "Tap the highlighted key. Use DEL to fix mistakes.";
  text(showFeedback ? typingMessage : guidance, 478, 285);

  drawStudioPanel(400, 388, 766, 155, "#302553", "#7d66b6");
  if (typingTutorialOpen) {
    drawTypingTutorialOverlay();
  } else {
    drawTypingKeyboard();
  }
  pop();
}
function drawTypingMissionTrail() {
  drawStudioPanel(400, 120, 744, 49, "#332756", "#7964af");
  noStroke();
  textStyle(BOLD);
  textSize(14);
  fill("#ffedbb");
  text("Mission " + (typingPhraseIndex + 1) + " of " + typingPhrases.length, 106, 120);
  stroke("#9581c7");
  strokeWeight(2);
  const start = 198;
  const step = 42;
  line(start, 120, start + (typingPhrases.length - 1) * step, 120);
  noStroke();
  for (let i = 0; i < typingPhrases.length; i++) {
    const x = start + i * step;
    const current = i === typingPhraseIndex;
    const complete = i < typingPhraseIndex;
    fill(current ? "#ffdd79" : complete ? "#a6efcc" : "#55477d");
    circle(x, 120, current ? 31 : 25);
    fill(current || complete ? "#342944" : "#ab9bc7");
    starShape(x, 120, current ? 10 : 8, 4, 5);
  }
  const passAccuracy = PASS_ACCURACY_BY_DIFFICULTY[settings.difficulty];
  fill("#ede4ff");
  textStyle(NORMAL);
  text("Accuracy " + getTypingAccuracyDisplay() + "%   \u00b7   Goal " + passAccuracy + "%", 658, 120);
}

function drawTypingTutorialOverlay() {
  push();
  rectMode(CORNER);
  noStroke();
  fill(12, 20, 38, 190);
  rect(0, 0, width, height);
  rectMode(CENTER);
  drawStudioPanel(400, 250, 570, 310, "#172645", "#647dad");
  noStroke();
  fill("#f5f8ff");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(26);
  text("How to Play: Superhero Typing", width / 2, 140);
  fill("#d5e4ff");
  textStyle(NORMAL);
  textSize(15);
  text("1. Use the on-screen keys or your own keyboard.", width / 2, 190);
  text("2. Press DEL or Backspace to delete the last character.", width / 2, 225);
  text("3. Aim for at least " + PASS_ACCURACY_BY_DIFFICULTY[settings.difficulty] +
    "% accuracy to pass each mission.", width / 2, 260);
  text("4. Finish all " + typingPhrases.length + " missions to complete the level.", width / 2, 295);
  fill("#ffd873");
  textStyle(BOLD);
  text("Complete all the missions to earn " + LEVEL_COMPLETION_REWARD + " coins.", width / 2, 325);
  drawCharacterChoice(400, 365, 180, 42, "Got it!", true, () => useButton("closeTypingTutorial"));
  pop();
}

function drawTypedAnswer() {
  const target = typingPhrases[typingPhraseIndex];
  const startX = 204;
  let cursorX = startX;

  textAlign(LEFT, CENTER);
  textSize(20);
  textFont("monospace");
  if (typingAnswer.length === 0) {
    fill(115, 130, 155);
    text("What you type will appear here.", startX, 242);
  } else {
    for (let i = 0; i < typingAnswer.length; i++) {
      const characterIsCorrect =
        typingAnswer[i].toLowerCase() === target[i].toLowerCase();
      fill(characterIsCorrect ? color(100, 230, 145) : color(255, 100, 105));
      text(typingAnswer[i], cursorX, 242);
      cursorX += textWidth(typingAnswer[i]);
    }
  }
  textFont("system-ui");
  textAlign(CENTER, CENTER);
}

function drawTypingKeyboard() {
  const phrase = typingPhrases[typingPhraseIndex].toLowerCase();
  const answer = typingAnswer.toLowerCase();
  const nextValue = phrase.startsWith(answer) ? phrase[answer.length] : "delete";
  const key = (x, y, w, label, value) =>
    drawTypingKey(x, y, w, label, value, settings.difficulty !== "Hard" && value === nextValue);
  const firstRow = "QWERTYUIOP";
  for (let i = 0; i < firstRow.length; i++) {
    key(139 + i * 58, 344, 52, firstRow[i], firstRow[i].toLowerCase());
  }

  const secondRow = "ASDFGHJKL";
  for (let i = 0; i < secondRow.length; i++) {
    key(168 + i * 58, 388, 52, secondRow[i], secondRow[i].toLowerCase());
  }

  const thirdRow = "ZXCVBNM";
  for (let i = 0; i < thirdRow.length; i++) {
    key(54 + i * 47, 432, 42, thirdRow[i], thirdRow[i].toLowerCase());
  }
  key(444, 432, 150, "SPACE", " ");
  key(558, 432, 68, "DEL", "delete");
  key(620, 432, 42, ",", ",");
  key(674, 432, 42, ".", ".");
  key(728, 432, 42, "!", "!");
}

function drawTypingKey(x, y, keyWidth, label, value, isNext) {
  const keyHeight = 35;
  const hovering = registerCanvasButton(x, y, keyWidth, keyHeight, label, () => pressTypingKey(value),
    { label: value === "delete" ? "Delete last character" : value === " " ? "Space" : label,
      touchLabel: label, touchKey: true, touchNext: isNext,
      touchRowStart: ["Q", "A", "Z", "SPACE"].includes(label) });
  const wideKey = label.length > 1;
  const keyColor = wideKey ? "#615098" : y === 344 ? "#524783" : y === 388 ? "#434c86" : "#3c5687";

  noStroke();
  fill(isNext ? "#b77d43" : "#20183d");
  rect(x, y + 4, keyWidth, keyHeight, 8);
  drawStudioPanel(x, y, keyWidth, keyHeight,
    isNext ? (hovering ? "#fff2c6" : "#ffdd79") : hovering ? "#7664ae" : keyColor,
    isNext ? "#fff1b5" : hovering ? "#d8ccff" : "#9687bd", 8);
  noStroke();
  fill(isNext ? "#3d2d44" : "#fff9f5");
  textStyle(BOLD);
  textSize(wideKey ? 12 : 16);
  text(label, x, y);

}

function handleTypingKeydown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (event.key === "Escape") {
    if (typingTutorialOpen) typingTutorialOpen = false;
    else setScreen("selection");
    return;
  }
  if (typingTutorialOpen) {
    if (event.key === "Enter" && !event.repeat) {
      event.preventDefault();
      typingTutorialOpen = false;
    }
    return;
  }

  const isDelete = event.key === "Backspace" || event.key === "Delete";
  if (!isDelete && !/^[a-z .,!]$/i.test(event.key)) return;
  event.preventDefault();
  if (!event.repeat || isDelete) pressTypingKey(isDelete ? "delete" : event.key.toLowerCase());
}

function pressTypingKey(value) {
  if (typingTutorialOpen) {
    return;
  }
  if (value === "delete") {
    typingAnswer = typingAnswer.slice(0, -1);
    return;
  }

  const target = typingPhrases[typingPhraseIndex];
  if (typingAnswer.length >= target.length) {
    return;
  }

  typingAnswer += value;
  typingTotalTaps++;
  const index = typingAnswer.length - 1;
  if (typingAnswer[index].toLowerCase() !== target[index].toLowerCase()) {
    playTypingFeedback(false);
    return;
  }

  typingCorrectTaps++;
  if (typingAnswer.toLowerCase() === target.toLowerCase()) {
    const accuracy = getTypingAccuracy();
    const exactAccuracy = (typingCorrectTaps / typingTotalTaps) * 100;
    const passAccuracy = PASS_ACCURACY_BY_DIFFICULTY[settings.difficulty];
    if (exactAccuracy < passAccuracy) {
      playTypingFeedback(false);
      typingMessage =
        "You scored " + accuracy + "%. Aim for " + passAccuracy + "% or higher. Try again!";
      typingMessageUntil = millis() + 1800;
      typingAnswer = "";
      typingCorrectTaps = 0;
      typingTotalTaps = 0;
      typingLastAccuracy = accuracy;
      announce(typingMessage);
      return;
    }

    playTypingFeedback(true, typingPhraseIndex + 1 === typingPhrases.length);
    typingPhraseIndex++;
    typingCorrectTaps = 0;
    typingTotalTaps = 0;
    typingLastAccuracy = 0;
    if (typingPhraseIndex === typingPhrases.length) {
      if (!typingRewardReceived) {
        typingRewardReceived = true;
        awardCoins(LEVEL_COMPLETION_REWARD);
      }
      setScreen("typingComplete");
      announce("You completed all the missions and earned " + LEVEL_COMPLETION_REWARD + " coins!");
    } else {
      typingAnswer = "";
      typingMessage = "Correct!";
      typingMessageUntil = millis() + 950;
      announce("Correct! Mission " + (typingPhraseIndex + 1) + ": " + typingPhrases[typingPhraseIndex]);
    }
  }
}

function getTypingAccuracy() {
  return typingTotalTaps > 0
    ? Math.floor((typingCorrectTaps / typingTotalTaps) * 100)
    : 100;
}

function getTypingAccuracyDisplay() {
  return typingTotalTaps > 0 ? getTypingAccuracy() : typingLastAccuracy;
}

function playTypingFeedback(correct, finished = false) {
  if (settings.hapticFeedback && typeof navigator.vibrate === "function") {
    navigator.vibrate(correct ? [18, 42, 18] : 32);
  }
  academyAudio.play(finished ? "complete" : correct ? "correct" : "retry");
}

function drawTypingComplete() {
  drawStudioHeader("Superhero Typing", typingChallengeNames[settings.difficulty], "selection", "Games");
  push();
  textFont("system-ui");
  drawStudioPanel(400, 276, 532, 313);
  noStroke();
  fill("#ffd873");
  circle(400, 174, 56);
  fill("#604717");
  starShape(400, 174, 16, 8, 5);
  fill("#f5f8ff");
  textStyle(BOLD);
  textSize(30);
  text("Training complete!", 400, 233);
  fill("#c2d2f0");
  textStyle(NORMAL);
  textSize(15);
  text("Good job! You finished every typing mission.", 400, 275);
  fill("#ffd873");
  textStyle(BOLD);
  text("+" + LEVEL_COMPLETION_REWARD + " coins earned!", 400, 315);
  drawCharacterChoice(400, 378, 204, 44, "Train Again", true, () => useButton("restartTyping"));
  pop();
}
function drawCosmetics() {
  drawStudioHeader("Hero Gear Shop", "Spin to unlock a surprise piece of gear.", "menu");
  push();
  textFont("system-ui");
  drawStudioPanel(697, 42, 149, 36, "#172645", "#695b45", 18);
  drawWallet(695, 42);

  const categories = Object.keys(cosmeticCategoryNames);
  categories.forEach((category, index) => {
    drawCharacterChoice(118 + index * 188, 118, 176, 40, cosmeticCategoryNames[category],
      cosmeticCategory === category, () => { cosmeticCategory = category; },
      { pressed: cosmeticCategory === category });
  });

  const items = cosmeticCatalog[cosmeticCategory];
  const equippedId = getEquippedCosmetic(cosmeticCategory)?.id;
  const rollingItems = cosmeticSpinInProgress
    ? allCosmetics.filter((item) => !rewardProgress.ownedCosmetics.includes(item.id))
    : [];
  const elapsed = millis() - cosmeticSpinStartedAt;
  const highlighted = rollingItems.length
    ? rollingItems[Math.floor(elapsed / 110) % rollingItems.length]
    : null;
  items.forEach((item, index) => {
    const x = width / 2 + (index - (items.length - 1) / 2) * 148;
    const owned = rewardProgress.ownedCosmetics.includes(item.id);
    const equipped = item.id === equippedId;
    const rolling = highlighted?.id === item.id;
    drawStudioPanel(x, 244, 138, 174, "#172645",
      rolling ? "#ffd873" : equipped ? "#79e5b5" : "#405985");
    drawStudioPanel(x, 220, 122, 106, "#233758", "#354b74", 12);
    noStroke();
    fill(11, 20, 39, 120);
    ellipse(x, 252, 77, 11);
    drawCosmeticIcon(item, x, 214, 1.08);
    noStroke();
    fill("#f5f8ff");
    textStyle(BOLD);
    textSize(12);
    text(item.name, x, 285);
    drawStudioPanel(x, 309, 92, 20, owned ? "#203e40" : "#273654",
      owned ? "#46796a" : "#465a7e", 10);
    noStroke();
    fill(owned ? "#a4f1c7" : "#c2d2f0");
    textSize(11);
    text(equipped ? "Equipped" : owned ? "Unlocked" : "Locked", x, 309);
  });

  drawStudioPanel(400, 407, 744, 112);
  noStroke();
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  fill("#f5f8ff");
  textSize(16);
  text(cosmeticSpinInProgress ? "Spinning…" : "Gear Spin", 53, 388);
  textStyle(NORMAL);
  textSize(13);
  fill(cosmeticSpinMessage ? "#ffd873" : "#c2d2f0");
  text(cosmeticSpinInProgress ? "Looking for an item you don’t own." :
    cosmeticSpinMessage || "Every spin unlocks one new item.", 53, 418);
  if (cosmeticSpinInProgress) {
    const progressWidth = 300 * constrain(elapsed / SPIN_DURATION, 0, 1);
    fill("#2f446c");
    rect(203, 441, 300, 5, 3);
    fill("#ffd873");
    rect(53 + progressWidth / 2, 441, progressWidth, 5, 3);
  }
  drawCharacterChoice(631, 407, 231, 44,
    cosmeticSpinInProgress ? "Spinning…" : "Spin  ·  " + COSMETIC_SPIN_COST + " coins",
    true, startCosmeticSpin, { disabled: cosmeticSpinInProgress });
  pop();
}
function drawCosmeticIcon(cosmetic, x, y, size = 1, worn = false) {
  push();
  translate(x, y);
  scale(size);
  rectMode(CENTER);
  strokeJoin(ROUND);
  strokeCap(ROUND);
  if (cosmetic.category === "cape") {
    drawAnimatedCape(0, -29, 66, 69, cosmetic.color, cosmetic.accent);
  } else if (cosmetic.category === "backbling") {
    drawGearPack(cosmetic);
  } else if (cosmetic.category === "mask") {
    drawGearMask(cosmetic, worn);
  } else {
    drawGearHat(cosmetic);
  }
  pop();
}

function gearGradient(colorValue, top = -26, bottom = 28) {
  const shade = drawingContext.createLinearGradient(-19, top, 21, bottom);
  shade.addColorStop(0, lerpColor(color(colorValue), color("#fff7e9"), 0.43).toString());
  shade.addColorStop(0.45, colorValue);
  shade.addColorStop(1, lerpColor(color(colorValue), color("#16213b"), 0.55).toString());
  fill(colorValue);
  drawingContext.fillStyle = shade;
}

function drawGearPack(item) {
  stroke("#17223c");
  strokeWeight(2);
  if (item.style === "shield") {
    gearGradient("#a9c7e6");
    beginShape();
    vertex(-29, -24);
    quadraticVertex(0, -34, 29, -24);
    vertex(27, 1);
    quadraticVertex(24, 20, 0, 34);
    quadraticVertex(-24, 20, -27, 1);
    endShape(CLOSE);
    gearGradient(item.color);
    beginShape();
    vertex(-22, -19);
    quadraticVertex(0, -26, 22, -19);
    vertex(20, 0);
    quadraticVertex(18, 15, 0, 26);
    quadraticVertex(-18, 15, -20, 0);
    endShape(CLOSE);
    noStroke();
    fill(item.accent);
    starShape(0, 0, 13, 6, 5);
    fill("#e5f3ff");
    for (const x of [-24, 24]) circle(x, -19, 3);
    return;
  }

  if (item.style === "comet") {
    for (const x of [-21, 21]) {
      gearGradient("#9eb6d3");
      rect(x, 7, 14, 36, 5);
      fill("#32405d");
      rect(x, 24, 13, 7, 2);
    }
    gearGradient(item.color);
    ellipse(0, 0, 44, 61);
    gearGradient("#4788c7");
    ellipse(0, -8, 24, 23);
    noStroke();
    fill("#d8f7ff");
    arc(0, -9, 14, 13, PI, TWO_PI, CHORD);
    fill(item.accent);
    rect(0, 15, 15, 5, 2);
    return;
  }

  noFill();
  stroke("#263653");
  strokeWeight(4);
  arc(0, -24, 25, 16, PI, TWO_PI);
  stroke("#17223c");
  strokeWeight(2);
  gearGradient(item.color);
  rect(-23, 9, 14, 31, 6);
  rect(23, 9, 14, 31, 6);
  gearGradient(item.color);
  rect(0, 1, 48, 57, 13);
  gearGradient("#278fae", -8, 27);
  rect(0, 11, 37, 28, 8);
  stroke("#c9f5fa");
  strokeWeight(1.4);
  line(-12, 2, 12, 2);
  line(11, 2, 11, 7);
  noStroke();
  fill(item.accent);
  starShape(0, 14, 9, 4.5, 5);
  fill("#c9f5fa");
  rect(0, -16, 17, 3, 2);
}

function drawGearMask(item, worn) {
  const wing = item.id === "berry-mask" ? 24 : item.id === "mint-mask" ? 31 : 28;
  const point = item.id === "sky-mask" ? -12 : item.id === "berry-mask" ? -8 : -15;
  stroke("#14203a");
  strokeWeight(2.2);
  gearGradient(item.color, -13, 15);
  beginShape();
  vertex(-wing, point);
  quadraticVertex(-20, -14, -9, -10);
  quadraticVertex(0, -6, 9, -10);
  quadraticVertex(20, -14, wing, point);
  quadraticVertex(29, 4, 21, 8);
  quadraticVertex(9, 10, 4, 5);
  quadraticVertex(0, 2, -4, 5);
  quadraticVertex(-9, 10, -21, 8);
  quadraticVertex(-29, 4, -wing, point);
  endShape(CLOSE);
  for (const side of [-1, 1]) {
    push();
    scale(side, 1);
    stroke("#253550");
    strokeWeight(1.4);
    fill(worn ? "#fff3e7" : "#233758");
    ellipse(13, -1, 14, 8);
    noStroke();
    if (worn) {
      fill("#24324d");
      circle(12, -1, 4.5);
      fill("#fff7f0");
      circle(11, -2, 1.6);
    }
    fill(item.accent);
    if (item.id === "berry-mask") {
      circle(22, -6, 3.2);
    } else {
      quad(19, -7, 25, -9, 23, -6, 18, -5);
    }
    pop();
  }
}

function drawGearHat(item) {
  stroke("#19243e");
  strokeWeight(2);
  if (item.style === "crown") {
    gearGradient(item.color);
    beginShape();
    vertex(-29, -15);
    vertex(-16, -3);
    vertex(0, -28);
    vertex(16, -3);
    vertex(29, -15);
    vertex(25, 13);
    quadraticVertex(0, 19, -25, 13);
    endShape(CLOSE);
    noFill();
    stroke("#fff0a4");
    arc(0, 5, 49, 15, 0.23, PI - 0.23);
    noStroke();
    fill("#d27542");
    quad(0, -12, 7, -3, 0, 6, -7, -3);
    fill(item.accent);
    starShape(0, -3, 5, 2.5, 4);
    return;
  }

  if (item.style === "cap") {
    gearGradient(item.color);
    arc(-3, 5, 61, 56, PI, TWO_PI, CHORD);
    noFill();
    stroke("#c1e8ff");
    strokeWeight(1.3);
    bezier(-10, -19, -16, -10, -15, -4, -15, 3);
    stroke("#19243e");
    strokeWeight(2);
    gearGradient("#3e75b2", 1, 16);
    ellipse(13, 6, 53, 12);
    noStroke();
    fill(item.accent);
    ellipse(-2, -8, 17, 7);
    circle(-6, -10, 7);
    circle(0, -12, 9);
    return;
  }

  gearGradient(item.color);
  beginShape();
  vertex(-34, 18);
  quadraticVertex(-34, -20, 0, -28);
  quadraticVertex(34, -20, 34, 18);
  vertex(25, 15);
  quadraticVertex(21, -9, 0, -10);
  quadraticVertex(-21, -9, -25, 15);
  endShape(CLOSE);
  noFill();
  stroke("#d4b6ff");
  strokeWeight(1.4);
  bezier(-28, 10, -28, -13, -13, -25, -4, -25);
  noStroke();
  fill(item.accent);
  starShape(0, -19, 6, 3, 5);
}

function starShape(x, y, outerRadius, innerRadius, points) {
  beginShape();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = -HALF_PI + i * PI / points;
    vertex(x + cos(angle) * radius, y + sin(angle) * radius);
  }
  endShape(CLOSE);
}

function drawCharacter() {
  drawStudioHeader("Create Your Superhero", "Choose your hero and customize their outfit and gear.", "menu");

  drawStudioPanel(181, 281, 306, 358);
  drawStudioPanel(181, 274, 285, 317, "#20375e", "#405985", 12);
  push();
  noFill();
  stroke("#416091");
  strokeWeight(1);
  circle(181, 259, 218);
  circle(181, 259, 178);
  line(73, 390, 289, 390);
  pop();
  drawHeroPreview(181, 271);
  push();
  textFont("system-ui");
  textStyle(BOLD);
  textSize(13);
  fill("#d5e3ff");
  text(character.hero === "female" ? "Female Hero" : "Male Hero", 181, 444);
  pop();

  drawCharacterChoice(442, 123, 200, 42, "Female Hero", character.hero === "female",
    () => { character.hero = "female"; savePreferences(); }, { pressed: character.hero === "female" });
  drawCharacterChoice(663, 123, 200, 42, "Male Hero", character.hero === "male",
    () => { character.hero = "male"; savePreferences(); }, { pressed: character.hero === "male" });

  const rows = [
    { key: "shirt", label: "Suit" },
    { key: "pants", label: "Pants" },
    { key: "shoes", label: "Boots" },
    { key: "headwear", label: "Hair" },
    { key: "cape", label: "Cape" },
    { key: "backbling", label: "Back Bling" },
    { key: "mask", label: "Mask" },
    { key: "hat", label: "Hat" }
  ];
  push();
  textFont("system-ui");
  rows.forEach(({ key, label }, index) => {
    const x = 442 + index % 2 * 221;
    const y = 187 + Math.floor(index / 2) * 68;
    const option = cosmeticCatalog[key]
      ? getEquippedCosmetic(key)
      : characterOptions[key][character[key]];
    drawStudioPanel(x, y, 200, 57, "#172645", "#405985", 10);
    noStroke();
    fill("#c2d2f0");
    textStyle(BOLD);
    textSize(11);
    text(label, x, y - 13);
    textStyle(NORMAL);
    textSize(13);
    fill("#f5f8ff");
    text(option?.name || "None", x, y + 9);
    if (characterOptions[key] && option.color) {
      fill(option.color);
      stroke("#97acd1");
      strokeWeight(1);
      circle(x + 76, y - 16, 10);
      noStroke();
    }
    const optionName = option?.name || "None";
    drawCharacterChoice(x - 76, y + 7, 29, 28, "‹", false, () => cycleCharacterOption(key, -1),
      { label: "Previous " + label + ". Current: " + optionName });
    drawCharacterChoice(x + 76, y + 7, 29, 28, "›", false, () => cycleCharacterOption(key, 1),
      { label: "Next " + label + ". Current: " + optionName });
  });
  pop();
  drawCharacterChoice(552, 444, 421, 32, "Visit the Gear Shop  →", false, () => useButton("cosmetics"));
}
function cycleCharacterOption(part, direction) {
  if (cosmeticCatalog[part]) {
    const ownedItems = getOwnedCosmetics(part);
    const options = part === "cape" ? ownedItems : [null, ...ownedItems];
    const currentId = rewardProgress.equippedCosmetics[part];
    const currentIndex = options.findIndex((cosmetic) =>
      cosmetic ? cosmetic.id === currentId : !currentId
    );
    const nextIndex = (currentIndex + direction + options.length) % options.length;
    const selectedItem = options[nextIndex];
    rewardProgress.equippedCosmetics[part] = selectedItem ? selectedItem.id : null;
    if (part === "cape") {
      rewardProgress.equippedCape = selectedItem.id;
    }
    saveRewardProgress();
    academyAudio.play("tap");
    return;
  }
  const count = characterOptions[part].length;
  character[part] = (character[part] + direction + count) % count;
  savePreferences();
}

function drawCharacterChoice(x, y, w, h, label, selected, onSelect, options = {}) {
  const hovering = registerCanvasButton(x, y, w, h, label, onSelect, options);
  drawStudioPanel(x, y + 3, w, h, "#0d1930", "#0d1930", 9);
  drawStudioPanel(x, y, w, h,
    selected ? (hovering ? "#ffedaf" : "#ffda82") : (hovering ? "#304e7b" : "#22375c"),
    selected ? "#ffedb3" : hovering ? "#a8c5ff" : "#5979aa", 9);
  push();
  noStroke();
  fill(selected ? "#29243c" : "#f5f8ff");
  textFont("system-ui");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(options.size || (label.length === 1 ? 20 : 14));
  text(label, x, y);
  pop();
}
function drawHeroPreview(x, y) {
  const female = character.hero === "female";
  const hairStyle = character.headwear;
  const hairColor = female ? "#412c4f" : "#382941";
  const hairHighlight = female ? "#8e5d8b" : "#7a5069";
  const shirt = characterOptions.shirt[character.shirt].color;
  const pants = characterOptions.pants[character.pants].color;
  const shoes = characterOptions.shoes[character.shoes].color;
  const cape = getEquippedCosmetic("cape") || capeCosmetics[0];
  const backbling = getEquippedCosmetic("backbling");
  const mask = getEquippedCosmetic("mask");
  const hat = getEquippedCosmetic("hat");
  const skin = "#f6b48a";
  const ink = "#182441";
  const shoulder = female ? 27 : 34;
  const waist = female ? 18 : 25;
  const hips = female ? 25 : 27;
  const fist = shoulder + 16;
  push();
  translate(x, y);
  scale(1.16);
  rectMode(CENTER);
  strokeJoin(ROUND);
  strokeCap(ROUND);
  noStroke();
  fill(12, 19, 37, 155);
  ellipse(0, 117, 135, 15);

  push();
  translate(18, -34);
  rotate(-0.19);
  scale(1.72, 2.02);
  drawCosmeticIcon(cape, 0, 29);
  pop();
  if (backbling) {
    drawCosmeticIcon(backbling, -44, -17, 0.8);
  }

  stroke(ink);
  strokeWeight(2.5);
  fill(pants);
  quad(-hips, 27, -1, 32, -9, 87, -30, 85);
  quad(1, 32, hips, 27, 30, 85, 9, 87);
  noStroke();
  fill(255, 255, 255, 46);
  quad(-hips + 5, 37, -hips + 11, 38, -21, 80, -26, 79);
  quad(hips - 11, 38, hips - 5, 37, 26, 79, 21, 80);

  for (const side of [-1, 1]) {
    push();
    scale(side, 1);
    stroke(ink);
    strokeWeight(2.5);
    fill(shoes);
    beginShape();
    vertex(9, 79);
    bezierVertex(16, 82, 23, 81, 30, 77);
    vertex(32, 97);
    bezierVertex(43, 98, 47, 106, 41, 110);
    bezierVertex(34, 113, 23, 113, 9, 111);
    vertex(7, 104);
    endShape(CLOSE);
    stroke(255, 255, 255, 144);
    strokeWeight(2);
    line(12, 85, 27, 84);
    line(29, 104, 37, 104);
    pop();
  }

  stroke(ink);
  strokeWeight(2.5);
  fill(shirt);
  for (const side of [-1, 1]) {
    push();
    scale(side, 1);
    beginShape();
    vertex(shoulder - 4, -35);
    bezierVertex(shoulder + 11, -36, fist - 4, -10, fist + 5, 4);
    bezierVertex(fist + 7, 12, fist + 4, 18, fist - 4, 20);
    vertex(fist - 13, 11);
    bezierVertex(fist - 16, 0, shoulder - 5, -10, shoulder - 11, -18);
    endShape(CLOSE);
    fill("#223759");
    rect(fist - 1, 14, 19, 21, 7);
    noStroke();
    fill("#ffd873");
    rect(fist - 1, 6, 16, 4, 2);
    pop();
  }

  fill(shirt);
  beginShape();
  vertex(-shoulder, -31);
  bezierVertex(-shoulder + 9, -46, shoulder - 9, -46, shoulder, -31);
  bezierVertex(shoulder + 4, -18, waist + 5, -4, waist, 14);
  bezierVertex(waist + 1, 24, hips - 2, 28, hips, 33);
  bezierVertex(12, 37, -12, 37, -hips, 33);
  bezierVertex(-hips + 2, 28, -waist - 1, 24, -waist, 14);
  bezierVertex(-waist - 5, -4, -shoulder - 4, -18, -shoulder, -31);
  endShape(CLOSE);
  noStroke();
  fill(255, 255, 255, 60);
  quad(-shoulder + 4, -27, -shoulder + 12, -30, -waist + 8, 12, -waist + 4, 17);
  fill(15, 28, 60, 92);
  quad(shoulder - 11, -30, shoulder - 4, -26, waist - 4, 17, waist - 11, 16);
  for (const side of [-1, 1]) {
    const claspX = side * (shoulder - 8);
    fill(cape.accent);
    rect(claspX, -29, 12, 13, 4);
    fill("#ffda84");
    circle(claspX, -29, 6);
  }
  fill("#203456");
  rect(0, 27, 2 * hips - 2, 10, 4);
  fill("#ffd873");
  rect(0, 27, 14, 12, 4);
  fill("#182a4e");
  if (female) {
    circle(0, -7, 32);
  } else {
    beginShape();
    vertex(-15, -20);
    vertex(15, -20);
    vertex(12, -2);
    vertex(0, 10);
    vertex(-12, -2);
    endShape(CLOSE);
  }
  fill("#ffdf83");
  starShape(0, -7, 12, 5.5, 5);

  stroke(ink);
  strokeWeight(2.5);
  fill(skin);
  rect(0, -44, 18, 22, 7);
  if (hairStyle === 2 || (female && hairStyle === 0)) {
    fill(hairColor);
    beginShape();
    vertex(-25, -101);
    bezierVertex(-47, -87, -29, -56, -44, -33);
    bezierVertex(-26, -29, -14, -45, -17, -68);
    vertex(21, -69);
    bezierVertex(17, -50, 24, -33, 38, -36);
    bezierVertex(33, -57, 41, -85, 26, -101);
    endShape(CLOSE);
    noFill();
    stroke(hairHighlight);
    strokeWeight(2);
    bezier(-32, -67, -28, -55, -34, -44, -37, -40);
    bezier(30, -70, 32, -57, 29, -49, 33, -43);
  }
  stroke(ink);
  strokeWeight(2.5);
  fill("#df9578");
  ellipse(-26, -76, 12, 16);
  ellipse(26, -76, 12, 16);
  fill(skin);
  beginShape();
  vertex(-27, -92);
  bezierVertex(-9, -106, 9, -106, 27, -92);
  vertex(26, -70);
  bezierVertex(25, -56, female ? 13 : 18, -49, 0, -48);
  bezierVertex(female ? -13 : -18, -49, -25, -56, -26, -70);
  endShape(CLOSE);

  fill(hairColor);
  if (hairStyle === 1) {
    ellipse(0, -99, 58, 27);
    for (let i = 0; i < 5; i++) {
      circle(-22 + i * 11, -101 - 8 * sin(i * PI / 4), 17);
    }
  } else {
    beginShape();
    vertex(-27, -79);
    bezierVertex(-36, -96, -26, -112, -10, -114);
    bezierVertex(3, -121, 16, -105, female ? 24 : 28, -114);
    bezierVertex(29, -112, 29, -107, 24, -104);
    bezierVertex(30, -102, 31, -94, 26, -84);
    vertex(20, -90);
    bezierVertex(15, -90, 7, -94, female ? 1 : -5, -101);
    bezierVertex(-11, -94, -19, -84, -27, -79);
    endShape(CLOSE);
  }
  noFill();
  stroke(hairHighlight);
  strokeWeight(2.4);
  bezier(-20, -101, -12, -109, -1, -110, 12, -103);

  stroke("#563649");
  strokeWeight(2);
  line(-18, -83, -7, -85);
  line(7, -85, 18, -83);
  noStroke();
  fill("#fff3e7");
  ellipse(-12, -77, 13, 8);
  ellipse(12, -77, 13, 8);
  fill("#24324d");
  circle(-11, -77, 5);
  circle(13, -77, 5);
  fill("#fff7f0");
  circle(-12, -78, 2);
  circle(12, -78, 2);
  fill("#e9907f");
  ellipse(-18, -66, 7, 4);
  ellipse(18, -66, 7, 4);
  fill("#68394c");
  arc(0, -62, 17, 13, 0, PI, CHORD);
  fill("#fff2de");
  arc(0, -62, 13, 5, 0, PI, CHORD);

  if (mask) drawCosmeticIcon(mask, 0, -76, 0.98, true);
  if (hat) drawCosmeticIcon(hat, 0, hat.style === "hood" ? -96 : -109, 1.04, true);
  pop();
}

function setupSettings() {
  document.getElementById("settings-back").addEventListener("click", () => setScreen("menu"));
  document.getElementById("hero-name").addEventListener("input", (event) => {
    settings.name = event.target.value;
    savePreferences();
  });
  document.getElementById("hero-difficulty").addEventListener("change", (event) => setDifficulty(event.target.value));
  document.getElementById("hero-volume").addEventListener("input", (event) => {
    settings.volume = Number(event.target.value);
    academyAudio.update(settings);
    document.getElementById("hero-volume-value").value = settings.volume + "%";
    savePreferences();
  });
  for (const [id, preference] of [["hero-sound", "sound"], ["hero-music", "music"], ["hero-vibration", "hapticFeedback"]]) {
    document.getElementById(id).addEventListener("change", (event) => {
      settings[preference] = event.target.checked;
      academyAudio.update(settings);
      savePreferences();
    });
  }
}

function syncSettings() {
  document.getElementById("hero-name").value = settings.name;
  document.getElementById("hero-difficulty").value = settings.difficulty;
  document.getElementById("difficulty-goal").textContent =
    "Changes the missions, guides, and accuracy goals.";
  document.getElementById("hero-volume").value = settings.volume;
  document.getElementById("hero-volume-value").value = settings.volume + "%";
  document.getElementById("hero-sound").checked = settings.sound;
  document.getElementById("hero-music").checked = settings.music;
  document.getElementById("hero-vibration").checked = settings.hapticFeedback;
}

function setDifficulty(difficulty) {
  if (!Object.hasOwn(PASS_ACCURACY_BY_DIFFICULTY, difficulty)) return;
  settings.difficulty = difficulty;
  if (!settingsPanel.hidden) syncSettings();
  savePreferences();
}

function loadPreferences() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(PREFERENCES_KEY));
    if (!stored) return;
    const savedSettings = stored.settings || {};
    if (typeof savedSettings.name === "string") settings.name = savedSettings.name.slice(0, 24);
    if (typeof savedSettings.sound === "boolean") settings.sound = savedSettings.sound;
    if (typeof savedSettings.music === "boolean") settings.music = savedSettings.music;
    if (Number.isFinite(savedSettings.volume)) {
      settings.volume = Math.round(Math.max(0, Math.min(100, savedSettings.volume)));
    }
    if (Object.hasOwn(PASS_ACCURACY_BY_DIFFICULTY, savedSettings.difficulty)) {
      settings.difficulty = savedSettings.difficulty;
    }
    if (typeof savedSettings.hapticFeedback === "boolean") settings.hapticFeedback = savedSettings.hapticFeedback;

    const savedCharacter = stored.character || {};
    if (savedCharacter.hero === "female" || savedCharacter.hero === "male") character.hero = savedCharacter.hero;
    for (const [part, options] of Object.entries(characterOptions)) {
      const index = savedCharacter[part];
      if (Number.isInteger(index) && index >= 0 && index < options.length) character[part] = index;
    }
  } catch (error) {
    console.warn("Could not load saved player preferences.", error);
  }
}

function savePreferences() {
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ settings, character }));
  } catch (error) {
    console.warn("Could not save player preferences.", error);
  }
}
function loadRewardProgress() {
  const defaultProgress = {
    coins: 0,
    ownedCosmetics: ["classic"],
    equippedCape: "classic",
    equippedCosmetics: { cape: "classic", backbling: null, mask: null, hat: null }
  };
  let savedProgress;
  try {
    savedProgress = window.localStorage.getItem(REWARD_PROGRESS_KEY);
  } catch (error) {
    console.error("Could not load saved reward progress.", error);
    return defaultProgress;
  }
  if (!savedProgress) {
    return defaultProgress;
  }

  try {
    const parsed = JSON.parse(savedProgress);
    const validCosmeticIds = allCosmetics.map((cosmetic) => cosmetic.id);
    const ownedCosmetics = Array.isArray(parsed.ownedCosmetics)
      ? [...new Set(parsed.ownedCosmetics.filter((id) => validCosmeticIds.includes(id)))]
      : ["classic"];
    if (!ownedCosmetics.includes("classic")) {
      ownedCosmetics.push("classic");
    }
    const legacyCape = ownedCosmetics.includes(parsed.equippedCape)
      ? parsed.equippedCape
      : "classic";
    const savedEquipment = parsed.equippedCosmetics || {};
    const equippedCosmetics = { cape: legacyCape };
    for (const category of ["backbling", "mask", "hat"]) {
      const savedId = savedEquipment[category];
      equippedCosmetics[category] = ownedCosmetics.includes(savedId) &&
        allCosmetics.some((cosmetic) => cosmetic.id === savedId && cosmetic.category === category)
        ? savedId
        : null;
    }
    return {
      coins: Number.isSafeInteger(parsed.coins) && parsed.coins >= 0 ? parsed.coins : 0,
      ownedCosmetics,
      equippedCape: legacyCape,
      equippedCosmetics
    };
  } catch (error) {
    console.error("Saved reward progress is invalid.", error);
    return defaultProgress;
  }
}

function saveRewardProgress() {
  try {
    window.localStorage.setItem(REWARD_PROGRESS_KEY, JSON.stringify(rewardProgress));
  } catch (error) {
    console.error("Could not save reward progress.", error);
  }
}

function awardCoins(amount) {
  rewardProgress.coins += amount;
  saveRewardProgress();
}

function drawWallet(x, y) {
  push();
  noStroke();
  fill(255, 215, 83);
  circle(x - 50, y, 24);
  fill(148, 97, 17);
  textSize(15);
  textStyle(BOLD);
  text("C", x - 50, y);
  fill(255);
  textSize(16);
  text(rewardProgress.coins + " coins", x + 12, y);
  pop();
}

function getCosmetic(id) {
  return allCosmetics.find((cosmetic) => cosmetic.id === id) || null;
}

function getOwnedCosmetics(category) {
  return cosmeticCatalog[category].filter((cosmetic) =>
    rewardProgress.ownedCosmetics.includes(cosmetic.id)
  );
}

function getEquippedCosmetic(category) {
  const id = rewardProgress.equippedCosmetics[category];
  return getCosmetic(id);
}

function startCosmeticSpin() {
  if (cosmeticSpinInProgress) {
    return;
  }
  const availableCosmetics = allCosmetics.filter((cosmetic) =>
    cosmetic.id !== "classic" && !rewardProgress.ownedCosmetics.includes(cosmetic.id)
  );
  if (availableCosmetics.length === 0) {
    cosmeticSpinMessage = "You've unlocked every cosmetic!";
    announce(cosmeticSpinMessage);
    return;
  }
  if (rewardProgress.coins < COSMETIC_SPIN_COST) {
    cosmeticSpinMessage = "You need " + COSMETIC_SPIN_COST + " coins to spin.";
    announce(cosmeticSpinMessage);
    return;
  }

  cosmeticSpinPrizeId = random(availableCosmetics).id;
  cosmeticSpinStartedAt = millis();
  cosmeticSpinInProgress = true;
  academyAudio.play("spin");
  cosmeticSpinMessage = "";
}

function finishCosmeticSpin() {
  const prize = getCosmetic(cosmeticSpinPrizeId);
  if (!prize) {
    console.error("The cosmetic spin prize is no longer available.");
    cosmeticSpinInProgress = false;
    cosmeticSpinPrizeId = "";
    cosmeticSpinMessage = "The spin could not be completed. Please try again.";
    return;
  }
  rewardProgress.coins -= COSMETIC_SPIN_COST;
  if (!rewardProgress.ownedCosmetics.includes(prize.id)) {
    rewardProgress.ownedCosmetics.push(prize.id);
  }
  rewardProgress.equippedCosmetics[prize.category] = prize.id;
  if (prize.category === "cape") {
    rewardProgress.equippedCape = prize.id;
  }
  cosmeticCategory = prize.category;
  cosmeticSpinInProgress = false;
  cosmeticSpinPrizeId = "";
  cosmeticSpinMessage = "Unlocked and equipped: " + prize.name + "!";
  academyAudio.play("complete");
  saveRewardProgress();
  announce(cosmeticSpinMessage);
}

function useButton(action) {
  if (Object.hasOwn(EXERCISES, action)) {
    enterExercise(action);
  } else if (action === "closeTypingTutorial") {
    typingTutorialOpen = false;
    announce("Mission " + (typingPhraseIndex + 1) + ": " + typingPhrases[typingPhraseIndex]);
  } else if (action === "typing" || action === "restartTyping") {
    typingPhrases = typingPhrasesByDifficulty[settings.difficulty];
    typingPhraseIndex = 0;
    typingAnswer = "";
    typingMessage = "";
    typingCorrectTaps = 0;
    typingTotalTaps = 0;
    typingLastAccuracy = 0;
    typingRewardReceived = false;
    typingTutorialOpen = true;
    startAttemptClock();
    setScreen("typing");
  } else {
    setScreen(action);
  }
}
