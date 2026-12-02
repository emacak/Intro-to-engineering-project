
let paintLayer;
let outlineLayer;
let paperLayer;
let maskLayer;

let gameState = "NO_COLOR";
let activeTool = "brush";
let selectedColor = null;
let brushSize = 18;
let exerciseDifficulty = "Normal";
let passedExercise = false;
let passAccuracy = 85;
let completionNotified = false;
const LEVEL_COMPLETION_REWARD = 25;
let tutorialOpen = true;
let ignoreInputUntilRelease = false;
const DIFFICULTY_SETTINGS = {
  Easy: { brushSize: 28, passAccuracy: 70, coverage: 10, pages: ["Hero Badge", "Bolt"] },
  Normal: { brushSize: 18, passAccuracy: 85, coverage: 16, pages: ["Sky Scout", "Signal Lantern", "Rocket Pup"] },
  Hard: { brushSize: 10, passAccuracy: 95, coverage: 22, pages: ["Star Guardian", "Rescue Jet", "Night Owl Drone"] }
};
const COMIC_OBJECTS = {
  "Signal Lantern": {
    pieces: [
      // Folding handle, glass housing, cap, and base.
      "M-70-99 V-116 Q-70-158-28-158 H28 Q70-158 70-116 V-99 H49 V-114 Q49-137 26-137 H-26 Q-49-137-49-114 V-99 Z",
      "M-92-77 H92 L114 89 Q103 110 80 117 H-80 Q-103 110-114 89 Z",
      "M-75-119 H75 L103-88 Q114-74 97-63 H-97 Q-114-74-103-88 Z",
      "M-109 89 Q0 102 109 89 L123 116 Q131 135 108 146 H-108 Q-131 135-123 116 Z"
    ],
    details: [
      "M-78-49 Q0-41 78-49 L94 77 Q0 87-94 77 Z",
      "M-64-42 L-77 69 M64-42 L77 69 M-52-105 H52 M-94 127 H94",
      "M0-30 L12-7 38-3 19 16 24 42 0 30 -24 42 -19 16 -38-3 -12-7 Z",
      "M-60 15 H-48 M48 15 H60 M0-48 V-38 M0 48 V59",
      "M-8 108 H8 Q17 108 17 117 Q17 126 8 126 H-8 Q-17 126-17 117 Q-17 108-8 108 Z"
    ]
  },
  "Rocket Pup": {
    pieces: [
      "M-49-12 Q-113-30-126 15 Q-112 59-118 104 L-94 111 Q-72 90-50 75 Z",
      "M-76 53 Q-130 36-139 71 Q-134 91-101 87 Q-77 82-60 92 Z",
      "M-63 23 Q-80 68-65 115 Q-52 140 4 137 Q46 132 49 100 L50 37 Z",
      "M-65 100 Q-58 119-38 114 L-34 144 Q-56 155-82 144 Q-83 128-65 100 Z",
      "M38 79 Q58 86 54 124 Q71 130 68 148 Q42 156 15 148 L19 98 Z",
      "M-44-82 Q-86-94-105-56 Q-119-21-98 9 Q-68 31-47-2 Z",
      "M52-93 Q90-104 109-71 Q130-32 104-9 Q85 3 57-18 Z",
      "M-63-70 Q-37-130 27-126 Q86-116 88-57 Q106-13 71 15 Q40 43-11 27 Q-78 18-63-70 Z",
      "M17-25 Q26-49 56-47 Q93-48 95-19 Q94 17 52 20 Q13 20 17-25 Z",
      "M-40 17 Q0 33 56 23 L53 45 Q10 55-43 37 Z"
    ],
    details: [
      "M-46-56 Q-26-69-7-57 M42-64 Q58-77 72-65 M-30-51 V-42 M57-61 V-53",
      "M43-27 Q54-33 64-25 Q62-15 53-13 Q46-17 43-27 Z M53-13 Q55 2 69-4 M53-13 Q48 1 36-5",
      "M-98-49 Q-104-24-93-10 M102-62 Q116-37 103-23 M-33-100 Q-19-87-14-76",
      "M3 39 L17 31 31 40 27 55 17 60 7 55 Z M-108 23 Q-96 11-78 14 M-107 36 Q-93 26-72 28",
      "M-72 134 L-69 143 M-59 135 L-56 146 M49 136 V149 M58 134 L60 146"
    ]
  },
  "Night Owl Drone": {
    pieces: [
      "M-48-45 Q-113-88-194-47 L-184-12 -159 3 -170 24 -132 47 -139 62 -100 83 -80 75 -53 94 Z",
      "M48-45 Q113-88 194-47 L184-12 159 3 170 24 132 47 139 62 100 83 80 75 53 94 Z",
      "M-53 56 L-52 124 -25 155 -10 137 0 151 10 137 25 155 52 124 53 56 Z",
      "M-77-31 Q0-69 77-31 L74 48 Q57 90 0 112 Q-57 90-74 48 Z",
      "M-34 91 L-49 114 -46 130 -30 119 -15 129 -14 109 Z M34 91 L49 114 46 130 30 119 15 129 14 109 Z",
      "M-78-96 L-85-143 -41-116 Q0-134 41-116 L85-143 78-96 Q102-72 84-34 Q66 5 0 17 Q-66 5-84-34 Q-102-72-78-96 Z",
      "M-76-72 Q-73-105-39-100 Q-10-99 0-67 Q10-99 39-100 Q73-105 76-72 Q79-33 38-28 Q12-29 0-53 Q-12-29-38-28 Q-79-33-76-72 Z",
      "M-14-47 L0-61 14-47 0-23 Z"
    ],
    details: [
      "M-62-67 A24 24 0 1 0-14-67 A24 24 0 1 0-62-67 Z M14-67 A24 24 0 1 0 62-67 A24 24 0 1 0 14-67 Z",
      "M-49-67 A11 11 0 1 0-27-67 A11 11 0 1 0-49-67 Z M27-67 A11 11 0 1 0 49-67 A11 11 0 1 0 27-67 Z",
      "M-72-122 L-50-110 M72-122 L50-110 M-82-46 Q-75-19-42-13 M82-46 Q75-19 42-13",
      "M-169-39 Q-123-62-80-35 L-87-17 Q-130-31-170-19 M169-39 Q123-62 80-35 L87-17 Q130-31 170-19",
      "M-153 8 L-97 0 M-143 30 L-94 16 M-124 55 L-87 32 M153 8 L97 0 M143 30 L94 16 M124 55 L87 32",
      "M-38 15 H38 L44 43 Q30 72 0 84 Q-30 72-44 43 Z M0 23 L17 45 0 67 -17 45 Z M-33 44 H-25 M25 44 H33",
      "M-7 108 V131 M7 108 V131 M-38 124 L-26 138 M38 124 L26 138"
    ]
  }
};
let pageIndex = 0;
let coloredPercent = 0;
let coverageDirty = false;
let heroPixelOffsets = [];
let backgroundPixelOffsets = [];
let paintedInside = 0;
let paintedOutside = 0;
let comicEarnedReward = false;
const exerciseStatus = document.getElementById("exercise-status");
let draggingSizeSlider = false;
let previousBoardPoint = null;
let colorPointer = null;
let brushPoint = { x: -1, y: -1 };
let colorControls;

