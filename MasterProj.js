let currentScreen = "menu";
let clickUsed = false;
let mainCanvas;
let exerciseFrame;
let exerciseBackButton;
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
    "I am a hero.",
    "Save the day!",
    "I can be brave.",
    "Help our city.",
    "Heroes help."
  ],
  Normal: [
    "Heroes never give up.",
    "I can save the city!",
    "Courage is my superpower.",
    "Together, we are stronger.",
    "Every hero starts somewhere."
  ],
  Hard: [
    "A brave hero protects everyone.",
    "Together, we can rescue the city!",
    "Courage grows when we help others.",
    "Use your powers to make a difference.",
    "The strongest heroes never give up."
  ]
};
const typingChallengeNames = {
  Easy: "Hero Word Warm-up",
  Normal: "Superhero Sentence Sprint",
  Hard: "Advanced Rescue Briefing"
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
let typingAudioContext;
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
let settings = {
  name: "",
  sound: true,
  volume: 100,
  difficulty: "Normal", 
  hapticFeedback: true
};

let nameInputFocused = false;
const nameInput = {
  x: 430,
  y: 115,
  w: 200,
  h: 38
};

function setup() {
  mainCanvas = createCanvas(800, 500);
  cinematicStars = Array.from({ length: 95 }, () => ({
    x: random(width),
    y: random(height),
    size: random(1, 2.8),
    phase: random(TWO_PI),
    speed: random(0.02, 0.06)
  }));
  mainCanvas.elt.setAttribute("tabindex", "0");
  mainCanvas.elt.focus();
  exerciseFrame = createElement("iframe");
  exerciseFrame.attribute("title", "Superhero exercise");
  exerciseFrame.attribute("allow", "autoplay");
  exerciseFrame.style("position", "fixed");
  exerciseFrame.style("inset", "0");
  exerciseFrame.style("width", "100vw");
  exerciseFrame.style("height", "100vh");
  exerciseFrame.style("border", "0");
  exerciseFrame.style("z-index", "10");
  exerciseFrame.hide();
  window.addEventListener("message", (event) => {
    const expectedOrigin = window.location.protocol === "file:"
      ? "null"
      : window.location.origin;
    if (
      event.origin !== expectedOrigin ||
      event.source !== exerciseFrame.elt.contentWindow ||
      event.data !== "hero-academy-level-completed" ||
      exerciseRewardReceived
    ) {
      return;
    }

    exerciseRewardReceived = true;
    awardCoins(LEVEL_COMPLETION_REWARD);
  });

  exerciseBackButton = createButton("Back to games");
  exerciseBackButton.style("position", "fixed");
  exerciseBackButton.style("left", "16px");
  exerciseBackButton.style("top", "16px");
  exerciseBackButton.style("z-index", "11");
  exerciseBackButton.style("padding", "10px 16px");
  exerciseBackButton.style("border", "0");
  exerciseBackButton.style("border-radius", "8px");
  exerciseBackButton.style("background", "#3a60c4");
  exerciseBackButton.style("color", "white");
  exerciseBackButton.style("font-size", "16px");
  exerciseBackButton.style("cursor", "pointer");
  exerciseBackButton.mousePressed(exitExercise);
  exerciseBackButton.hide();

  textAlign(CENTER, CENTER);
  rectMode(CENTER);

  // Keyboard shortcuts and name entry outside the typing exercise.
  window.addEventListener("keydown", (e) => {
    if (currentScreen === "typing" || currentScreen === "typingComplete") {
      return;
    }

    if (e.key === "Escape" && currentScreen !== "menu") {
      currentScreen = "menu";
      nameInputFocused = false;
      return;
    }

    if (currentScreen !== "settings" || !nameInputFocused) {
      return;
    }

    if (e.key === "Backspace" || e.key === "Delete" || e.keyCode === 8) {
      e.preventDefault();
      settings.name = settings.name.slice(0, -1);
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      nameInputFocused = false;
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && settings.name.length < 24) {
      e.preventDefault();
      settings.name += e.key;
    }
  });
}

function draw() {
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
  } else if (currentScreen === "settings") {
    drawSettings();
  }

  if (!mouseIsPressed) {
    clickUsed = false;
  }
}

function drawMenu() {
  drawCinematicMenuBackground();

  push();
  translate(width / 2, height / 2);
  noStroke();
  fill(31, 40, 62, 180);
  rect(0, 0, width - 40, height - 40, 16);
  pop();

  drawComicBurst(135, 255, 95, color(255, 205, 75));
  drawSuperhero(135, 270, 1.25);
  drawComicBurst(665, 255, 95, color(150, 110, 235));
  drawVillain(665, 270, 1.15);

  push();
  drawPlayfulTitle("Hero Academy", width / 2, 90);
  let displayName = settings.name.trim() !== "" ? settings.name : "Player";
  pop();

  push();
  translate(width / 2, 140);
  textSize(16);
  fill(180, 195, 220);
  text("Welcome back, " + displayName + "! Train your super skills", 0, 0);
  pop();

  drawUIButton(width / 2, 220, 220, 50, "Start", "selection");
  drawUIButton(width / 2, 290, 220, 50, "Character", "character");
  drawUIButton(width / 2, 360, 220, 50, "Cosmetics", "cosmetics");
  drawUIButton(width / 2, 430, 220, 50, "Settings", "settings");
  drawWallet(700, 42);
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
  noStroke();
  fill(accentColor);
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
  fill(capeColor);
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
  pop();
}

