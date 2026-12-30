let img;
let spotMask;
let revealBuffer;
let imgReady = false;

let particles = [];
let touchSlots = []; // [{ id, x, y, px, py, smoothSpeed, holdFrames, stillFrames, spotX, spotY, spotR, lastSeen }]
let nextSlotId = 1;

const IMAGE_URL =
  'https://nmssanctuaries.blob.core.windows.net/sanctuaries-prod/media/img/20230605-rov-hydrocoral-1000.jpg';

const CONFIG = {
  streamSpread: 96,
  holdBaseRadius: 24,
  holdMaxRadius: 110,
  driftSpeed: 0.048,
  drag: 0.975,
  trailFade: 13,
  maxParticles: 2400,      // Slightly higher ceiling for multi-finger drawing
  minBrightness: 15,
  hoverSpawnScale: 0.65,
  multiTouchScale: 0.8,    // Scales per-finger spawn slightly when 3+ fingers are down

  // Stillness -> larger spotlight radius
  stillSpeedThreshold: 14,
  stillHoldRampFrames: 90,
  spotRadiusMoving: 75,
  spotRadiusBase: 110,
  spotRadiusStillMax: 340,

  // Brightness & linger controls
  spotFadeSpeed: 0.85,
  spotStrength: 0.95,
  spotFeather: 0.55,

  releaseDarkenAlpha: 10,
  releaseDarkenColor: [0, 0, 0],
  spotReleaseFadeMult: 4.5,

  holdRimMinRatio: 0.72,
  holdRimJitter: 0.14
};

function preload() {
  img = loadImage(
    IMAGE_URL,
    () => {
      imgReady = true;
    },
    () => {
      console.warn('External image failed to load; using fallback.');
      imgReady = false;
    }
  );
}

function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  colorMode(RGB, 255, 255, 255, 100);
  background(5, 8, 15);

  // Lock page scroll/bounce on iOS Safari with non-passive listeners
  document.documentElement.style.overscrollBehavior = 'none';
  document.body.style.overscrollBehavior = 'none';
  document.body.style.margin = '0';
  document.body.style.overflow = 'hidden';
  document.body.style.touchAction = 'none';

  cnv.elt.style.touchAction = 'none';
  cnv.elt.style.webkitUserSelect = 'none';
  cnv.elt.style.userSelect = 'none';

  const preventScroll = (e) => {
    e.preventDefault();
  };
  cnv.elt.addEventListener('touchstart', preventScroll, { passive: false });
  cnv.elt.addEventListener('touchmove', preventScroll, { passive: false });

  if (!imgReady || !img || img.width === 0) {
    img = createSampleImage(width, height);
  }
  prepareBuffers();
}

function prepareBuffers() {
  if (!img || img.width === 0 || img.height === 0) return;

  img.resize(width, height);
  img.loadPixels();

  if (!spotMask) {
    spotMask = createGraphics(width, height);
  } else {
    spotMask.resizeCanvas(width, height);
  }
  spotMask.pixelDensity(1);
  spotMask.clear();

  if (!revealBuffer) {
    revealBuffer = createGraphics(width, height);
  } else {
    revealBuffer.resizeCanvas(width, height);
  }
  revealBuffer.pixelDensity(1);
}

function getRawPointers() {
  // Every touch in the array draws independently
  if (touches && touches.length > 0) {
    const list = [];
    for (let i = 0; i < touches.length; i++) {
      const t = touches[i];
      list.push({
        id: t.id !== undefined ? t.id : null,
        x: t.x,
        y: t.y,
        isPressed: true
      });
    }
    return list;
  }

  // Desktop mouse fallback when no touches are active
  const speed = dist(mouseX, mouseY, pmouseX, pmouseY);
  const inside = mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;
  if (inside && (mouseIsPressed || speed > 1.5)) {
    return [{ id: 'mouse', x: mouseX, y: mouseY, isPressed: mouseIsPressed }];
  }

  return [];
}

function matchTouchSlots(rawPointers) {
  const usedSlots = new Set();
  const matched = [];

  for (const ptr of rawPointers) {
    let bestSlot = null;
    let bestDist = Infinity;

    // 1. Prefer exact ID match when available (and not already claimed this frame)
    if (ptr.id !== null) {
      for (const slot of touchSlots) {
        if (!usedSlots.has(slot) && slot.id === ptr.id) {
          bestSlot = slot;
          break;
        }
      }
    }

    // 2. Otherwise match nearest existing finger slot within a generous radius
    if (!bestSlot) {
      for (const slot of touchSlots) {
        if (usedSlots.has(slot)) continue;
        const d = dist(ptr.x, ptr.y, slot.x, slot.y);
        if (d < 160 && d < bestDist) {
          bestDist = d;
          bestSlot = slot;
        }
      }
    }

    // 3. Create a new slot for a newly placed finger
    if (!bestSlot) {
      bestSlot = {
        id: ptr.id !== null ? ptr.id : `slot_${nextSlotId++}`,
        x: ptr.x,
        y: ptr.y,
        px: ptr.x,
        py: ptr.y,
        smoothSpeed: 0,
        holdFrames: 0,
        stillFrames: 0,
        spotX: ptr.x,
        spotY: ptr.y,
        spotR: CONFIG.spotRadiusBase
      };
      touchSlots.push(bestSlot);
    }

    usedSlots.add(bestSlot);
    bestSlot.px = bestSlot.x;
    bestSlot.py = bestSlot.y;
    bestSlot.x = ptr.x;
    bestSlot.y = ptr.y;
    matched.push({ slot: bestSlot, isPressed: ptr.isPressed });
  }

  // Drop lifted fingers
  touchSlots = touchSlots.filter((slot) => usedSlots.has(slot));
  return matched;
}