let feedbackMessage = "Select a color on the left to begin!";
let feedbackType = "neutral";

const BOARD = {
  x: 135,
  y: 65,
  w: 480,
  h: 410
};

const PALETTE = [
  { name: "Red",    hex: "#FF0000" },
  { name: "Orange", hex: "#FF8800" },
  { name: "Yellow", hex: "#FFFF00" },
  { name: "Green",  hex: "#00EE00" },
  { name: "Blue",   hex: "#0022FF" },
  { name: "Purple", hex: "#8800FF" },
  { name: "Pink",   hex: "#FF00FF" }
].map((swatch, index) => ({ ...swatch, x: 70, y: 113 + index * 54, r: 21 }));

const TOOLS = [
  { type: "brush",  label: "Brush",  x: 704, y: 114, r: 27 },
  { type: "eraser", label: "Eraser", x: 704, y: 193, r: 27 }
];

const FINISH_BTN = { x: 704, y: 435, w: 120, h: 42 };
const CLEAR_BTN  = { x: 704, y: 380, w: 120, h: 38 };
const SIZE_SLIDER = { x: 654, y: 345, w: 100, min: 4, max: 50 };
function setup() {
  exerciseDifficulty = window.exerciseDifficulty || "Normal";
  const difficultySettings = DIFFICULTY_SETTINGS[exerciseDifficulty];
  brushSize = difficultySettings.brushSize;
  passAccuracy = difficultySettings.passAccuracy;
  feedbackMessage = "Pick a color to begin your comic.";

  const cnv = createCanvas(800, 500);
  const stage = document.getElementById("exercise-stage");
  if (stage) cnv.parent(stage);
  cnv.elt.tabIndex = 0;
  cnv.elt.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || colorPointer !== null) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    colorPointer = event.pointerId;
    updateColorPoint(event);
    pressColorControl(brushPoint.x, brushPoint.y);
    dragColorStroke(event);
  });
  cnv.elt.addEventListener("pointermove", dragColorStroke);
  cnv.elt.addEventListener("pointerup", endColorStroke);
  cnv.elt.addEventListener("pointercancel", endColorStroke);
  cnv.elt.addEventListener("lostpointercapture", endColorStroke);
  cnv.elt.addEventListener("pointerleave", () => {
    if (colorPointer === null) brushPoint = { x: -1, y: -1 };
  });
  cnv.elt.setAttribute("aria-label", "Color in the Lines canvas. Press Enter to close instructions, check the page, or continue.");
  cnv.elt.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.repeat) return;
    event.preventDefault();
    if (tutorialOpen) tutorialOpen = false;
    else if (gameState === "END") continueComic();
    else checkPage();
  });
  textFont("system-ui");
  paintLayer = createGraphics(BOARD.w, BOARD.h);
  paintLayer.pixelDensity(1);
  paintLayer.clear();

  outlineLayer = createGraphics(BOARD.w, BOARD.h);
  paperLayer = createGraphics(BOARD.w, BOARD.h);
  maskLayer = createGraphics(BOARD.w, BOARD.h);
  maskLayer.pixelDensity(1);
  setupColorControls();

  buildSuperheroArtwork();
}

function updateColorPoint(event) {
  const box = event.currentTarget.getBoundingClientRect();
  brushPoint = {
    x: (event.clientX - box.left) * width / box.width,
    y: (event.clientY - box.top) * height / box.height
  };
}

