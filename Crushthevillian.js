let w = 600;
let h = 400;
let gameOver = false;
let exerciseDifficulty = "Normal";
let targetRadius = 60;
let targetIndex = 0;
let targets = [];
let completionNotified = false;
let tutorialOpen = true;
let patrolSettings;
const DIFFICULTY_SETTINGS = {
  Easy: {
    targetRadius: 86,
    travel: 19, speed: 0.0014, gripTolerance: 27,
    targets: [{ x: 300, y: 200 }, { x: 171, y: 206 }, { x: 429, y: 206 }]
  },
  Normal: {
    targetRadius: 60,
    travel: 25, speed: 0.0021, gripTolerance: 22,
    targets: [{ x: 220, y: 200 }, { x: 380, y: 200 }, { x: 150, y: 166 },
      { x: 451, y: 248 }, { x: 298, y: 155 }]
  },
  Hard: {
    targetRadius: 40,
    travel: 31, speed: 0.0026, gripTolerance: 18,
    targets: [{ x: 300, y: 150 }, { x: 190, y: 250 }, { x: 410, y: 250 },
      { x: 497, y: 150 }, { x: 105, y: 167 }, { x: 314, y: 274 }, { x: 240, y: 194 }]
  }
};
let selectedHand = null;

let r = 34;
let x1 = r;
let y1 = h / 2;

let x2 = w - r;
let y2 = h / 2;

const handPointers = new Map();
const exerciseStatus = document.getElementById("exercise-status");
let patrolEarnedReward = false;
const CAPTURE_SCENE_MS = 820;
let captureStartedAt = null;

let characterX = w / 2;
let characterY = h / 2;
const dockedHands = new Set();
let targetIntroducedAt = 0;
let patrolTouchButton;
const reducedPatrolMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setup() {
  exerciseDifficulty = window.exerciseDifficulty || "Normal";
  patrolSettings = DIFFICULTY_SETTINGS[exerciseDifficulty];
  targetRadius = patrolSettings.targetRadius;
  targets = patrolSettings.targets;
  setTarget(0);
  const canvas = createCanvas(w, h);
  const stage = document.getElementById("exercise-stage");
  if (stage) canvas.parent(stage);
  canvas.elt.tabIndex = 0;
  canvas.elt.setAttribute("aria-label", "Rooftop patrol. Bring both hands to the moving dots to pop the drone. On a keyboard select a hand with 1 or 2 and move it with the arrows.");
  canvas.elt.style.touchAction = "none";
  canvas.elt.addEventListener("keydown", handleArenaKey);
  canvas.elt.addEventListener("pointerdown", startArenaPointer);
  canvas.elt.addEventListener("pointermove", moveArenaPointer);
  canvas.elt.addEventListener("pointerup", endArenaPointer);
  canvas.elt.addEventListener("pointercancel", endArenaPointer);
  canvas.elt.addEventListener("lostpointercapture", endArenaPointer);
  textFont("system-ui");
  const controls = createExerciseTouchControls();
  patrolTouchButton = addExerciseButton(controls, "Start patrol", () => {
    if (gameOver) resetExercise();
    else tutorialOpen = !tutorialOpen;
  });
}

function getArenaPoint(event) {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * w / bounds.width,
    y: (event.clientY - bounds.top) * h / bounds.height
  };
}

function startArenaPointer(event) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.currentTarget.focus({ preventScroll: true });
  if (captureStartedAt !== null) return;
  const { x, y } = getArenaPoint(event);
  if (handPointers.size === 0 && pressArenaControl(x, y)) return;
  if (tutorialOpen || gameOver) return;

  const pointToLeft = dist(x, y, x1, y1);
  const pointToRight = dist(x, y, x2, y2);
  const selectedDistance = selectedHand === "L" ? pointToLeft : pointToRight;
  if (handPointers.size === 0 && selectedHand && selectedDistance > r &&
      dist(x, y, characterX, characterY) <= targetRadius) {
    moveHand(selectedHand, x, y);
    selectedHand = null;
    return;
  }

  const leftFree = pointToLeft <= r + 5 && !dockedHands.has("L") && !isHandHeld("L");
  const rightFree = pointToRight <= r + 5 && !dockedHands.has("R") && !isHandHeld("R");
  const hand = rightFree && (!leftFree || pointToRight < pointToLeft || selectedHand === "R")
    ? "R" : leftFree ? "L" : null;
  if (hand) {
    selectedHand = hand;
    handPointers.set(event.pointerId, { hand, x, y, moved: false });
    event.currentTarget.setPointerCapture(event.pointerId);
  } else if (handPointers.size === 0 && selectedHand && x > 12 && x < w - 12 && y > 93 && y < 342) {
    moveHand(selectedHand, x, y);
    selectedHand = null;
  }
}