function draw() {
  blendMode(BLEND);
  noStroke();
  fill(5, 8, 15, CONFIG.trailFade);
  rect(0, 0, width, height);

  const active = matchTouchSlots(getRawPointers());
  const touchCount = active.length;

  fadeSpotlightMask(touchCount > 0);

  for (const { slot, isPressed } of active) {
    const rawSpeed = dist(slot.x, slot.y, slot.px, slot.py);
    slot.smoothSpeed = lerp(slot.smoothSpeed, rawSpeed, 0.25);

    if (isPressed) {
      slot.holdFrames++;
    } else {
      slot.holdFrames = 0;
    }

    const stillness = 1 - constrain(slot.smoothSpeed / CONFIG.stillSpeedThreshold, 0, 1);
    if (stillness > 0.5) {
      slot.stillFrames++;
    } else {
      slot.stillFrames = max(0, slot.stillFrames - 3);
    }

    paintSpotlightForSlot(slot, isPressed, stillness);
    spawnStream(
      slot.x,
      slot.y,
      slot.px,
      slot.py,
      slot.holdFrames,
      isPressed,
      rawSpeed,
      touchCount
    );
  }

  drawSpotlightImage();

  // Subtle dark veil over the revealed image
  blendMode(BLEND);
  noStroke();
  const [r, g, b] = CONFIG.releaseDarkenColor;
  fill(r, g, b, CONFIG.releaseDarkenAlpha);
  rect(0, 0, width, height);

  // Additive bioluminescent particles
  blendMode(ADD);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.display();
    if (p.isDead()) particles.splice(i, 1);
  }
}

function fadeSpotlightMask(hasActivePointer) {
  if (!spotMask) return;
  const mctx = spotMask.drawingContext;
  const mult = hasActivePointer ? 1 : CONFIG.spotReleaseFadeMult;

  mctx.save();
  mctx.globalCompositeOperation = 'destination-out';
  const fadeAlpha = constrain(CONFIG.spotFadeSpeed * 0.05 * mult, 0, 1);
  mctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
  mctx.fillRect(0, 0, width, height);
  mctx.restore();
}

function paintSpotlightForSlot(slot, isPressed, stillness) {
  if (!spotMask) return;
  const mctx = spotMask.drawingContext;

  const stillRamp = constrain(slot.stillFrames / CONFIG.stillHoldRampFrames, 0, 1);
  const targetRadius = lerp(
    CONFIG.spotRadiusMoving,
    lerp(CONFIG.spotRadiusBase, CONFIG.spotRadiusStillMax, stillRamp),
    stillness
  );

  slot.spotX = lerp(slot.spotX, slot.x, 0.25);
  slot.spotY = lerp(slot.spotY, slot.y, 0.25);
  slot.spotR = lerp(slot.spotR, targetRadius, 0.08);

  const grad = mctx.createRadialGradient(
    slot.spotX,
    slot.spotY,
    slot.spotR * CONFIG.spotFeather * 0.2,
    slot.spotX,
    slot.spotY,
    slot.spotR
  );

  const boost = lerp(0.85, 1.45, stillness);
  const peakAlpha = (isPressed ? 0.38 : 0.18) * boost;

  grad.addColorStop(0, `rgba(255, 255, 255, ${min(peakAlpha, 0.95)})`);
  grad.addColorStop(
    CONFIG.spotFeather,
    `rgba(255, 255, 255, ${min(peakAlpha * 0.55, 0.9)})`
  );
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  mctx.save();
  mctx.globalCompositeOperation = 'lighter';
  mctx.fillStyle = grad;
  mctx.beginPath();
  mctx.arc(slot.spotX, slot.spotY, slot.spotR, 0, TWO_PI);
  mctx.fill();
  mctx.restore();
}