function dragColorStroke(event) {
  if (colorPointer !== null && colorPointer !== event.pointerId) return;
  updateColorPoint(event);
  if (colorPointer === null || tutorialOpen || ignoreInputUntilRelease || gameState === "END") return;
  if (draggingSizeSlider) updateBrushSize(brushPoint.x);
  else handleBoardPainting(brushPoint.x, brushPoint.y);
}

function setupColorControls() {
  const controls = createExerciseTouchControls();
  const status = document.createElement("p");
  controls.append(status);
  const primary = addExerciseButton(controls, "Start coloring", () => {
    if (tutorialOpen) tutorialOpen = false;
    else continueComic();
  });
  const tools = document.createElement("div");
  tools.className = "color-touch-tools";
  controls.append(tools);
  const swatches = PALETTE.map((swatch) => {
    const button = addExerciseButton(tools, "", () => pressColorControl(swatch.x, swatch.y));
    button.classList.add("color-swatch");
    button.setAttribute("aria-label", swatch.name);
    const dot = document.createElement("i");
    dot.style.background = swatch.hex;
    button.append(dot);
    return button;
  });
  for (const tool of TOOLS) addExerciseButton(tools, tool.label, () => pressColorControl(tool.x, tool.y));
  const label = document.createElement("label");
  label.textContent = "Size";
  const size = document.createElement("input");
  size.type = "range";
  size.min = SIZE_SLIDER.min;
  size.max = SIZE_SLIDER.max;
  size.addEventListener("input", () => { brushSize = Number(size.value); });
  label.append(size);
  tools.append(label);
  addExerciseButton(tools, "Clear", resetExercise);
  addExerciseButton(tools, "Check page", checkPage);
  colorControls = { status, primary, tools, swatches, size };
  syncColorControls();
}

function syncColorControls() {
  const { status, primary, tools, swatches, size } = colorControls;
  const ending = gameState === "END";
  const playing = !tutorialOpen && !ending;
  const rules = DIFFICULTY_SETTINGS[exerciseDifficulty];
  const message = tutorialOpen ? "Pick a color and drag inside the picture." : ending ? exerciseStatus.textContent :
    rules.pages[pageIndex] + " · Colored " + coloredPercent + "% of " + rules.coverage + "% · Accuracy " +
    getColoringAccuracy() + "% of " + passAccuracy + "%";
  if (status.textContent !== message) status.textContent = message;
  document.body.dataset.colorBoard = String(playing);
  primary.hidden = playing;
  tools.hidden = !playing;
  if (!playing) {
    const label = tutorialOpen ? "Start coloring" : !passedExercise ? "Keep coloring" :
      pageIndex + 1 === rules.pages.length ? "Play again" : "Next page";
    if (primary.textContent !== label) primary.textContent = label;
  }
  if (Number(size.value) !== brushSize) size.value = brushSize;
  swatches.forEach((button, index) => {
    const pressed = String(activeTool === "brush" && selectedColor === PALETTE[index].hex);
    if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
  });
}

function draw() {
  background("#241a47");

  push();
  fill("#382965");
  stroke("#6f58a6");
  rectMode(CORNER);
  rect(18, 65, 104, 410, 13);
  rect(625, 65, 157, 410, 13);
  rectMode(CENTER);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  fill("#f5f8ff");
  textSize(23);
  const pages = DIFFICULTY_SETTINGS[exerciseDifficulty].pages;
  text("Page " + (pageIndex + 1) + " of " + pages.length + "  \u2022  " + pages[pageIndex], BOARD.x + BOARD.w / 2, 23);
  fill("#c3d2ed");
  textSize(11);
  text("Pick a color", 70, 79);
  pop();
  drawHowToPlayButton();

  drawFeedbackBanner();


  push();
  stroke("#6382b4");
  strokeWeight(1.5);
  fill(255);
  rectMode(CORNER);
  rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 12);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 12);
  drawingContext.clip();
  image(paperLayer, BOARD.x, BOARD.y);
  image(paintLayer, BOARD.x, BOARD.y);
  image(outlineLayer, BOARD.x, BOARD.y);
  drawingContext.restore();

  noFill();
  stroke("#6382b4");
  strokeWeight(1.5);
  rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 12);
  pop();

  if (coverageDirty && frameCount % 8 === 0) updateCoverage();
  drawPaletteUI();
  drawToolsUI();

  // 6. Custom Brush Cursor Preview
  if (!tutorialOpen && isInsideBoard(brushPoint.x, brushPoint.y) && gameState !== "END") {
    push();
    noFill();
    stroke(activeTool === "eraser" ? 80 : 0);
    strokeWeight(1.5);
    circle(brushPoint.x, brushPoint.y, brushSize);
    pop();
  }

  if (gameState === "END") {
    drawEndOverlay();
  }
  if (tutorialOpen) {
    drawTutorialOverlay();
  }
  syncColorControls();
}