function drawSuperhero(x, y, scaleFactor) {
  push();
  translate(x, y);
  translate(0, sin(frameCount * 0.045) * 1.5);
  scale(scaleFactor);
  rectMode(CENTER);
  stroke("#17233E");
  strokeWeight(3);
  strokeJoin(ROUND);
  strokeCap(ROUND);

  noStroke();
  fill(8, 13, 30, 95);
  ellipse(0, 71, 108, 15);

  drawAnimatedCape(-39, -33, 112, 99, "#EF496E", "#A82D56", 0);

  stroke("#17233E");
  strokeWeight(3);
  fill("#1E3D75");
  quad(-27, 12, -3, 15, -8, 53, -30, 51);
  quad(3, 15, 27, 12, 30, 51, 8, 53);
  fill("#4F82C9");
  triangle(-29, 47, -8, 48, -12, 60);
  triangle(8, 48, 29, 47, 12, 60);
  fill("#182744");
  beginShape();
  vertex(-31, 49);
  vertex(-8, 50);
  vertex(-8, 69);
  vertex(-39, 69);
  vertex(-42, 64);
  vertex(-30, 60);
  endShape(CLOSE);
  beginShape();
  vertex(8, 50);
  vertex(31, 49);
  vertex(30, 60);
  vertex(42, 64);
  vertex(39, 69);
  vertex(8, 69);
  endShape(CLOSE);
  noStroke();
  fill("#94B4E6");
  rect(-22, 63, 16, 4, 2);
  rect(22, 63, 16, 4, 2);

  stroke("#17233E");
  strokeWeight(3);
  fill("#244B89");
  quad(-27, -29, -12, -24, -34, -2, -48, -9);
  quad(-48, -9, -34, -2, -21, -19, -31, -30);
  fill("#172B50");
  rect(-39, -7, 18, 10, 4);
  fill("#D7E5F8");
  rect(-39, -9, 17, 3, 2);
  fill("#244B89");
  quad(25, -30, 38, -41, 46, -32, 35, -15);
  quad(35, -15, 46, -32, 36, -58, 25, -50);
  fill("#172B50");
  rect(40, -26, 18, 10, 4);
  fill("#D7E5F8");
  rect(39, -28, 17, 3, 2);
  fill("#243F70");
  beginShape();
  vertex(26, -48);
  vertex(37, -58);
  vertex(44, -72);
  vertex(37, -85);
  vertex(24, -78);
  vertex(22, -63);
  endShape(CLOSE);
  fill("#182744");
  rect(33, -55, 17, 8, 3);
  fill("#F4C653");
  rect(39, -56, 8, 3, 2);

  stroke("#17233E");
  strokeWeight(3);
  fill("#2861A5");
  beginShape();
  vertex(-26, -35);
  vertex(-14, -43);
  vertex(14, -43);
  vertex(27, -35);
  vertex(31, -5);
  vertex(22, 21);
  vertex(0, 31);
  vertex(-23, 21);
  vertex(-31, -5);
  endShape(CLOSE);
  fill("#4382C4");
  quad(-20, -32, -6, -37, -6, 9, -20, 14);
  quad(6, -37, 20, -32, 20, 14, 6, 9);
  fill("#17325B");
  triangle(-31, -27, -25, -43, -11, -34);
  triangle(31, -27, 25, -43, 11, -34);
  fill("#F4C653");
  beginShape();
  vertex(0, -28);
  vertex(16, -13);
  vertex(12, 5);
  vertex(0, 18);
  vertex(-12, 5);
  vertex(-16, -13);
  endShape(CLOSE);
  noStroke();
  fill("#2861A5");
  beginShape();
  vertex(0, -21);
  vertex(10, -12);
  vertex(7, 2);
  vertex(0, 10);
  vertex(-7, 2);
  vertex(-10, -12);
  endShape(CLOSE);
  fill("#FFF0A4");
  beginShape();
  vertex(2, -15);
  vertex(7, -11);
  vertex(2, -5);
  vertex(7, -5);
  vertex(-2, 4);
  vertex(0, -3);
  vertex(-5, -3);
  endShape(CLOSE);
  fill("#D8B54A");
  rect(0, 23, 48, 9, 3);
  fill("#F4C653");
  rect(0, 23, 13, 12, 3);
  circle(0, 23, 4);

  stroke("#17233E");
  strokeWeight(3);
  fill("#F1B28A");
  ellipse(0, -58, 45, 50);
  fill("#2861A5");
  beginShape();
  vertex(-23, -66);
  vertex(-18, -83);
  vertex(-8, -75);
  vertex(0, -90);
  vertex(8, -75);
  vertex(18, -83);
  vertex(23, -66);
  vertex(16, -70);
  vertex(0, -66);
  vertex(-16, -70);
  endShape(CLOSE);
  fill("#102345");
  quad(-22, -61, -3, -64, -8, -53, -19, -52);
  quad(22, -61, 3, -64, 8, -53, 19, -52);
  noStroke();
  fill("#CFE9FF");
  quad(-19, -60, -8, -61, -11, -57, -18, -56);
  quad(19, -60, 8, -61, 11, -57, 18, -56);
  stroke("#17233E");
  strokeWeight(2);
  noFill();
  arc(0, -45, 15, 7, 0, PI);
  noStroke();
  fill("#F28C83");
  circle(-15, -45, 5);
  circle(15, -45, 5);
  fill("#F4C653");
  noStroke();
  circle(-21, -55, 5);
  circle(21, -55, 5);

  stroke("#91C5F5");
  strokeWeight(1.5);
  noFill();
  bezier(-22, -30, -17, -16, -18, 1, -12, 14);
  bezier(22, -30, 17, -16, 18, 1, 12, 14);
  bezier(-29, -26, -21, -32, -15, -29, -10, -25);
  bezier(29, -26, 21, -32, 15, -29, 10, -25);
  line(-28, 3, -19, 9);
  line(28, 3, 19, 9);
  stroke("#F4C653");
  strokeWeight(1.25);
  line(-7, 18, -12, 8);
  line(7, 18, 12, 8);
  line(-27, 38, -11, 40);
  line(27, 38, 11, 40);
  noStroke();
  fill("#9ED8FF");
  circle(-30, -27, 3);
  circle(30, -27, 3);
  fill("#F8D878");
  circle(-17, 7, 2.5);
  circle(17, 7, 2.5);
  pop();
}