function pressArenaControl(x, y) {
  if (tutorialOpen) {
    if (Math.abs(x - w / 2) < 90 && Math.abs(y - (h / 2 + 103)) < 22) tutorialOpen = false;
    return true;
  }
  if (x >= w - 130 && x <= w - 10 && y >= 5 && y <= 38) {
    tutorialOpen = true;
    return true;
  }
  if (gameOver) {
    if (Math.abs(x - w / 2) < 90 && Math.abs(y - (h / 2 + 75)) < 22) resetExercise();
    return true;
  }
  return false;
}

function moveArenaPointer(event) {
  const pointer = handPointers.get(event.pointerId);
  if (!pointer) return;
  const { x, y } = getArenaPoint(event);
  if (!pointer.moved && dist(pointer.x, pointer.y, x, y) < 3) return;
  pointer.moved = true;
  moveHand(pointer.hand, x, y);
}

function endArenaPointer(event) {
  if (event.type === "pointerup") moveArenaPointer(event);
  handPointers.delete(event.pointerId);
}

function isHandHeld(hand) {
  for (const pointer of handPointers.values()) {
    if (pointer.hand === hand) return true;
  }
  return false;
}

function moveHand(hand, x, y) {
  if (dockedHands.has(hand)) return;
  placeHand(hand, x, y);
  updateGrips();
}

function updateGrips() {
  for (const hand of ["L", "R"]) {
    const goal = getHandGoal(hand);
    const [x, y] = hand === "L" ? [x1, y1] : [x2, y2];
    // A docked glove follows the drone so one finger or a mouse can place the second.
    if (dockedHands.has(hand) || dist(x, y, goal.x, goal.y) <= patrolSettings.gripTolerance) {
      dockedHands.add(hand);
      placeHand(hand, goal.x, goal.y);
      if (selectedHand === hand) selectedHand = null;
    }
  }
  if (dockedHands.size === 2) captureVillain();
}

function placeHand(hand, x, y) {
  const clampedX = constrain(x, r, w - r);
  const clampedY = constrain(y, r, h - r);
  if (hand === "L") {
    x1 = clampedX;
    y1 = clampedY;
  } else {
    x2 = clampedX;
    y2 = clampedY;
  }
}

function handleArenaKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || handPointers.size > 0 || captureStartedAt !== null) return;
  if (event.key === "Enter" && (tutorialOpen || gameOver)) {
    event.preventDefault();
    if (event.repeat) return;
    if (tutorialOpen) tutorialOpen = false;
    else resetExercise();
    return;
  }
  if (tutorialOpen || gameOver) return;
  if (event.key === "1" || event.key === "2") {
    selectedHand = event.key === "1" ? "L" : "R";
    return;
  }

  const directions = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]
  };
  const direction = directions[event.key];
  if (!direction || !selectedHand) return;
  event.preventDefault();
  const step = event.shiftKey ? 1 : 8;
  const [x, y] = selectedHand === "L" ? [x1, y1] : [x2, y2];
  moveHand(selectedHand, x + step * direction[0], y + step * direction[1]);
}

function captureVillain() {
  captureStartedAt = millis();
  handPointers.clear();
  playExerciseEffect("capture");
  exerciseStatus.textContent = "Pop! Villain defeated.";
}

function advancePatrol() {
  targetIndex++;
  if (targetIndex < targets.length) {
    setTarget(targetIndex);
    return;
  }
  gameOver = true;
  reportExerciseAttempt("finished");
  playExerciseEffect("patrolVictory");
  if (!completionNotified) {
    completionNotified = true;
    patrolEarnedReward = true;
    const targetOrigin = window.location.protocol === "file:" ? "*" : window.location.origin;
    window.parent.postMessage("hero-academy-level-completed", targetOrigin);
  }
  exerciseStatus.textContent = "Good job! Patrol complete. You caught every drone.";
}