function handleBoardPainting(x, y) {
  if (!isInsideBoard(x, y)) {
    previousBoardPoint = null;
    return;
  }

  const lx = x - BOARD.x;
  const ly = y - BOARD.y;
  const previous = previousBoardPoint;
  previousBoardPoint = { x: lx, y: ly };

  if (activeTool === "eraser") {
    paintLayer.erase();
    paintLayer.strokeWeight(brushSize);
    paintLayer.strokeCap(ROUND);
    if (previous) paintLayer.line(previous.x, previous.y, lx, ly);
    else paintLayer.point(lx, ly);
    paintLayer.noErase();
    coverageDirty = true;

    return;
  }

  if (!selectedColor || gameState === "NO_COLOR") {
    feedbackType = "negative";
    feedbackMessage = "Pick a color from the left palette first!";
    return;
  }

  gameState = "DRAWING";

  paintLayer.stroke(selectedColor);
  paintLayer.strokeWeight(brushSize);
  paintLayer.strokeCap(ROUND);
  if (previous) paintLayer.line(previous.x, previous.y, lx, ly);
  else paintLayer.point(lx, ly);

  coverageDirty = true;
}

function pressColorControl(x, y) {
  if (tutorialOpen) {
    if (x > width / 2 - 90 && x < width / 2 + 90 &&
        y > height / 2 + 112 - 22 && y < height / 2 + 112 + 22) {
      tutorialOpen = false;
      ignoreInputUntilRelease = true;
    }
    return;
  }

  if (x >= 680 && x <= 790 && y >= 10 && y <= 44) {
    tutorialOpen = true;
    return;
  }

  if (gameState === "END") {
    if (Math.abs(x - width / 2) < 108 && Math.abs(y - (height / 2 + 95)) < 22) {
      continueComic();
      ignoreInputUntilRelease = true;
    }
    return;
  }

  if (
    x >= SIZE_SLIDER.x - 10 &&
    x <= SIZE_SLIDER.x + SIZE_SLIDER.w + 10 &&
    Math.abs(y - SIZE_SLIDER.y) <= 12
  ) {
    draggingSizeSlider = true;
    updateBrushSize(x);
    return;
  }

  for (const swatch of PALETTE) {
    if (dist(x, y, swatch.x, swatch.y) <= swatch.r) {
      selectedColor = swatch.hex;
      playExerciseEffect("paint");
      activeTool = "brush";
      gameState = "COLOR_SELECTED";
      feedbackType = "neutral";
      feedbackMessage = swatch.name + " selected! Now color inside the superhero lines.";
      return;
    }
  }

  for (const tool of TOOLS) {
    if (dist(x, y, tool.x, tool.y) <= tool.r) {
      activeTool = tool.type;
      if (tool.type === "eraser") {
        gameState = selectedColor ? "COLOR_SELECTED" : "NO_COLOR";
        feedbackType = "neutral";
        feedbackMessage = "Eraser active. Scrub over any paint outside the lines!";
      } else {
        feedbackType = "neutral";
        feedbackMessage = selectedColor
          ? "Brush active! Keep coloring inside the lines."
          : "Brush active! Select a color on the left first.";
      }
      return;
    }
  }

  if (
    x > CLEAR_BTN.x - CLEAR_BTN.w / 2 &&
    x < CLEAR_BTN.x + CLEAR_BTN.w / 2 &&
    y > CLEAR_BTN.y - CLEAR_BTN.h / 2 &&
    y < CLEAR_BTN.y + CLEAR_BTN.h / 2
  ) {
    resetExercise();
    return;
  }

  if (
    x > FINISH_BTN.x - FINISH_BTN.w / 2 &&
    x < FINISH_BTN.x + FINISH_BTN.w / 2 &&
    y > FINISH_BTN.y - FINISH_BTN.h / 2 &&
    y < FINISH_BTN.y + FINISH_BTN.h / 2
  ) {
    checkPage();
  }
}

function checkPage() {
  updateCoverage();
  const rules = DIFFICULTY_SETTINGS[exerciseDifficulty];
  passedExercise = coloredPercent >= rules.coverage && getColoringAccuracy() >= passAccuracy;
  const completed = passedExercise && pageIndex + 1 === rules.pages.length;
  if (completed) reportExerciseAttempt("finished");
  playExerciseEffect(completed ? "complete" : passedExercise ? "correct" : "retry");
  comicEarnedReward = completed && !completionNotified;
  if (comicEarnedReward) {
    completionNotified = true;
    const targetOrigin = window.location.protocol === "file:" ? "*" : window.location.origin;
    window.parent.postMessage("hero-academy-level-completed", targetOrigin);
  }
  if (exerciseStatus) {
    exerciseStatus.textContent = (completed ? "Good job! Comic complete." : passedExercise ? "Page complete." : "Keep coloring.") +
      " Colored " + coloredPercent + " percent. Accuracy " + getColoringAccuracy() + " percent.";
  }
  gameState = "END";
}

function continueComic() {
  if (!passedExercise) {
    gameState = selectedColor ? "COLOR_SELECTED" : "NO_COLOR";
    return;
  }
  const pages = DIFFICULTY_SETTINGS[exerciseDifficulty].pages;
  pageIndex = (pageIndex + 1) % pages.length;
  if (pageIndex === 0) reportExerciseAttempt("restarted");
  resetExercise();
  buildSuperheroArtwork();
  feedbackMessage = "Pick colors for " + pages[pageIndex] + ".";
  if (exerciseStatus) exerciseStatus.textContent = "Page " + (pageIndex + 1) + ": " + pages[pageIndex];
}

function endColorStroke(event) {
  if (colorPointer !== event.pointerId) return;
  colorPointer = null;
  draggingSizeSlider = false;
  previousBoardPoint = null;
  ignoreInputUntilRelease = false;
  updateCoverage();
}