function drawVillain(x, y, scaleFactor) {
  push();
  translate(x, y);
  translate(0, sin(frameCount * 0.05 + 1) * 1.2);
  scale(scaleFactor);
  rectMode(CENTER);
  stroke("#211A3A");
  strokeWeight(3);
  strokeJoin(ROUND);
  strokeCap(ROUND);

  noStroke();
  fill(7, 8, 24, 100);
  ellipse(0, 70, 108, 15);

  drawAnimatedCape(-39, -33, 112, 99, "#9A78E8", "#58399A", 2);

  stroke("#211A3A");
  strokeWeight(3);
  fill("#34314F");
  quad(-28, 12, -4, 15, -8, 52, -30, 50);
  quad(4, 15, 28, 12, 30, 50, 8, 52);
  fill("#19182F");
  beginShape();
  vertex(-31, 49);
  vertex(-8, 50);
  vertex(-9, 69);
  vertex(-40, 69);
  vertex(-43, 63);
  vertex(-30, 59);
  endShape(CLOSE);
  beginShape();
  vertex(8, 50);
  vertex(31, 49);
  vertex(30, 59);
  vertex(43, 63);
  vertex(40, 69);
  vertex(9, 69);
  endShape(CLOSE);
  fill("#B077D5");
  noStroke();
  rect(-23, 63, 14, 3, 2);
  rect(23, 63, 14, 3, 2);

  stroke("#211A3A");
  strokeWeight(3);
  fill("#50366F");
  quad(-27, -30, -12, -24, -35, -3, -48, -11);
  quad(27, -30, 12, -24, 35, -3, 48, -11);
  fill("#211A3A");
  rect(-43, -8, 17, 12, 4);
  rect(43, -8, 17, 12, 4);
  fill("#A75CDB");
  rect(-43, -10, 14, 3, 2);
  rect(43, -10, 14, 3, 2);
  fill("#50366F");
  beginShape();
  vertex(-45, -8);
  vertex(-55, -17);
  vertex(-54, -29);
  vertex(-42, -33);
  vertex(-34, -25);
  vertex(-37, -12);
  endShape(CLOSE);
  beginShape();
  vertex(45, -8);
  vertex(55, -17);
  vertex(54, -29);
  vertex(42, -33);
  vertex(34, -25);
  vertex(37, -12);
  endShape(CLOSE);

  stroke("#211A3A");
  strokeWeight(3);
  fill("#34264F");
  beginShape();
  vertex(-27, -36);
  vertex(-15, -44);
  vertex(15, -44);
  vertex(27, -36);
  vertex(34, -9);
  vertex(23, 18);
  vertex(0, 29);
  vertex(-23, 18);
  vertex(-34, -9);
  endShape(CLOSE);
  fill("#493365");
  quad(-22, -32, -5, -37, -7, 9, -21, 14);
  quad(5, -37, 22, -32, 21, 14, 7, 9);
  fill("#1F1935");
  triangle(-33, -28, -24, -43, -10, -35);
  triangle(33, -28, 24, -43, 10, -35);
  fill("#7BB95F");
  ellipse(0, 4, 35, 37);
  fill("#25203F");
  beginShape();
  vertex(-18, -12);
  vertex(-8, -16);
  vertex(0, -11);
  vertex(8, -16);
  vertex(18, -12);
  vertex(13, 0);
  vertex(5, -3);
  vertex(0, 1);
  vertex(-5, -3);
  vertex(-13, 0);
  endShape(CLOSE);
  fill("#FFD36A");
  quad(-15, -10, -5, -11, -9, -7, -14, -6);
  quad(15, -10, 5, -11, 9, -7, 14, -6);
  noStroke();
  fill("#FFF3CA");
  circle(-10, -8, 2);
  circle(10, -8, 2);
  stroke("#211A3A");
  strokeWeight(2);
  noFill();
  arc(1, 10, 17, 8, 0.15, PI - 0.45);

  fill("#2D2247");
  beginShape();
  vertex(-27, -61);
  vertex(-39, -82);
  vertex(-36, -100);
  vertex(-23, -81);
  vertex(-12, -71);
  vertex(0, -92);
  vertex(12, -71);
  vertex(23, -81);
  vertex(36, -100);
  vertex(39, -82);
  vertex(27, -61);
  vertex(17, -67);
  vertex(-17, -67);
  endShape(CLOSE);
  fill("#A75CDB");
  triangle(-34, -91, -28, -79, -22, -74);
  triangle(34, -91, 28, -79, 22, -74);
  triangle(0, -84, 5, -72, -4, -72);

  stroke("#211A3A");
  strokeWeight(1.5);
  fill("#FFF4D1");
  ellipse(-10, -7, 11, 8);
  ellipse(10, -7, 11, 8);
  noStroke();
  fill("#4A3A78");
  circle(-9, -7, 4.5);
  circle(11, -7, 4.5);
  fill("#FFFFFF");
  circle(-10, -8, 1.5);
  circle(10, -8, 1.5);
  stroke("#211A3A");
  strokeWeight(2);
  line(-16, -14, -5, -13);
  line(5, -13, 16, -14);
  noStroke();
  fill("#F2A5D1");
  circle(-17, 5, 4);
  circle(17, 5, 4);
  fill("#7BB95F");
  ellipse(0, 3, 5, 4);
  stroke("#211A3A");
  strokeWeight(2);
  fill("#FFF4D1");
  arc(0, 9, 15, 11, 0.1, PI - 0.1, CHORD);
  noStroke();
  fill("#E88FC6");
  arc(0, 12, 7, 4, 0.1, PI - 0.1, CHORD);

  stroke("#B7A1FF");
  strokeWeight(1.5);
  noFill();
  bezier(-23, -29, -17, -16, -18, 0, -12, 12);
  bezier(23, -29, 17, -16, 18, 0, 12, 12);
  line(-30, -24, -19, -31);
  line(30, -24, 19, -31);
  stroke("#EB70D8");
  strokeWeight(1.25);
  line(-12, 17, -18, 7);
  line(12, 17, 18, 7);
  line(-28, 37, -11, 40);
  line(28, 37, 11, 40);
  noStroke();
  fill("#FFD36A");
  circle(-17, 5, 2.5);
  circle(17, 5, 2.5);
  pop();
}

function drawSelection() {
  background(28, 36, 52);

  push();
  translate(width / 2, 70);
  fill(245);
  textSize(36);
  text("Choose a Game", 0, 0);
  pop();

  drawUIButton(width / 2, 125, 220, 38, "Difficulty: " + settings.difficulty, "cycleDifficulty");
  drawGameCard(155, 250, "Color in the Lines", "Color the superhero carefully", color(46, 140, 88), "colorGame");
  drawGameCard(400, 250, "Crush the Villain", "Pinch the villain to save the hero", color(176, 92, 52), "villainGame");
  drawGameCard(645, 250, "Superhero Typing", "Tap keys to save the city", color(190, 54, 58), "typing");

  drawUIButton(100, height - 50, 140, 44, "Back", "menu");
}

function enterExercise(fileName) {
  currentScreen = fileName === "ColorGame.js" ? "colorExercise" : "villainExercise";
  exerciseRewardReceived = false;
  exerciseFrame.attribute(
    "src",
    "./exercise.html?sketch=" + encodeURIComponent(fileName) +
      "&difficulty=" + encodeURIComponent(settings.difficulty)
  );
  mainCanvas.hide();
  exerciseFrame.show();
  exerciseBackButton.show();
}

function exitExercise() {
  exerciseFrame.hide();
  exerciseFrame.attribute("src", "about:blank");
  exerciseBackButton.hide();
  mainCanvas.show();
  currentScreen = "selection";
}

function drawGameCard(x, y, title, blurb, cardColor, action) {
  let w = 230;
  let h = 125;
  let hovering =
    mouseX > x - w / 2 &&
    mouseX < x + w / 2 &&
    mouseY > y - h / 2 &&
    mouseY < y + h / 2;

  push();
  translate(x, y);
  if (hovering) {
    scale(1.05);
  }
  noStroke();
  fill(cardColor);
  rect(0, 0, w, h, 16);

  if (action === "villainGame") {
    drawVillain(0, -33, 0.43);
  } else {
    drawSuperhero(0, -33, 0.43);
  }

  fill(255);
  textSize(18);
  text(title, 0, 9);
  textSize(13);
  fill(230);
  text(blurb, 0, 39);
  pop();

  if (hovering && mouseIsPressed && !clickUsed) {
    clickUsed = true;
    useButton(action);
  }
}