function draw() {
  const control = gameOver ? "Play again" : tutorialOpen ? "Start patrol" : "How to play";
  if (patrolTouchButton.textContent !== control) patrolTouchButton.textContent = control;
  if (captureStartedAt !== null && millis() - captureStartedAt >= CAPTURE_SCENE_MS) {
    captureStartedAt = null;
    advancePatrol();
  }
  if (!tutorialOpen && !gameOver && captureStartedAt === null && !reducedPatrolMotion.matches) {
    const phase = (millis() - targetIntroducedAt) * patrolSettings.speed;
    const home = targets[targetIndex];
    characterX = home.x + patrolSettings.travel * sin(phase);
    characterY = home.y + patrolSettings.travel * 0.48 * sin(phase * 1.4);
  }
  if (!tutorialOpen && !gameOver && captureStartedAt === null) updateGrips();

  background("#21193f");
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  drawRooftopArena();
  noStroke();
  fill("#f5f8ff");
  textStyle(BOLD);
  textSize(22);
  text("Crush the Villain", w / 2, 24);
  drawHowToPlayButton();
  drawPatrolProgress();

  if (gameOver) {
    drawResultOverlay();
  } else if (captureStartedAt !== null) {
    drawVillainPop();
  } else {
    if (!dockedHands.has("L")) drawHandGuide(x1, y1, "L", "#c0dcff");
    if (!dockedHands.has("R")) drawHandGuide(x2, y2, "R", "#bbfce1");
    drawCaptureTarget();
    drawLevelVillain(characterX, characterY);
    drawGripSockets();
    drawPinchMarker(x1, y1, "#c0dcff", "#4672d1", "L", isHandHeld("L"));
    drawPinchMarker(x2, y2, "#bbfce1", "#3c937d", "R", isHandHeld("R"));
  }
  if (tutorialOpen) drawTutorialOverlay();
}

function drawPatrolProgress() {
  noStroke();
  textStyle(BOLD);
  textSize(14);
  fill("#ffd6a8");
  const caught = Math.min(targetIndex + (captureStartedAt !== null ? 1 : 0), targets.length);
  text("Caught " + caught + " / " + targets.length, w / 2, 54);
  for (let i = 0; i < targets.length; i++) {
    const x = w / 2 + (i - (targets.length - 1) / 2) * 22;
    fill(i < caught ? "#adffe0" : i === caught ? "#ffdf9b" : "#5c4d7c");
    circle(x, 77, 12);
  }
}

function drawRooftopArena() {
  push();
  drawingContext.beginPath();
  drawingContext.roundRect(12, 93, w - 24, 249, 16);
  drawingContext.clip();
  rectMode(CORNER);
  noStroke();
  const top = color("#383169");
  const bottom = color("#d8819e");
  for (let i = 0; i < 24; i++) {
    fill(lerpColor(top, bottom, i / 23));
    rect(12, 93 + i * 10.5, w - 24, 11);
  }
  fill("#ffd2a7");
  circle(473, 187, 104);
  fill(255, 220, 204, 100);
  for (const [x, y, size] of [[78, 138, 68], [220, 152, 47], [539, 165, 68]]) {
    rect(x, y, size, 8, 4);
    rect(x + 15, y + 10, size / 2, 4, 2);
  }
  for (let i = 0; i < 13; i++) {
    const x = 10 + i * 47;
    const roof = 260 - (i * 19 % 59);
    fill(i % 2 ? "#493769" : "#554175");
    rect(x, roof, 41, 100);
    fill("#e8a9a3");
    for (let y = roof + 10; y < 277; y += 13) {
      rect(x + 9, y, 5, 4, 1);
      rect(x + 24, y, 5, 4, 1);
    }
  }
  fill("#30274f");
  rect(12, 277, w - 24, 65);
  stroke("#59497b");
  strokeWeight(1);
  for (let x = -65; x < w + 80; x += 60) line(w / 2 + (x - w / 2) * 0.62, 277, x, 342);
  for (const y of [283, 294, 309, 330]) line(12, y, w - 12, y);
  stroke("#e5a8b3");
  line(12, 277, w - 12, 277);
  noFill();
  stroke("#a78aca");
  strokeWeight(2);
  rect(12, 93, w - 24, 249, 16);
  pop();
}