function drawHowToPlayButton() {
  const hovering = mouseX >= 680 && mouseX <= 790 && mouseY >= 10 && mouseY <= 44;
  push();
  rectMode(CENTER);
  fill(hovering ? "#314e7d" : "#22375c");
  noStroke();
  rect(735, 27, 105, 30, 7);
  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(12);
  text("How to Play", 735, 27);
  pop();
}

function drawTutorialOverlay() {
  push();
  rectMode(CORNER);
  noStroke();
  fill(12, 20, 38, 190);
  rect(0, 0, width, height);
  rectMode(CENTER);
  fill("#172645");
  stroke("#647dad");
  strokeWeight(1);
  rect(width / 2, height / 2, 560, 320, 16);
  noStroke();
  fill("#f5f8ff");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(26);
  text("How to Play: Color in the Lines", width / 2, 135);
  fill("#d5e4ff");
  textStyle(NORMAL);
  textSize(16);
  text("1. Pick a color from the palette on the left.", width / 2, 185);
  text("2. Drag inside the picture's outlines to fill it with color.", width / 2, 220);
  text("3. Use the eraser or Clear / Reset to fix mistakes.", width / 2, 255);
  const rules = DIFFICULTY_SETTINGS[exerciseDifficulty];
  text("4. Color " + rules.coverage + "% of each picture with " + passAccuracy + "% accuracy.", width / 2, 285);
  fill("#ffd873");
  textStyle(BOLD);
  text("Finish all " + rules.pages.length + " pages to earn " + LEVEL_COMPLETION_REWARD + " coins.", width / 2, 314);
  fill("#91f0d1");
  rect(width / 2, height / 2 + 112, 180, 44, 9);
  fill("#173448");
  textSize(16);
  text("Got it!", width / 2, height / 2 + 112);
  pop();
}

function updateBrushSize(x) {
  const position = constrain((x - SIZE_SLIDER.x) / SIZE_SLIDER.w, 0, 1);
  brushSize = Math.round(SIZE_SLIDER.min + position * (SIZE_SLIDER.max - SIZE_SLIDER.min));
}

function resetExercise() {
  previousBoardPoint = null;
  draggingSizeSlider = false;
  paintLayer.clear();
  paintedInside = 0;
  paintedOutside = 0;
  comicEarnedReward = false;
  selectedColor = null;
  activeTool = "brush";
  gameState = "NO_COLOR";
  passedExercise = false;
  coloredPercent = 0;
  coverageDirty = false;
  feedbackType = "neutral";
  feedbackMessage = "Canvas cleared! Select a color on the left to start.";
}

function drawFeedbackBanner() {
  push();
  rectMode(CENTER);
  const cx = BOARD.x + BOARD.w / 2;
  const cy = 49;
  const positive = feedbackType === "positive";
  const negative = feedbackType === "negative";
  fill(positive ? "#24473f" : negative ? "#4b3346" : "#203356");
  noStroke();
  rect(cx, cy, BOARD.w, 24, 7);
  fill(positive ? "#b1f6d0" : negative ? "#ffbeca" : "#d5e4ff");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(12);
  text(feedbackMessage, cx, cy);
  pop();
}