function drawTypingGame() {
  background(38, 32, 52);

  fill(255, 220, 92);
  textSize(15);
  text(typingChallengeNames[settings.difficulty].toUpperCase(), width / 2, 35);

  fill(255);
  textSize(28);
  text("Tap the keys to save the day!", width / 2, 68);

  fill(194, 205, 225);
  textSize(16);
  text("Mission " + (typingPhraseIndex + 1) + " of " + typingPhrases.length, width / 2, 105);
  textSize(13);
  fill(194, 205, 225);
  const passAccuracy = PASS_ACCURACY_BY_DIFFICULTY[settings.difficulty];
  text(
    "Accuracy: " + getTypingAccuracyDisplay() + "% (" + passAccuracy + "% to pass)",
    width / 2,
    128
  );

  fill(25, 35, 57);
  noStroke();
  rect(width / 2, 174, 700, 58, 12);
  fill(255);
  textSize(21);
  text(typingPhrases[typingPhraseIndex], width / 2, 174);

  fill(194, 205, 225);
  textSize(14);
  text("Your taps:", 70, 222);
  drawTypedAnswer();

  if (typingMessage && millis() < typingMessageUntil) {
    fill(100, 230, 145);
    textSize(18);
    text(typingMessage, width / 2, 255);
  } else {
    fill(194, 205, 225);
    textSize(14);
    text("Tap a letter, SPACE, punctuation, or DEL to fix a tap.", width / 2, 255);
  }

  if (typingTutorialOpen) {
    drawTypingTutorialOverlay();
  } else {
    drawTypingKeyboard();
    drawUIButton(100, height - 50, 140, 44, "Back", "selection");
    drawUIButton(720, 32, 140, 34, "How to Play", "typingTutorial");
  }
}

function drawTypingTutorialOverlay() {
  push();
  rectMode(CORNER);
  noStroke();
  fill(12, 20, 38, 190);
  rect(0, 0, width, height);
  rectMode(CENTER);
  fill(255);
  stroke(50, 70, 110);
  strokeWeight(2);
  rect(width / 2, height / 2, 570, 310, 16);
  noStroke();
  fill(35, 54, 91);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(26);
  text("How to Play: Superhero Typing", width / 2, 140);
  fill(45);
  textStyle(NORMAL);
  textSize(15);
  text("1. Match the phrase at the top using the on-screen keys.", width / 2, 190);
  text("2. Correct taps turn green; use DEL to remove the last tap.", width / 2, 225);
  text("3. Each mission needs " + PASS_ACCURACY_BY_DIFFICULTY[settings.difficulty] +
    "% accuracy to count.", width / 2, 260);
  text("4. Finish all five missions to complete the level.", width / 2, 295);
  fill(191, 145, 19);
  textStyle(BOLD);
  text("Passing earns " + LEVEL_COMPLETION_REWARD + " coins.", width / 2, 325);
  drawUIButton(width / 2, 365, 180, 42, "Got it!", "closeTypingTutorial");
  pop();
}

function drawTypedAnswer() {
  const target = typingPhrases[typingPhraseIndex];
  const startX = 70;
  let cursorX = startX;

  textAlign(LEFT, CENTER);
  textSize(20);
  textFont("monospace");
  if (typingAnswer.length === 0) {
    fill(115, 130, 155);
    text("Tap the on-screen keys below", startX, 242);
  } else {
    for (let i = 0; i < typingAnswer.length; i++) {
      const characterIsCorrect =
        typingAnswer[i].toLowerCase() === target[i].toLowerCase();
      fill(characterIsCorrect ? color(100, 230, 145) : color(255, 100, 105));
      text(typingAnswer[i], cursorX, 242);
      cursorX += textWidth(typingAnswer[i]);
    }
  }
  textFont("sans-serif");
  textAlign(CENTER, CENTER);
}

function drawTypingKeyboard() {
  const firstRow = "QWERTYUIOP";
  for (let i = 0; i < firstRow.length; i++) {
    drawTypingKey(110 + i * 58, 305, 52, firstRow[i], firstRow[i].toLowerCase());
  }

  const secondRow = "ASDFGHJKL";
  for (let i = 0; i < secondRow.length; i++) {
    drawTypingKey(142 + i * 58, 348, 52, secondRow[i], secondRow[i].toLowerCase());
  }

  const thirdRow = "ZXCVBNM";
  for (let i = 0; i < thirdRow.length; i++) {
    drawTypingKey(56 + i * 50, 391, 45, thirdRow[i], thirdRow[i].toLowerCase());
  }
  drawTypingKey(482, 391, 145, "SPACE", " ");
  drawTypingKey(569, 391, 78, "DEL", "delete");
  drawTypingKey(668, 391, 40, ",", ",");
  drawTypingKey(716, 391, 40, ".", ".");
  drawTypingKey(764, 391, 40, "!", "!");
}

