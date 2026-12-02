const TRACE_LEVELS = {
  Easy: { radius: 29, routes: [
    { name: "Straight signal", points: [[126, 253], [674, 253]] },
    { name: "Circle signal", points: Array.from({ length: 49 }, (_, i) => {
      const angle = -Math.PI / 2 + i * Math.PI / 24;
      return [400 + 113 * Math.cos(angle), 258 + 113 * Math.sin(angle)];
    }) }
  ] },
  Normal: { radius: 21, routes: [
    { name: "Rooftop turns", points: [[125, 320], [250, 320], [250, 170], [475, 170], [475, 320], [675, 320]] },
    { name: "Radio wave", points: Array.from({ length: 41 }, (_, i) =>
      [125 + i * 13.75, 255 - 100 * Math.sin(i * Math.PI / 20)]) },
    { name: "Lightning signal", points: [[350, 130], [541, 130], [428, 228], [550, 228], [290, 381], [369, 266], [246, 266], [350, 130]] }
  ] },
  Hard: { radius: 14, routes: [
    { name: "Double radio wave", points: Array.from({ length: 81 }, (_, i) =>
      [125 + i * 6.875, 255 - 95 * Math.sin(i * Math.PI / 20)]) },
    { name: "Signal switchbacks", points: [[119, 353], [119, 150], [269, 150], [269, 354], [402, 354], [402, 150], [535, 150], [535, 354], [680, 354], [680, 150]] },
    { name: "Inside the signal", points: Array.from({ length: 105 }, (_, i) => {
      const angle = i * Math.PI / 32;
      const radius = 128 - i * 0.9;
      return [400 + radius * Math.cos(angle), 250 + radius * Math.sin(angle)];
    }) }
  ] }
};
const traceStatus = document.getElementById("exercise-status");
let traceLevel;
let routeIndex = 0;
let trail = [];
let checkpoint = 0;
let tracePointer = null;
let previousPoint = null;
let traceCursor = null;
let routeComplete = false;
let rewarded = false;
let traceHint = "";
let traceTouchButton;
let traceTouchStatus;

function setup() {
  traceLevel = TRACE_LEVELS[window.exerciseDifficulty] || TRACE_LEVELS.Normal;
  const canvas = createCanvas(800, 500);
  canvas.parent("exercise-stage");
  canvas.elt.tabIndex = 0;
  canvas.elt.style.touchAction = "none";
  canvas.elt.setAttribute("aria-label", "Trace the Signal. Drag from the highlighted dot or move with the arrow keys. Press Enter after completing a route.");
  canvas.elt.addEventListener("pointerdown", startTrace);
  canvas.elt.addEventListener("pointermove", moveTracePointer);
  canvas.elt.addEventListener("pointerup", (event) => {
    moveTracePointer(event);
    stopTrace(event);
  });
  canvas.elt.addEventListener("pointercancel", stopTrace);
  canvas.elt.addEventListener("lostpointercapture", stopTrace);
  canvas.elt.addEventListener("keydown", handleTraceKeys);
  textFont("system-ui");
  textAlign(CENTER, CENTER);
  rectMode(CENTER);
  const controls = createExerciseTouchControls();
  traceTouchStatus = document.createElement("p");
  controls.append(traceTouchStatus);
  traceTouchButton = addExerciseButton(controls, "Next route", nextTraceRoute);
  loadTraceRoute();
}

function loadTraceRoute() {
  const points = traceLevel.routes[routeIndex].points;
  trail = [points[0]];
  // Divide the artwork into short, ordered checkpoints for all input methods.
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 7);
    for (let step = 1; step <= steps; step++) {
      trail.push([lerp(ax, bx, step / steps), lerp(ay, by, step / steps)]);
    }
  }
  checkpoint = 0;
  routeComplete = false;
  traceTouchButton.hidden = true;
  traceCursor = null;
  setTraceHint("Start at the bright dot. Drag along the path or use the arrow keys.");
}

function setTraceHint(message) {
  traceHint = message;
  traceStatus.textContent = message;
  traceTouchStatus.textContent = message;
}

function tracePoint(event) {
  const box = event.currentTarget.getBoundingClientRect();
  return [(event.clientX - box.left) * width / box.width, (event.clientY - box.top) * height / box.height];
}

function startTrace(event) {
  if (event.button !== 0 || tracePointer !== null) return;
  const point = tracePoint(event);
  event.currentTarget.focus({ preventScroll: true });
  if (routeComplete) {
    if (point[0] >= 300 && point[0] <= 500 && point[1] >= 420 && point[1] <= 474) nextTraceRoute();
    return;
  }
  const [x, y] = trail[checkpoint];
  if (Math.hypot(point[0] - x, point[1] - y) > traceLevel.radius) return;
  traceCursor = null;
  tracePointer = event.pointerId;
  previousPoint = point;
  event.currentTarget.setPointerCapture(event.pointerId);
}

function stopTrace(event) {
  if (tracePointer !== event.pointerId) return;
  tracePointer = null;
  previousPoint = null;
}