function drawPaletteUI() {
  for (const swatch of PALETTE) {
    const isSelected = selectedColor === swatch.hex && activeTool === "brush";
    const isHovered = dist(mouseX, mouseY, swatch.x, swatch.y) <= swatch.r;
    push();
    stroke(isSelected ? "#f5f8ff" : isHovered ? "#90b1ef" : "#56719f");
    strokeWeight(isSelected ? 3 : 1);
    fill("#0d1830");
    circle(swatch.x, swatch.y, swatch.r * 2 + 7);
    noStroke();
    fill(swatch.hex);
    circle(swatch.x, swatch.y, swatch.r * 2 - 2);
    if (isSelected) {
      fill("#0d1830");
      circle(swatch.x, swatch.y, 18);
      stroke("#f5f8ff");
      strokeWeight(2);
      line(swatch.x - 4, swatch.y, swatch.x - 1, swatch.y + 3);
      line(swatch.x - 1, swatch.y + 3, swatch.x + 5, swatch.y - 4);
    }
    pop();
  }
}
function drawToolsUI() {
  for (const tool of TOOLS) {
    const isSelected = activeTool === tool.type;
    const isHovered = dist(mouseX, mouseY, tool.x, tool.y) <= tool.r;

    push();
    fill(isSelected ? "#a8efd8" : isHovered ? "#dbe6fd" : "#b7c9e8");
    stroke(isSelected ? "#e1fff4" : "#738db9");
    strokeWeight(isSelected ? 3 : isHovered ? 2 : 1.5);
    circle(tool.x, tool.y, tool.r * 2);

    noStroke();
    fill(isSelected ? "#a8efd8" : "#c3d2ed");
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(11);
    text(tool.label, tool.x, tool.y + 35);
    translate(tool.x, tool.y);
    if (tool.type === "brush") {
      rotate(-PI / 4);
      noStroke();
      fill(20);
      rectMode(CENTER);
      rect(0, 8, 6, 22, 2);
      fill(120);
      rect(0, -5, 7, 5);
      fill(selectedColor ? selectedColor : "#111111");
      stroke(20);
      strokeWeight(1);
      beginShape();
      vertex(-4, -7);
      vertex(4, -7);
      vertex(5, -15);
      vertex(0, -21);
      vertex(-5, -15);
      endShape(CLOSE);
    } else {
      rotate(-PI / 4);
      rectMode(CENTER);
      stroke(20);
      strokeWeight(2);
      fill(255);
      rect(0, 0, 16, 26, 3);
      fill(20);
      rect(0, 5, 16, 12);
    }
    pop();
  }

  const accuracy = getColoringAccuracy();

  push();
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  fill("#f5f8ff");
  textSize(16);
  text(accuracy + "% accuracy", 704, 263);
  textSize(11);
  fill("#c3d2ed");
  text(passAccuracy + "% required to pass", 704, 280);
  textStyle(NORMAL);
  const coverageGoal = DIFFICULTY_SETTINGS[exerciseDifficulty].coverage;
  fill(coloredPercent >= coverageGoal ? "#a8efd8" : "#ffe79e");
  text("Colored " + coloredPercent + "% / " + coverageGoal + "%", 704, 298);
  fill("#4e3d75");
  rectMode(CORNER);
  rect(654, 307, 100, 5, 2);
  fill("#91f0d1");
  if (coloredPercent > 0) rect(654, 307, 100 * Math.min(coloredPercent / coverageGoal, 1), 5, 2);
  rectMode(CENTER);
  textStyle(BOLD);
  fill("#f5f8ff");
  text("Thickness: " + brushSize + " px", 704, 325);
  const sizeKnobX = map(brushSize, SIZE_SLIDER.min, SIZE_SLIDER.max,
    SIZE_SLIDER.x, SIZE_SLIDER.x + SIZE_SLIDER.w);
  stroke("#3f5680");
  strokeWeight(6);
  line(SIZE_SLIDER.x, SIZE_SLIDER.y, SIZE_SLIDER.x + SIZE_SLIDER.w, SIZE_SLIDER.y);
  stroke("#91f0d1");
  line(SIZE_SLIDER.x, SIZE_SLIDER.y, sizeKnobX, SIZE_SLIDER.y);
  fill(255);
  stroke(draggingSizeSlider ? "#d1ffed" : "#91f0d1");
  strokeWeight(2);
  circle(sizeKnobX, SIZE_SLIDER.y, 16);

  rectMode(CENTER);
  const hoverClear =
    mouseX > CLEAR_BTN.x - CLEAR_BTN.w / 2 &&
    mouseX < CLEAR_BTN.x + CLEAR_BTN.w / 2 &&
    mouseY > CLEAR_BTN.y - CLEAR_BTN.h / 2 &&
    mouseY < CLEAR_BTN.y + CLEAR_BTN.h / 2;
  fill(hoverClear ? "#314e7d" : "#22375c");
  stroke("#5270a0");
  strokeWeight(1.5);
  rect(CLEAR_BTN.x, CLEAR_BTN.y, CLEAR_BTN.w, CLEAR_BTN.h, 8);
  noStroke();
  fill("#f5f8ff");
  textSize(13);
  textStyle(BOLD);
  text("Clear / Reset", CLEAR_BTN.x, CLEAR_BTN.y);

  const hoverFinish =
    mouseX > FINISH_BTN.x - FINISH_BTN.w / 2 &&
    mouseX < FINISH_BTN.x + FINISH_BTN.w / 2 &&
    mouseY > FINISH_BTN.y - FINISH_BTN.h / 2 &&
    mouseY < FINISH_BTN.y + FINISH_BTN.h / 2;
  fill(hoverFinish ? "#c7ffed" : "#91f0d1");
  stroke("#d6fff1");
  strokeWeight(1.5);
  rect(FINISH_BTN.x, FINISH_BTN.y, FINISH_BTN.w, FINISH_BTN.h, 8);
  noStroke();
  fill("#173448");
  textSize(14);
  text("Check page", FINISH_BTN.x, FINISH_BTN.y);
  pop();
}


function drawEndOverlay() {
  const rules = DIFFICULTY_SETTINGS[exerciseDifficulty];
  const finishedComic = passedExercise && pageIndex + 1 === rules.pages.length;
  const accuracy = getColoringAccuracy();
  push();
  noStroke();
  fill(15, 23, 42, 190);
  rectMode(CORNER);
  rect(0, 0, width, height);

  rectMode(CENTER);
  fill("#172645");
  stroke("#647dad");
  strokeWeight(1);
  rect(width / 2, height / 2, 480, 267, 16);
  noStroke();
  fill("#f5f8ff");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(27);
  text(finishedComic ? "Comic complete!" : passedExercise ? "Page complete!" : "Keep coloring!", 400, 180);

  fill(passedExercise ? "#91f0d1" : "#ffdf93");
  textSize(16);
  text("Colored " + coloredPercent + "%   /   " + rules.coverage + "% goal", 400, 227);
  text("Accuracy " + accuracy + "%   /   " + passAccuracy + "% goal", 400, 255);
  fill("#d5e4ff");
  textStyle(NORMAL);
  textSize(14);
  const message = finishedComic
    ? (comicEarnedReward ? "Good job! +" + LEVEL_COMPLETION_REWARD + " coins earned!" : "Good job! You finished every page.")
    : passedExercise ? "Your next comic page is ready."
      : coloredPercent < rules.coverage ? "Add more color inside the hero."
        : "Erase color outside the hero, then check again.";
  text(message, 400, 291);

  fill("#91f0d1");
  rect(400, 345, 216, 44, 10);
  fill("#173448");
  textStyle(BOLD);
  textSize(16);
  text(finishedComic ? "Start a new comic" : passedExercise ? "Next page" : "Back to my page", 400, 345);
  pop();
}