function drawTypingKey(x, y, keyWidth, label, value) {
  const keyHeight = 34;
  const hovering =
    mouseX >= x - keyWidth / 2 &&
    mouseX <= x + keyWidth / 2 &&
    mouseY >= y - keyHeight / 2 &&
    mouseY <= y + keyHeight / 2;

  noStroke();
  fill(hovering ? color(88, 140, 255) : color(58, 76, 112));
  rect(x, y, keyWidth, keyHeight, 6);
  fill(255);
  textSize(label.length > 1 ? 13 : 18);
  text(label, x, y);

  if (hovering && mouseIsPressed && !clickUsed) {
    clickUsed = true;
    pressTypingKey(value);
  }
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
    playTypingFeedback(true);
    const accuracy = getTypingAccuracy();
    const exactAccuracy = (typingCorrectTaps / typingTotalTaps) * 100;
    const passAccuracy = PASS_ACCURACY_BY_DIFFICULTY[settings.difficulty];
    if (exactAccuracy < passAccuracy) {
      typingMessage =
        "Accuracy " + accuracy + "%. Need " + passAccuracy + "% - try this phrase again.";
      typingMessageUntil = millis() + 1800;
      typingAnswer = "";
      typingCorrectTaps = 0;
      typingTotalTaps = 0;
      typingLastAccuracy = accuracy;
      return;
    }

    typingPhraseIndex++;
    typingCorrectTaps = 0;
    typingTotalTaps = 0;
    typingLastAccuracy = 0;
    if (typingPhraseIndex === typingPhrases.length) {
      if (!typingRewardReceived) {
        typingRewardReceived = true;
        awardCoins(LEVEL_COMPLETION_REWARD);
      }
      currentScreen = "typingComplete";
    } else {
      typingAnswer = "";
      typingMessage = "Correct!";
      typingMessageUntil = millis() + 800;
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

function playTypingFeedback(correct) {
  if (!settings.sound) {
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  if (!typingAudioContext) {
    typingAudioContext = new AudioContextClass();
  }
  if (typingAudioContext.state === "suspended") {
    typingAudioContext.resume();
  }

  const frequencies = correct ? [880, 1320] : [220];
  frequencies.forEach((frequency, index) => {
    const startTime = typingAudioContext.currentTime + index * 0.12;
    const oscillator = typingAudioContext.createOscillator();
    const gain = typingAudioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    if (!correct) {
      oscillator.frequency.exponentialRampToValueAtTime(140, startTime + 0.16);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, 0.12 * settings.volume / 100),
      startTime + 0.015
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);
    oscillator.connect(gain);
    gain.connect(typingAudioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.23);
  });
}

function drawTypingComplete() {
  background(38, 32, 52);
  fill(255, 220, 92);
  textSize(36);
  text("TRAINING COMPLETE!", width / 2, 170);
  fill(255);
  textSize(20);
  text("You saved the city, one word at a time.", width / 2, 230);
  fill(255, 220, 92);
  textSize(18);
  text("+" + LEVEL_COMPLETION_REWARD + " coins earned!", width / 2, 270);
  drawUIButton(width / 2, 320, 220, 48, "Train Again", "restartTyping");
  drawUIButton(100, height - 50, 140, 44, "Back", "selection");
}

function drawCosmetics() {
  background(44, 37, 66);
  fill(255);
  textSize(34);
  text("Hero Gear Shop", width / 2, 48);
  drawWallet(width / 2, 91);
  fill(220, 210, 238);
  textSize(13);
  text("Spin for one guaranteed new piece of gear: capes, back bling, masks, and hats.",
    width / 2, 119);
  const categories = ["cape", "backbling", "mask", "hat"];
  const categoryX = [105, 302, 498, 695];
  categories.forEach((category, index) => {
    drawCharacterChoice(
      categoryX[index],
      155,
      170,
      34,
      cosmeticCategoryNames[category],
      cosmeticCategory === category,
      () => { cosmeticCategory = category; }
    );
  });

  const categoryItems = cosmeticCatalog[cosmeticCategory];
  categoryItems.forEach((cosmetic, index) => {
    const x = 140 + index * 173;
    const owned = rewardProgress.ownedCosmetics.includes(cosmetic.id);
    const rollingItems = allCosmetics.filter((item) =>
      item.id !== "classic" && !rewardProgress.ownedCosmetics.includes(item.id)
    );
    const rollingCosmetic = rollingItems.length > 0
      ? rollingItems[Math.floor((millis() - cosmeticSpinStartedAt) / 110) % rollingItems.length]
      : null;
    const isRolling = cosmeticSpinInProgress && rollingCosmetic &&
      rollingCosmetic.id === cosmetic.id;
    push();
    rectMode(CENTER);
    stroke(isRolling ? "#F4C653" : owned ? "#75D6A0" : "#776A91");
    strokeWeight(isRolling ? 4 : 2);
    fill("#332A4D");
    rect(x, 245, 150, 144, 12);
    drawCosmeticIcon(cosmetic, x, 224);
    fill(255);
    textSize(12);
    text(cosmetic.name, x, 279, 138, 30);
    fill(owned ? "#75D6A0" : "#C7BCD8");
    textSize(11);
    text(owned ? (getEquippedCosmetic(cosmetic.category)?.id === cosmetic.id
      ? "Equipped" : "Unlocked") : "Locked", x, 306);
    pop();
  });

  if (cosmeticSpinInProgress) {
    fill(255, 220, 92);
    textSize(16);
    text("Spinning for a surprise new gear item...", width / 2, 349);
    if (millis() - cosmeticSpinStartedAt >= 1800) {
      finishCosmeticSpin();
    }
  } else if (cosmeticSpinMessage) {
    fill(255, 220, 92);
    textSize(15);
    text(cosmeticSpinMessage, width / 2, 349);
  } else {
    fill(220, 210, 238);
    const equipped = getEquippedCosmetic(cosmeticCategory);
    textSize(14);
    text("Equipped: " + (equipped ? equipped.name : "None yet"), width / 2, 349);
  }

  drawUIButton(width / 2, 405, 260, 46, "Spin - " + COSMETIC_SPIN_COST + " coins", "spinCosmetic");
  drawUIButton(100, height - 50, 140, 44, "Back", "menu");
}

function drawCosmeticIcon(cosmetic, x, y) {
  push();
  rectMode(CENTER);
  if (cosmetic.category === "cape") {
    drawAnimatedCape(x - 23, y - 25, 46, 60, cosmetic.color, cosmetic.accent, 0);
  } else if (cosmetic.category === "backbling") {
    if (cosmetic.style === "shield") {
      stroke("#E7F2FF");
      strokeWeight(2);
      fill(cosmetic.color);
      beginShape();
      vertex(x - 26, y - 22);
      vertex(x + 26, y - 22);
      vertex(x + 22, y + 9);
      vertex(x, y + 29);
      vertex(x - 22, y + 9);
      endShape(CLOSE);
      noStroke();
      fill(cosmetic.accent);
      starShape(x, y + 1, 13, 6, 5);
    } else {
      noStroke();
      fill(cosmetic.color);
      rect(x, y, 42, 48, 10);
      rect(x - 23, y + 4, 12, 30, 6);
      rect(x + 23, y + 4, 12, 30, 6);
      fill(cosmetic.accent);
      circle(x, y - 3, 17);
      circle(x, y - 3, 7);
      if (cosmetic.style === "comet") {
        fill("#FFF4C2");
        triangle(x - 12, y + 20, x + 12, y + 20, x, y + 36);
      }
    }
  } else if (cosmetic.category === "mask") {
    noStroke();
    fill("#F1B28A");
    ellipse(x, y + 2, 66, 60);
    fill(cosmetic.color);
    beginShape();
    vertex(x - 34, y - 10);
    vertex(x - 15, y - 17);
    vertex(x, y - 7);
    vertex(x + 15, y - 17);
    vertex(x + 34, y - 10);
    vertex(x + 28, y + 7);
    vertex(x + 7, y + 2);
    vertex(x, y + 13);
    vertex(x - 7, y + 2);
    vertex(x - 28, y + 7);
    endShape(CLOSE);
    fill(cosmetic.accent);
    ellipse(x - 18, y - 2, 11, 6);
    ellipse(x + 18, y - 2, 11, 6);
  } else {
    noStroke();
    fill(cosmetic.color);
    if (cosmetic.style === "crown") {
      rect(x, y + 7, 58, 24, 5);
      triangle(x - 29, y, x - 20, y - 26, x - 7, y);
      triangle(x - 8, y, x, y - 31, x + 8, y);
      triangle(x + 7, y, x + 20, y - 26, x + 29, y);
    } else if (cosmetic.style === "cap") {
      arc(x, y + 8, 63, 53, PI, TWO_PI, CHORD);
      rect(x + 18, y + 8, 37, 8, 4);
    } else {
      arc(x, y + 6, 65, 58, PI, TWO_PI, CHORD);
      triangle(x - 27, y - 4, x - 36, y - 27, x - 8, y - 13);
      triangle(x + 27, y - 4, x + 36, y - 27, x + 8, y - 13);
    }
    fill(cosmetic.accent);
    circle(x, y - 6, 11);
  }
  pop();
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
  background(72, 48, 96);
  push();
  textAlign(CENTER, CENTER);
  fill(245);
  textSize(32);
  text("Create Your Superhero", width / 2, 40);
  fill(220, 210, 238);
  textSize(14);
  text("Choose a hero, then use the arrows to change their look.", width / 2, 76);

  noStroke();
  fill(52, 35, 74);
  rect(215, 257, 290, 310, 18);
  drawHeroPreview(215, 250);
  fill(245);
  textSize(16);
  text(character.hero === "female" ? "Female Superhero" : "Male Superhero", 215, 391);

  drawCharacterChoice(475, 122, 170, 38, "Female Hero", character.hero === "female",
    () => { character.hero = "female"; });
  drawCharacterChoice(665, 122, 170, 38, "Male Hero", character.hero === "male",
    () => { character.hero = "male"; });

  const rows = [
    { key: "shirt", label: "Shirt" },
    { key: "pants", label: "Pants" },
    { key: "shoes", label: "Shoes" },
    { key: "headwear", label: "Hair" },
    { key: "backbling", label: "Back Bling" },
    { key: "mask", label: "Mask" },
    { key: "hat", label: "Hat" },
    { key: "cape", label: "Cape" }
  ];
  rows.forEach((row, index) => {
    const y = 164 + index * 35;
    fill(220, 210, 238);
    textSize(13);
    text(row.label, 570, y - 12);
    drawCharacterChoice(415, y + 5, 36, 27, "<", false,
      () => cycleCharacterOption(row.key, -1));
    drawCharacterChoice(725, y + 5, 36, 27, ">", false,
      () => cycleCharacterOption(row.key, 1));
    fill(255);
    textSize(12);
    const selectedOption = cosmeticCatalog[row.key]
      ? getEquippedCosmetic(row.key) || { name: "None" }
      : characterOptions[row.key][character[row.key]];
    text(selectedOption.name, 570, y + 5, 190, 24);
  });
  fill(220, 210, 238);
  textSize(12);
  text("Unlock gear in the Hero Gear Shop.", 560, 444);
  pop();

  drawUIButton(100, height - 50, 140, 44, "Back", "menu");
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
    return;
  }
  const count = characterOptions[part].length;
  character[part] = (character[part] + direction + count) % count;
}

function drawCharacterChoice(x, y, w, h, label, selected, onSelect) {
  const hovering = mouseX >= x - w / 2 && mouseX <= x + w / 2 &&
    mouseY >= y - h / 2 && mouseY <= y + h / 2;
  push();
  rectMode(CENTER);
  stroke(selected ? "#F4C653" : "#AA96C6");
  strokeWeight(selected ? 3 : 1);
  fill(hovering ? "#6C58A0" : selected ? "#534486" : "#3C2D56");
  rect(x, y, w, h, 8);
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(label, x, y);
  pop();
  if (hovering && mouseIsPressed && !clickUsed) {
    clickUsed = true;
    onSelect();
  }
}

function drawHeroPreview(x, y) {
  const female = character.hero === "female";
  const hairStyle = character.headwear;
  const longHair = hairStyle === 2;
  const hairColor = female ? "#49314C" : "#342940";
  const shirt = characterOptions.shirt[character.shirt].color;
  const pants = characterOptions.pants[character.pants].color;
  const shoes = characterOptions.shoes[character.shoes].color;
  const cape = getEquippedCosmetic("cape") || capeCosmetics[0];
  const backbling = getEquippedCosmetic("backbling");
  const mask = getEquippedCosmetic("mask");
  const hat = getEquippedCosmetic("hat");
  const skin = "#E8AE88";
  push();
  translate(x, y);
  rectMode(CENTER);
  noStroke();
  fill(18, 19, 38, 100);
  ellipse(0, 116, 154, 19);

  drawAnimatedCape(0, -38, 142, 145, cape.color, cape.accent, 0.6);
  if (backbling) {
    drawBackblingPreview(backbling);
  }

  stroke("#24314C");
  strokeWeight(2);
  strokeJoin(ROUND);
  fill(pants);
  if (female) {
    quad(-27, 30, -3, 32, -8, 77, -31, 81);
    quad(3, 32, 27, 30, 31, 81, 8, 77);
  } else {
    quad(-25, 30, -3, 32, -8, 77, -29, 81);
    quad(3, 32, 25, 30, 29, 81, 8, 77);
  }
  noStroke();
  fill(255, 255, 255, 38);
  quad(-20, 38, -14, 39, -19, 71, -25, 72);
  quad(14, 39, 20, 38, 25, 72, 19, 71);

  stroke("#24314C");
  strokeWeight(2);
  fill(shoes);
  beginShape();
  vertex(-29, 73);
  vertex(-9, 73);
  vertex(-8, 99);
  vertex(-3, 106);
  vertex(-7, 111);
  vertex(-39, 111);
  vertex(-42, 105);
  vertex(-31, 98);
  endShape(CLOSE);
  beginShape();
  vertex(9, 73);
  vertex(29, 73);
  vertex(31, 98);
  vertex(42, 105);
  vertex(39, 111);
  vertex(7, 111);
  vertex(3, 106);
  vertex(8, 99);
  endShape(CLOSE);
  noStroke();
  fill(255, 255, 255, 125);
  rect(-24, 103, 17, 4, 2);
  rect(24, 103, 17, 4, 2);

  stroke("#24314C");
  strokeWeight(2);
  fill(shirt);
  if (female) {
    beginShape();
    vertex(-25, -35);
    vertex(-11, -42);
    vertex(0, -37);
    vertex(11, -42);
    vertex(25, -35);
    vertex(32, 3);
    vertex(25, 27);
    vertex(18, 36);
    vertex(-18, 36);
    vertex(-25, 27);
    vertex(-32, 3);
    endShape(CLOSE);
  } else {
    quad(-26, -35, -11, -42, 0, -37, 11, -42, 26, -35, 33, 3,
      24, 36, -24, 36, -33, 3);
  }
  noStroke();
  fill(255, 255, 255, 45);
  if (female) {
    quad(-19, -32, -8, -37, -8, 20, -21, 21);
    quad(8, -37, 19, -32, 21, 21, 8, 20);
  } else {
    quad(-20, -32, -8, -37, -7, 21, -22, 19);
    quad(9, -37, 20, -32, 22, 19, 8, 21);
  }
  fill(20, 42, 78, 70);
  arc(0, 20, 43, 26, 0, PI, CHORD);
  stroke("#24314C");
  strokeWeight(1.5);
  noFill();
  line(-16, -24, -16, 13);
  line(16, -24, 16, 13);
  noStroke();
  fill("#1F365B");
  rect(0, 31, 52, 9, 3);
  fill("#F4C653");
  rect(0, 31, 15, 15, 4);
  fill("#FFF1A8");
  starShape(0, 31, 5, 2.5, 5);
  if (female) {
    noFill();
    stroke("#F58BB8");
    strokeWeight(2);
    arc(0, -13, 24, 22, PI + 0.25, TWO_PI - 0.25);
    arc(0, -13, 24, 22, 0.25, PI - 0.25);
    noStroke();
    fill("#FFE7A3");
    starShape(0, -13, 7, 3.5, 5);
  } else {
    stroke("#172B50");
    strokeWeight(2);
    fill("#F4C653");
    beginShape();
    vertex(0, -27);
    vertex(12, -18);
    vertex(9, -5);
    vertex(0, 1);
    vertex(-9, -5);
    vertex(-12, -18);
    endShape(CLOSE);
    noStroke();
    fill("#2861A5");
    starShape(0, -14, 7, 3.5, 5);
  }

  stroke("#24314C");
  strokeWeight(2);
  fill(shirt);
  quad(-27, -34, -42, -30, -53, -4, -45, 4, -30, -11);
  quad(27, -34, 42, -30, 53, -4, 45, 4, 30, -11);
  fill(shirt);
  quad(-51, -7, -43, -3, -50, 20, -59, 17);
  quad(43, -3, 51, -7, 59, 17, 50, 20);
  fill(skin);
  ellipse(-54, 18, 18, 17);
  ellipse(54, 18, 18, 17);
  noStroke();
  fill("#FFF2DA");
  arc(-54, 15, 10, 7, PI, TWO_PI, CHORD);
  arc(54, 15, 10, 7, PI, TWO_PI, CHORD);
  noStroke();
  fill(female ? "#D8527B" : "#D94D62");
  beginShape();
  vertex(-53, -7);
  vertex(-43, -11);
  vertex(-34, -4);
  vertex(-39, 3);
  vertex(-49, 1);
  endShape(CLOSE);
  beginShape();
  vertex(53, -7);
  vertex(43, -11);
  vertex(34, -4);
  vertex(39, 3);
  vertex(49, 1);
  endShape(CLOSE);
  fill("#F4C653");
  rect(-54, 11, 13, 4, 2);
  rect(54, 11, 13, 4, 2);

  stroke("#24314C");
  strokeWeight(2);
  fill(skin);
  rect(0, -45, 19, 20, 6);

  stroke("#70483F");
  strokeWeight(1.5);
  fill(skin);
  ellipse(0, -77, female ? 57 : 61, 68);
  noStroke();
  fill("#D99574");
  ellipse(-25, -73, 9, 17);
  ellipse(25, -73, 9, 17);

  fill(hairColor);
  if (longHair) {
    arc(0, -88, 65, 55, PI, TWO_PI, CHORD);
    rect(-27, -55, 12, 49, 6);
    rect(27, -55, 12, 49, 6);
    fill("#72516D");
    rect(-28, -45, 3, 26, 2);
    rect(28, -45, 3, 26, 2);
  } else if (hairStyle === 1) {
    arc(0, -96, 63, 47, PI, TWO_PI, CHORD);
    circle(-22, -94, 19);
    circle(-8, -102, 20);
    circle(9, -102, 20);
    circle(23, -94, 18);
  } else {
    arc(0, -92, 63, 48, PI, TWO_PI, CHORD);
    fill("#72516D");
    arc(-3, -100, 48, 24, PI, TWO_PI, CHORD);
  }
  if (female && !longHair) {
    fill(hairColor);
    beginShape();
    vertex(-24, -86);
    bezierVertex(-35, -73, -34, -50, -29, -35);
    vertex(-17, -38);
    bezierVertex(-21, -54, -18, -69, -16, -78);
    endShape(CLOSE);
    beginShape();
    vertex(24, -86);
    bezierVertex(35, -73, 34, -50, 29, -35);
    vertex(17, -38);
    bezierVertex(21, -54, 18, -69, 16, -78);
    endShape(CLOSE);
    noStroke();
    fill("#72516D");
    bezier(-28, -70, -24, -57, -26, -48, -25, -42);
    bezier(28, -70, 24, -57, 26, -48, 25, -42);
  }
  noStroke();
  fill(255, 255, 255, 75);
  arc(-8, -101, 28, 8, PI, TWO_PI, CHORD);
  fill("#6B455F");
  ellipse(-12, -77, 12, 7);
  ellipse(12, -77, 12, 7);
  fill("#FFF9F1");
  ellipse(-12, -76, 8, 8);
  ellipse(12, -76, 8, 8);
  fill("#27334B");
  circle(-11, -75, 4);
  circle(13, -75, 4);
  fill(255);
  circle(-12, -76, 1.5);
  circle(12, -76, 1.5);
  stroke("#49314C");
  strokeWeight(2.5);
  line(-18, -84, -7, -86);
  line(7, -86, 18, -84);
  noFill();
  stroke("#8F514B");
  strokeWeight(1.5);
  line(0, -73, -2, -64);
  line(-2, -64, 2, -63);
  arc(0, -57, 15, 8, 0.15, PI - 0.15);

  if (mask) {
    noStroke();
    fill(mask.color);
    beginShape();
    vertex(-28, -82);
    vertex(-14, -87);
    vertex(0, -81);
    vertex(14, -87);
    vertex(28, -82);
    vertex(24, -67);
    vertex(8, -71);
    vertex(0, -64);
    vertex(-8, -71);
    vertex(-24, -67);
    endShape(CLOSE);
    fill(mask.accent);
    ellipse(-14, -77, 8, 4);
    ellipse(14, -77, 8, 4);
    fill("#27334B");
    circle(-12, -77, 3);
    circle(12, -77, 3);
  }

  if (hat) {
    noStroke();
    fill(hat.color);
    if (hat.style === "crown") {
      rect(0, -103, 48, 12, 4);
      triangle(-24, -101, -17, -120, -6, -101);
      triangle(-8, -101, 0, -126, 8, -101);
      triangle(6, -101, 17, -120, 24, -101);
    } else if (hat.style === "cap") {
      arc(0, -99, 60, 42, PI, TWO_PI, CHORD);
      rect(17, -96, 36, 7, 4);
    } else {
      arc(0, -88, 67, 59, PI, TWO_PI, CHORD);
      triangle(-24, -91, -34, -115, -7, -102);
      triangle(24, -91, 34, -115, 7, -102);
    }
    fill(hat.accent);
    circle(0, -109, 9);
  }
  pop();
}

function drawBackblingPreview(backbling) {
  push();
  rectMode(CENTER);
  stroke("#283650");
  strokeWeight(2);
  if (backbling.style === "shield") {
    fill(backbling.color);
    beginShape();
    vertex(-39, -35);
    vertex(-17, -35);
    vertex(-17, -8);
    vertex(-28, 4);
    vertex(-40, -8);
    endShape(CLOSE);
    noStroke();
    fill(backbling.accent);
    starShape(-28, -17, 7, 3.5, 5);
  } else {
    fill(backbling.color);
    rect(-34, -18, 17, 39, 7);
    rect(-26, -19, 25, 34, 7);
    noStroke();
    fill(backbling.accent);
    circle(-26, -24, 12);
    if (backbling.style === "comet") {
      triangle(-38, 3, -24, 3, -32, 19);
    } else {
      rect(-34, 3, 4, 12, 2);
      rect(-26, 3, 4, 12, 2);
    }
  }
  pop();
}

function drawSettings() {
  background(36, 44, 68);

  push();
  translate(width / 2, 50);
  fill(245);
  textSize(36);
  text("Settings", 0, 0);
  pop();

  drawNameInput();
  drawUIButton(width / 2, 175, 280, 44, "Sound: " + (settings.sound ? "On" : "Off"), "toggleSound");
  drawVolumeSlider(width / 2, 250, 280);
  drawUIButton(width / 2, 320, 280, 44, "Haptic Feedback: " + (settings.hapticFeedback ? "On" : "Off"), "toggleHaptic");
  drawUIButton(width / 2, 380, 280, 44, "Difficulty: " + settings.difficulty, "cycleDifficulty");
  drawUIButton(100, height - 50, 140, 44, "Back", "menu");
}

function drawNameInput() {
  nameInput.x = width / 2 + 30;
  let hovering =
    mouseX > nameInput.x - nameInput.w / 2 &&
    mouseX < nameInput.x + nameInput.w / 2 &&
    mouseY > nameInput.y - nameInput.h / 2 &&
    mouseY < nameInput.y + nameInput.h / 2;

  if (mouseIsPressed && !clickUsed) {
    if (hovering) {
      nameInputFocused = true;
      clickUsed = true;
    } else {
      nameInputFocused = false;
    }
  }

  push();
  fill(220);
  textSize(18);
  textAlign(RIGHT, CENTER);
  text("Name:", nameInput.x - nameInput.w / 2 - 12, nameInput.y);

  rectMode(CENTER);
  stroke(nameInputFocused ? 120 : 90, nameInputFocused ? 170 : 110, 220);
  strokeWeight(2);
  fill(248);
  rect(nameInput.x, nameInput.y, nameInput.w, nameInput.h, 6);

  noStroke();
  textAlign(LEFT, CENTER);
  textSize(16);

  if (settings.name.length === 0 && !nameInputFocused) {
    fill(150, 155, 170);
    text("Enter name...", nameInput.x - nameInput.w / 2 + 10, nameInput.y);
  } else {
    fill(35, 42, 60);
    const visibleName = settings.name.length > 18
      ? settings.name.slice(-18)
      : settings.name;
    text(
      visibleName + (nameInputFocused && frameCount % 60 < 30 ? "|" : ""),
      nameInput.x - nameInput.w / 2 + 10,
      nameInput.y
    );
  }
  pop();
}

function drawVolumeSlider(x, y, w) {
  let trackH = 12;
  let knobSize = 22;
  let hovering =
    mouseX > x - w / 2 - 12 &&
    mouseX < x + w / 2 + 12 &&
    mouseY > y - 36 &&
    mouseY < y + 24;

  push();
  translate(x, y);
  fill(245);
  textSize(16);
  text("Volume: " + settings.volume, 0, -28);

  noStroke();
  fill(50, 70, 110);
  rect(0, 0, w, trackH, 8);

  let fillW = map(settings.volume, 0, 100, 0, w);
  fill(88, 140, 255);
  rect(-w / 2 + fillW / 2, 0, fillW, trackH, 8);

  let knobX = map(settings.volume, 0, 100, -w / 2, w / 2);
  fill(255);
  circle(knobX, 0, knobSize);
  pop();

  if (hovering && mouseIsPressed) {
    let t = constrain(mouseX - (x - w / 2), 0, w);
    settings.volume = round(map(t, 0, w, 0, 100));
  }
}

function drawUIButton(x, y, w, h, label, action) {
  let hovering =
    mouseX > x - w / 2 &&
    mouseX < x + w / 2 &&
    mouseY > y - h / 2 &&
    mouseY < y + h / 2;

  push();
  translate(x, y);
  if (hovering) {
    scale(1.06);
  }
  noStroke();
  if (hovering) {
    fill(88, 140, 255);
  } else {
    fill(58, 96, 196);
  }
  rect(0, 0, w, h, 10);
  fill(255);
  textSize(20);
  text(label, 0, 0);
  pop();

  if (hovering && mouseIsPressed && !clickUsed) {
    clickUsed = true;
    useButton(action);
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
    return;
  }
  if (rewardProgress.coins < COSMETIC_SPIN_COST) {
    cosmeticSpinMessage = "You need " + COSMETIC_SPIN_COST + " coins to spin.";
    return;
  }

  rewardProgress.coins -= COSMETIC_SPIN_COST;
  saveRewardProgress();
  cosmeticSpinPrizeId = random(availableCosmetics).id;
  cosmeticSpinStartedAt = millis();
  cosmeticSpinInProgress = true;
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
  saveRewardProgress();
}

function useButton(action) {
  nameInputFocused = false;
  if (action === "colorGame") {
    enterExercise("ColorGame.js");
  } else if (action === "villainGame") {
    enterExercise("Crushthevillian.js");
  } else if (action === "toggleSound") {
    settings.sound = !settings.sound;
  } else if (action === "toggleHaptic") {
    settings.hapticFeedback = !settings.hapticFeedback;
  } else if (action === "spinCosmetic") {
    startCosmeticSpin();
  } else if (action === "typingTutorial") {
    typingTutorialOpen = true;
  } else if (action === "closeTypingTutorial") {
    typingTutorialOpen = false;
  } else if (action === "cycleDifficulty") {
    if (settings.difficulty === "Easy") {
      settings.difficulty = "Normal";
    } else if (settings.difficulty === "Normal") {
      settings.difficulty = "Hard";
    } else {
      settings.difficulty = "Easy";
    }
  } else if (action === "restartTyping") {
    typingPhrases = typingPhrasesByDifficulty[settings.difficulty];
    typingPhraseIndex = 0;
    typingAnswer = "";
    typingMessage = "";
    typingCorrectTaps = 0;
    typingTotalTaps = 0;
    typingLastAccuracy = 0;
    typingRewardReceived = false;
    typingTutorialOpen = true;
    currentScreen = "typing";
  } else {
    if (action === "typing") {
      typingPhrases = typingPhrasesByDifficulty[settings.difficulty];
      typingPhraseIndex = 0;
      typingAnswer = "";
      typingMessage = "";
      typingCorrectTaps = 0;
      typingTotalTaps = 0;
      typingLastAccuracy = 0;
      typingRewardReceived = false;
      typingTutorialOpen = true;
    }
    currentScreen = action;
  }
}