function drawCaptureTarget() {
  push();
  translate(characterX, characterY);
  const targetColor = dockedHands.size ? "#adffe0" : "#ffdf9b";
  const diameter = targetRadius * 2;
  noStroke();
  fill(39, 22, 63, 125);
  circle(0, 0, diameter);
  noFill();
  stroke(targetColor);
  strokeWeight(1.5);
  circle(0, 0, diameter);
  stroke(255, 226, 181, 110);
  circle(0, 0, diameter - 10);
  stroke(targetColor);
  strokeWeight(4);
  const spin = reducedPatrolMotion.matches ? 0 : frameCount * 0.021;
  for (let i = 0; i < 4; i++) {
    const angle = spin + i * HALF_PI;
    arc(0, 0, diameter, diameter, angle, angle + 0.37);
  }
  pop();
}

function getHandGoal(hand) {
  const reach = Math.min(36, targetRadius * 0.61);
  const tilt = exerciseDifficulty === "Easy" ? 0 : (targetIndex % 2 === 0 ? -1 : 1);
  const angle = tilt * (exerciseDifficulty === "Hard" ? 0.8 : 0.44);
  const side = hand === "L" ? -1 : 1;
  return { x: characterX + side * reach * cos(angle), y: characterY + 12 + side * reach * sin(angle) };
}

function drawGripSockets() {
  push();
  for (const [hand, highlight] of [["L", "#c0dcff"], ["R", "#bbfce1"]]) {
    const goal = getHandGoal(hand);
    stroke(highlight);
    strokeWeight(2);
    fill("#312748");
    circle(goal.x, goal.y, 14);
    noStroke();
    fill(highlight);
    circle(goal.x, goal.y, 5);
  }
  pop();
}

function drawHandGuide(x, y, hand, highlight) {
  const goal = getHandGoal(hand);
  if (dist(x, y, goal.x, goal.y) <= r) return;
  const engaged = isHandHeld(hand) || selectedHand === hand;
  const guide = color(highlight);
  guide.setAlpha(engaged ? 235 : 150);
  push();
  drawingContext.setLineDash([1, 8]);
  noFill();
  stroke(guide);
  strokeWeight(engaged ? 3.5 : 2.5);
  strokeCap(ROUND);
  line(x, y, goal.x, goal.y);
  drawingContext.setLineDash([]);
  pop();
}

function drawPinchMarker(x, y, highlight, base, label, dragging) {
  push();
  noStroke();
  fill("#221937");
  circle(x, y + 3, r * 2 - 2);
  stroke(highlight);
  strokeWeight(dragging || selectedHand === label ? 3.5 : 2);
  fill(base);
  circle(x, y, r * 2 - 3);
  noStroke();
  fill(highlight);
  rect(x, y, 23, 25, 8);
  rect(x + (label === "L" ? 8 : -8), y - 4, 7, 10, 3);
  fill("#24304f");
  textStyle(BOLD);
  textSize(12);
  text(label, x, y);
  pop();
}
function drawHowToPlayButton() {
  const hovering = mouseX >= w - 130 && mouseX <= w - 10 && mouseY >= 5 && mouseY <= 38;
  rectMode(CENTER);
  noStroke();
  fill(hovering ? "#314e7d" : "#22375c");
  rect(w - 70, 22, 112, 28, 6);
  fill(255);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(11);
  text("How to Play", w - 70, 22);
}

function drawTutorialOverlay() {
  rectMode(CORNER);
  noStroke();
  fill(12, 20, 38, 190);
  rect(0, 0, w, h);
  rectMode(CENTER);
  fill("#172645");
  stroke("#647dad");
  strokeWeight(1);
  rect(w / 2, h / 2, 500, 270, 16);
  noStroke();
  fill("#f5f8ff");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(23);
  text("How to Play: Crush the Villain", w / 2, 105);
  fill("#d5e4ff");
  textStyle(NORMAL);
  textSize(14);
  text("Drag a hand to its matching dot on the drone.", w / 2, 145);
  text("The first hand holds on while you move the second.", w / 2, 173);
  text("Use one finger, two fingers, or a mouse.", w / 2, 202);
  text("Keyboard: 1 or 2 selects a hand. Arrows move it.", w / 2, 229);
  fill("#ffd873");
  textStyle(BOLD);
  text("Match both dots to pop the drone!", w / 2, 271);
  fill("#ffc78c");
  rect(w / 2, h / 2 + 103, 180, 44, 8);
  fill("#2f2640");
  textSize(16);
  text("Got it!", w / 2, h / 2 + 103);
}