function updateCoverage() {
  if (!coverageDirty) return;
  paintLayer.loadPixels();
  const pixels = paintLayer.pixels;
  const lastInside = paintedInside;
  const lastOutside = paintedOutside;
  paintedInside = 0;
  paintedOutside = 0;
  for (const offset of heroPixelOffsets) {
    if (pixels[offset + 3] >= 128) paintedInside++;
  }
  for (const offset of backgroundPixelOffsets) {
    if (pixels[offset + 3] >= 128) paintedOutside++;
  }
  coloredPercent = Math.floor(100 * paintedInside / heroPixelOffsets.length);
  coverageDirty = false;

  if (activeTool === "eraser") {
    if (paintedOutside < lastOutside) {
      feedbackType = "positive";
      feedbackMessage = "Great cleanup! Your accuracy can go back up.";
    }
  } else if (paintedOutside > lastOutside) {
    feedbackType = "negative";
    feedbackMessage = "A little color went outside. Try the eraser or a smaller brush.";
  } else if (paintedInside > lastInside) {
    feedbackType = "positive";
    feedbackMessage = "Nice work! Keep coloring inside the hero.";
  }
}

function getColoringAccuracy() {
  const total = paintedInside + paintedOutside;
  return total ? Math.floor(100 * paintedInside / total) : 0;
}

function isInsideBoard(x, y) {
  return (
    x >= BOARD.x &&
    x < BOARD.x + BOARD.w &&
    y >= BOARD.y &&
    y < BOARD.y + BOARD.h
  );
}