function moveTracePointer(event) {
  if (tracePointer !== event.pointerId || !previousPoint || routeComplete) return;
  const point = tracePoint(event);
  const [x, y] = previousPoint;
  const steps = Math.max(1, Math.ceil(Math.hypot(point[0] - x, point[1] - y) / 4));
  // Sample between pointer events so a fast swipe still follows the route.
  for (let i = 1; i <= steps && !routeComplete; i++) {
    if (!advanceTrace(lerp(x, point[0], i / steps), lerp(y, point[1], i / steps))) {
      stopTrace(event);
      setTraceHint("Lift and start again at the bright dot.");
      return;
    }
  }
  previousPoint = point;
}

function advanceTrace(x, y) {
  const [lastX, lastY] = trail[checkpoint];
  const [nextX, nextY] = trail[checkpoint + 1];
  const dx = nextX - lastX;
  const dy = nextY - lastY;
  const length = Math.hypot(dx, dy);
  const forward = ((x - lastX) * dx + (y - lastY) * dy) / length;
  if (forward >= length - 2 && Math.hypot(x - nextX, y - nextY) <= traceLevel.radius) {
    checkpoint++;
    if (checkpoint === trail.length - 1) finishTraceRoute();
    return true;
  }
  return Math.min(Math.hypot(x - lastX, y - lastY), Math.hypot(x - nextX, y - nextY)) <= traceLevel.radius;
}

function handleTraceKeys(event) {
  if (event.ctrlKey || event.altKey || event.metaKey || tracePointer !== null) return;
  if (routeComplete && event.key === "Enter" && !event.repeat) {
    event.preventDefault();
    nextTraceRoute();
    return;
  }
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (routeComplete || !Object.hasOwn(directions, event.key)) return;
  event.preventDefault();
  const [x, y] = traceCursor || trail[checkpoint];
  const [dx, dy] = directions[event.key];
  const point = [x + dx * 4, y + dy * 4];
  if (advanceTrace(...point)) traceCursor = point;
  else {
    traceCursor = null;
    setTraceHint("Try again from the bright dot.");
  }
}

function finishTraceRoute() {
  routeComplete = true;
  const finished = routeIndex === traceLevel.routes.length - 1;
  traceTouchButton.textContent = finished ? "Play again" : "Next route";
  traceTouchButton.hidden = false;
  playExerciseEffect(finished ? "complete" : "correct");
  setTraceHint(finished ? "Good job! Signal sent!" : "Great tracing! Signal connected.");
  if (finished && !rewarded) {
    rewarded = true;
    const targetOrigin = window.location.protocol === "file:" ? "*" : window.location.origin;
    window.parent.postMessage("hero-academy-level-completed", targetOrigin);
  }
  if (finished) reportExerciseAttempt("finished");
}

function nextTraceRoute() {
  routeIndex = (routeIndex + 1) % traceLevel.routes.length;
  if (routeIndex === 0) reportExerciseAttempt("restarted");
  tracePointer = null;
  previousPoint = null;
  loadTraceRoute();
}

function draw() {
  background("#13243e");
  noStroke();
  fill("#1d3654");
  for (let x = 56; x < 800; x += 34) {
    for (let y = 132; y < 405; y += 31) circle(x, y, 3);
  }
  fill("#f4f8ff");
  textStyle(BOLD);
  textSize(29);
  text(traceLevel.routes[routeIndex].name, 400, 44);
  fill("#b6d5ef");
  textStyle(NORMAL);
  textSize(15);
  text("Route " + (routeIndex + 1) + " of " + traceLevel.routes.length, 400, 79);
  const completion = (routeIndex + checkpoint / (trail.length - 1)) / traceLevel.routes.length;
  text(Math.floor(completion * 100) + "% complete", 400, 103);

  drawTrail(trail.length - 1, "#355574", traceLevel.radius * 2);
  drawTrail(trail.length - 1, "#769cb9", 2);
  drawTrail(checkpoint, "#63dcb6", 8);

  const [x, y] = trail[checkpoint];
  noStroke();
  fill(routeComplete ? "#63dcb6" : "#ffdc87");
  circle(x, y, 24);
  fill("#20324c");
  circle(x, y, 8);
  if (traceCursor && !routeComplete) {
    noFill();
    stroke("#f5fbff");
    strokeWeight(2);
    circle(...traceCursor, 14);
  }

  noStroke();
  fill(routeComplete ? "#a7f8d2" : "#d9e8f8");
  textSize(routeComplete ? 23 : 17);
  textStyle(routeComplete ? BOLD : NORMAL);
  text(traceHint, 400, 409);
  if (routeComplete) {
    fill("#ffdc87");
    rect(400, 451, 200, 44, 10);
    fill("#24304b");
    textSize(17);
    text(routeIndex === traceLevel.routes.length - 1 ? "Play again" : "Next route", 400, 451);
  }
}

function drawTrail(last, shade, thickness) {
  noFill();
  stroke(shade);
  strokeWeight(thickness);
  strokeJoin(ROUND);
  strokeCap(ROUND);
  beginShape();
  for (let i = 0; i <= last; i++) vertex(...trail[i]);
  endShape();
}