function drawVillainPop() {
  const elapsed = millis() - captureStartedAt;
  const compress = reducedPatrolMotion.matches ? 1 : constrain(elapsed / 95, 0, 1);
  if (compress < 1) {
    push();
    translate(characterX, characterY);
    scale(1 + compress * 0.2, 1 - compress * 0.65);
    drawLevelVillain(0, 0);
    pop();
    return;
  }

  const burst = reducedPatrolMotion.matches ? 0.5 : constrain((elapsed - 95) / 380, 0, 1);
  push();
  translate(characterX, characterY);
  noFill();
  stroke(255, 235, 166, 230 - burst * 140);
  strokeWeight(4);
  circle(0, 0, 36 + 95 * burst);
  const colors = ["#ffda8d", "#a9eed5", "#b9a4f4"];
  for (let i = 0; i < 12; i++) {
    const angle = i * TWO_PI / 12;
    const radius = 22 + burst * (37 + (i % 3) * 9);
    const x = radius * cos(angle);
    const y = radius * sin(angle);
    noStroke();
    fill(colors[i % colors.length]);
    rect(x, y, 6 + (1 - burst) * 6, 5, 2);
  }
  pop();
  noStroke();
  fill("#ffda8d");
  textStyle(BOLD);
  textSize(28);
  text("POP! Villain defeated!", w / 2, 353);
}

function drawLevelVillain(x, y) {
  const palettes = {
    Easy: ["#e38166", "#ffc17b", "#ffdba0"],
    Normal: ["#7d59c4", "#ad8eea", "#baffdf"],
    Hard: ["#38548d", "#6787bc", "#ffe79d"]
  };
  const [shell, light, glow] = palettes[exerciseDifficulty];
  push();
  translate(x, y);
  scale(Math.min(1.05, targetRadius / 50));
  noStroke();
  fill(20, 15, 40, 100);
  ellipse(0, 39, 53, 8);
  stroke("#2a1c43");
  strokeWeight(2.6);
  strokeJoin(ROUND);
  fill(shell);
  quad(-21, 13, 21, 13, 16, 27, -16, 27);
  fill(light);
  triangle(-28, 5, -41, 16, -29, 25);
  triangle(28, 5, 41, 16, 29, 25);
  triangle(-30, -16, -33, -37, -12, -26);
  triangle(30, -16, 33, -37, 12, -26);
  fill(shell);
  rect(0, -7, 67, 47, 14);
  noStroke();
  fill(light);
  rect(0, -26, 46, 5, 2);
  fill("#24213c");
  rect(0, -9, 55, 27, 9);
  fill(glow);
  quad(-22, -17, -7, -12, -10, -4, -20, -6);
  quad(22, -17, 7, -12, 10, -4, 20, -6);
  arc(0, -4, 15, 11, 0, PI, CHORD);
  fill("#fce8bf");
  rect(0, 15, 20, 4, 2);
  fill(glow);
  triangle(-8, 28, 8, 28, 0, 38);
  pop();
}


function drawResultOverlay() {
  rectMode(CORNER);
  noStroke();
  fill(15, 23, 42, 200);
  rect(0, 0, w, h);
  rectMode(CENTER);
  fill("#172645");
  stroke("#647dad");
  rect(w / 2, h / 2, 390, 220, 16);
  noStroke();
  fill("#a9eed5");
  textStyle(BOLD);
  textSize(28);
  text("Patrol complete!", w / 2, h / 2 - 48);
  fill("#e2ecff");
  textStyle(NORMAL);
  textSize(17);
  text("Good job! You caught every drone.", w / 2, h / 2 - 13);
  if (patrolEarnedReward) {
    fill("#ffd873");
    text("+25 coins earned!", w / 2, h / 2 + 20);
  }
  fill("#ffc78c");
  rect(w / 2, h / 2 + 75, 180, 44, 8);
  fill("#2f2640");
  textStyle(BOLD);
  text("Play again", w / 2, h / 2 + 75);
}

function resetExercise() {
  gameOver = false;
  reportExerciseAttempt("restarted");
  targetIndex = 0;
  setTarget(0);
  handPointers.clear();
  patrolEarnedReward = false;
}

function setTarget(index) {
  selectedHand = null;
  dockedHands.clear();
  targetIntroducedAt = millis();
  characterX = targets[index].x;
  characterY = targets[index].y;
  x1 = r;
  y1 = h / 2;
  x2 = w - r;
  y2 = h / 2;
}