function drawSpotlightImage() {
  if (!img || !revealBuffer || !spotMask) return;

  const rctx = revealBuffer.drawingContext;
  rctx.save();
  rctx.globalCompositeOperation = 'source-over';
  rctx.clearRect(0, 0, width, height);

  rctx.drawImage(spotMask.canvas, 0, 0, width, height);
  rctx.globalCompositeOperation = 'source-in';
  rctx.drawImage(img.canvas, 0, 0, width, height);
  rctx.restore();

  blendMode(BLEND);
  tint(255, CONFIG.spotStrength * 100);
  image(revealBuffer, 0, 0);
  noTint();
}

function spawnStream(x, y, px, py, heldTime, isPressed, speed, touchCount) {
  const isHoldingStill = isPressed && speed < 2.5;

  let count = isHoldingStill
    ? (heldTime % 2 === 0 ? 4 : 1)
    : constrain(map(speed, 0, 45, 3, 14), 3, 14);

  if (!isPressed) {
    count = max(1, round(count * CONFIG.hoverSpawnScale));
  }
  if (touchCount >= 3) {
    count = max(1, round(count * CONFIG.multiTouchScale));
  }

  const holdGrowth = constrain(map(heldTime, 0, 180, 0, 1), 0, 1);

  for (let i = 0; i < count; i++) {
    let spawnX, spawnY, vx, vy;

    if (isHoldingStill) {
      const angle = random(TWO_PI);
      const radius = holdGrowth * 300;

      spawnX = x + cos(angle) * radius;
      spawnY = y + sin(angle) * radius;

      const outward = random(0.35, 1.05);
      const swirl = random(-0.22, 0.22);
      vx = cos(angle) * outward - sin(angle) * swirl;
      vy = sin(angle) * outward + cos(angle) * swirl;
    } else {
      const t = random(1);
      const spread = CONFIG.streamSpread * random(0.25, 1.15);
      const angle = random(TWO_PI);

      spawnX = lerp(px, x, t) + cos(angle) * spread;
      spawnY = lerp(py, y, t) + sin(angle) * spread;

      vx = (x - px) * 0.02 + random(-0.45, 0.45);
      vy = (y - py) * 0.02 + random(-0.45, 0.45);
    }

    particles.push(new Biolume(spawnX, spawnY, vx, vy, isHoldingStill));
  }

  if (particles.length > CONFIG.maxParticles) {
    particles.splice(0, particles.length - CONFIG.maxParticles);
  }
}


function touchStarted() {
  return false;
}

function touchMoved() {
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  prepareBuffers();
  blendMode(BLEND);
  background(5, 8, 15);
}

class Biolume {
  constructor(x, y, vx, vy, fromHold) {
    this.pos = createVector(x, y);
    this.vel = createVector(vx, vy);
    this.acc = createVector(0, 0);
    this.size = fromHold ? random(3, 11) : random(2.5, 9.5);
    this.life = 255;
    this.decay = fromHold ? random(0.8, 2.2) : random(1.1, 3.0);
    this.noiseOffset = random(1000);
  }

  update() {
    const angle =
      noise(
        this.pos.x * 0.0035,
        this.pos.y * 0.0035,
        frameCount * 0.005 + this.noiseOffset
      ) * TWO_PI * 2;

    this.acc.add(p5.Vector.fromAngle(angle).mult(CONFIG.driftSpeed));
    this.vel.add(this.acc);
    this.vel.mult(CONFIG.drag);
    this.pos.add(this.vel);
    this.acc.mult(0);
    this.life -= this.decay;
  }

  display() {
    if (!img || !img.pixels || img.pixels.length === 0) return;

    const ix = floor(constrain(this.pos.x, 0, width - 1));
    const iy = floor(constrain(this.pos.y, 0, height - 1));
    const idx = (ix + iy * width) * 4;

    const r = img.pixels[idx];
    const g = img.pixels[idx + 1];
    const b = img.pixels[idx + 2];

    if ((r + g + b) / 3 < CONFIG.minBrightness) return;

    const alpha1 = map(this.life, 0, 255, 0, 38);
    noStroke();
    fill(r, g, b, alpha1 * 0.22);
    ellipse(this.pos.x, this.pos.y, this.size * 5.2);

    fill(min(r + 60, 255), min(g + 60, 255), min(b + 60, 255), alpha1);
    ellipse(this.pos.x, this.pos.y, this.size);
  }

  isDead() {
    return this.life <= 0;
  }
}

function createSampleImage(w, h) {
  const pg = createGraphics(w, h);
  pg.pixelDensity(1);
  pg.background(0);
  pg.noStroke();
  for (let i = 0; i < 6; i++) {
    const cx = w / 2 + cos(i * 1.1) * min(w, h) * 0.16;
    const cy = h / 2 + sin(i * 1.3) * min(w, h) * 0.16;
    for (let rad = min(w, h) * 0.35; rad > 0; rad -= 12) {
      const inter = map(rad, 0, min(w, h) * 0.35, 1, 0);
      pg.fill(lerp(0, 30, inter), lerp(150, 255, inter), lerp(255, 180, inter), 35);
      pg.ellipse(cx, cy, rad, rad);
    }
  }
  return pg;
}