function buildSuperheroArtwork() {
  const page = outlineLayer.drawingContext;
  const paper = paperLayer.drawingContext;
  const mask = maskLayer.drawingContext;
  const cx = BOARD.w / 2;
  const cy = 212;
  const character = DIFFICULTY_SETTINGS[exerciseDifficulty].pages[pageIndex];
  const hard = character === "Star Guardian";
  const easy = character === "Bolt";

  maskLayer.background(255, 0, 0);
  outlineLayer.clear();
  paperLayer.clear();
  drawComicPaper(paperLayer, cx, cy);

  // Paint, outlines and hit-testing share the same silhouette.
  page.save();
  mask.save();
  paper.save();
  paper.globalCompositeOperation = "destination-out";
  for (const context of [page, mask, paper]) {
    context.translate(cx, cy);
    context.lineJoin = "round";
    context.lineCap = "round";
  }
  page.strokeStyle = "#392853";
  page.lineWidth = 3.5;
  mask.fillStyle = "#00ff00";
  mask.strokeStyle = "#00ff00";
  mask.lineWidth = 2;

  const heroPieces = [
    easy ? "M-29-36 Q-83-45-91 27 Q-105 94-139 118 Q-74 121-52 142 Q-22 136 10 107 L38-21 Z" :
      "M-23-41 Q-89-47-104 30 Q-116 77-148 113 Q-88 111-63 147 Q-32 126 4 137 Q21 97 48-31 Z",
    "M-38 41 L-3 47 -10 119 -42 116 Z",
    "M6 47 L38 41 44 113 11 118 Z",
    "M-43 108 Q-27 116-10 110 L-8 149 Q-9 160-22 161 L-59 161 Q-72 154-59 144 L-46 136 Z",
    "M10 109 Q28 115 43 107 L49 136 Q65 138 70 151 Q72 161 59 161 L22 161 Q12 160 11 150 Z",
    "M-29-46 Q-59-52-76-11 Q-99 9-80 28 Q-66 42-47 21 L-52 4 -37-12 Z",
    "M22-44 Q41-51 62-31 Q70-46 75-75 L101-71 Q109-24 83-12 Q59-2 35-25 Z",
    "M73-74 Q65-81 69-92 L68-103 Q71-114 82-111 Q88-116 94-111 Q104-114 110-104 L111-89 Q108-76 100-70 Z",
    "M-36-49 Q0-67 36-47 Q49-31 38 6 L33 30 39 51 Q1 63-39 51 L-35 29 -42-7 Q-50-30-36-49 Z",
    "M-37 31 Q0 37 35 29 L38 46 Q0 52-38 46 Z",
    "M-81 6 Q-70-5-55 2 L-47 15 Q-51 37-69 35 Q-83 33-85 21 Z",
    "M-13-77 H13 L16-45 Q0-35-16-45 Z",
    "M-40-102 Q-58-106-54-87 Q-50-76-39-81 Z",
    "M40-102 Q58-106 54-87 Q50-76 39-81 Z",
    "M-44-120 Q-6-144 43-122 L44-92 Q40-62 14-58 Q1-54-14-58 Q-41-64-44-92 Z",
    easy ? "M-44-101 Q-59-124-42-141 Q-26-158-4-150 Q15-140 34-157 Q43-161 39-145 Q57-147 48-117 L38-106 Q30-127 10-122 Q-18-110-44-101 Z" :
      hard ? "M-49-89 Q-63-126-37-148 L-18-157 0-149 20-157 39-145 Q62-124 48-89 L37-98 28-118 0-111 -28-118 -37-98 Z" :
        "M-48-100 Q-57-128-38-145 Q-23-144-13-159 Q3-146 19-151 Q38-158 54-143 Q44-143 46-124 L46-101 28-119 Q1-109-25-124 Z",
    "M-43-107 Q-26-115 0-103 Q23-115 43-107 L39-88 Q25-74 3-91 Q0-93-4-90 Q-24-74-40-88 Z"
  ];
  const badge = character === "Hero Badge";
  const jet = character === "Rescue Jet";
  const illustration = COMIC_OBJECTS[character];
  const pieces = illustration ? illustration.pieces : badge ? [
    "M-124-113 Q0-157 124-113 L113 15 Q99 102 0 148 Q-99 102-113 15 Z"
  ] : jet ? [
    "M0-166 Q30-145 43-98 L50-36 143 74 138 132 52 94 39 141 -39 141 -52 94 -138 132 -143 74 -50-36 -43-98 Q-30-145 0-166 Z"
  ] : heroPieces;
  for (const piece of pieces) {
    const path = new Path2D(piece);
    page.globalCompositeOperation = "destination-out";
    page.fill(path);
    page.globalCompositeOperation = "source-over";
    page.stroke(path);
    paper.fill(path);
    mask.fill(path);
    mask.stroke(path);
  }

  page.lineWidth = 2.6;
  const detail = [
    "M-32-96 Q-24-104-12-95 M12-95 Q24-105 33-96",
    "M-13-74 Q0-63 13-74",
    "M-28-36 Q-20-20-24 2 M28-36 Q20-20 24 2",
    "M-44 123 L-13 127 M13 127 L45 123 M-59 149 L-35 149 M35 149 L61 149",
    "M76-88 Q90-84 107-88 M82-110 L83-101 M95-109 L96-100",
    "M-14 34 H14 V46 H-14 Z",
    easy ? "M4-29 L-15-5 H-4 L-11 15 16-13 H3 L10-29 Z" :
      "M0-32 L23-22 19 1 0 17 -19 1 -23-22 Z",
    easy ? "" : "M0-24 L4-15 14-14 7-7 9 3 0-2 -9 3 -7-7 -14-14 -4-15 Z"
  ];
  if (!easy) detail.push("M-86 22 Q-92 75-115 103 M-61 35 Q-58 83-76 118");
  if (hard) detail.push(
    "M-43-124 L-28-133 -19-126 0-130 19-126 28-133 43-124",
    "M-34-36 L-28-23 -35-13 M34-36 L28-23 35-13",
    "M-27 57 L-16 57 -19 77 -32 77 Z M16 57 L27 57 32 77 19 77 Z",
    "M-76 52 Q-62 82-65 108 M-96 39 Q-103 81-128 112"
  );
  const pictureDetails = illustration ? illustration.details : badge ? [
    "M0-97 L25-43 86-36 42 7 53 70 0 40 -53 70 -42 7 -86-36 -25-43 Z"
  ] : jet ? [
    "M0-139 Q33-104 21-65 L-21-65 Q-33-104 0-139 Z",
    "M-48-34 L-42 68 -39 141 M48-34 L42 68 39 141 M-50 52 L-125 97 M50 52 L125 97",
    "M-31 20 H31 M-28 32 H28 M-24 76 H24 L30 115 H-30 Z M-8 78 V114 M8 78 V114"
  ] : detail;
  for (const path of pictureDetails) {
    if (path) page.stroke(new Path2D(path));
  }
  page.restore();
  mask.restore();
  paper.restore();

  maskLayer.loadPixels();
  heroPixelOffsets = [];
  backgroundPixelOffsets = [];
  for (let y = 1; y < BOARD.h; y += 2) {
    for (let x = 1; x < BOARD.w; x += 2) {
      const offset = 4 * (y * BOARD.w + x);
      const inside = maskLayer.pixels[offset + 1] > 200 && maskLayer.pixels[offset] < 50;
      (inside ? heroPixelOffsets : backgroundPixelOffsets).push(offset);
    }
  }
}

function drawComicPaper(pg, cx, cy) {
  pg.push();
  pg.noStroke();
  pg.fill("#f9f3ff");
  pg.rect(0, 0, BOARD.w, BOARD.h);
  pg.translate(cx, cy - 15);
  pg.fill("#ede1fb");
  pg.beginShape();
  for (let i = 0; i < 32; i++) {
    const angle = i * TWO_PI / 32;
    const radius = i % 2 ? 162 : 192;
    pg.vertex(cos(angle) * radius, sin(angle) * radius);
  }
  pg.endShape(CLOSE);
  pg.fill("#fcf8ec");
  pg.circle(0, 0, 287);
  for (let y = -181; y <= 181; y += 13) {
    for (let x = -220; x <= 220; x += 13) {
      if (Math.abs(x) < 158) continue;
      pg.fill(x < 0 ? "#dbc8ef" : "#f1d9ad");
      pg.circle(x + (y % 2 ? 5 : 0), y, 2.8);
    }
  }
  for (const [x, y, size] of [[-170, -117, 18], [164, -96, 27], [-161, 105, 12], [175, 101, 18]]) {
    pg.fill("#edc66f");
    pg.quad(x - size, y, x, y - 4, x + size, y, x, y + 4);
    pg.quad(x, y - size, x + 4, y, x, y + size, x - 4, y);
  }
  pg.pop();
}
