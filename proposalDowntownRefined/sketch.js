let frontGfx;
let backGfx;

const W = 1720;
const H = 900;
const SEGMENTS = 8;
let svgOverlay = null;

const SVG_PATH = "overlay.svg"; // Replace with your SVG path or URL

// Customize fill colors per top and bottom triangle (one per segment/fold panel)
const topCapColors = [
  [255, 0, 25],    // Red (#ff0019)
  [255, 0, 25],    // Red (#ff0019)
  [41, 141, 112],  // Teal (#298d70)
  [141, 222, 93],  // Lime (#8dde5d)
  [2, 3, 209],     // Blue (#0203d1)
  [2, 3, 209],     // Blue (#0203d1)
  [47, 142, 221],  // Cyan (#2f8edd)
  [0, 0, 0],       // Black (#000000)
];

const backColors = [
  [141, 222, 93],  // Lime (#8dde5d)
  [141, 222, 93],  // Lime (#8dde5d)
  [41, 141, 112],  // Teal (#298d70)
  [41, 141, 112],  // Teal (#298d70)
  [255, 0, 25],    // Red (#ff0019)
  [0, 0, 0],       // Black (#000000)
  [47, 142, 221],  // Cyan (#2f8edd)
  [2, 3, 209],     // Blue (#0203d1)
 [41, 141, 112],  // Teal (#298d70)
  [41, 141, 112],  // Teal (#298d70)
  [255, 0, 25],    // Red (#ff0019)
  [255, 0, 25],    // Red (#ff0019)
  [141, 222, 93],  // Lime (#8dde5d)
  [41, 141, 112],  // Teal (#298d70)
  [47, 142, 221],  // Cyan (#2f8edd)
  [2, 3, 209],     // Blue (#0203d1)
];

const stripeColors = [
  [0, 0, 0],       // Black (#000000)
  [0, 0, 0],       // Black (#000000)
  [2, 3, 209],     // Blue (#0203d1)
  [2, 3, 209],     // Blue (#0203d1)
  [141, 222, 93],  // Lime (#8dde5d)
  [41, 141, 112],  // Teal (#298d70)
  [141, 222, 93],  // Lime (#8dde5d)
  [255, 0, 25],    // Red (#ff0019)
  [2, 3, 209],     // Blue (#0203d1)
  [2, 3, 209],     // Blue (#0203d1)
  [47, 142, 221],  // Cyan (#2f8edd)
  [47, 142, 221],  // Cyan (#2f8edd)
  [41, 141, 112],  // Teal (#298d70)
  [255, 0, 25],    // Red (#ff0019)
  [0, 0, 0],       // Black (#000000)
  [141, 222, 93],  // Lime (#8dde5d)
];

const frontColors = [
  [2, 3, 209],     // Blue (#0203d1)
  [41, 141, 112],  // Teal (#298d70)
  [255, 0, 25],    // Red (#ff0019)
  [0, 0, 0],       // Black (#000000)
  [47, 142, 221],  // Cyan (#2f8edd)
  [141, 222, 93],  // Lime (#8dde5d)
];

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  textureMode(NORMAL);
  noStroke();

  try {
    svgOverlay = await loadImage(SVG_PATH); //
  } catch (err) {
    console.warn("Failed to load SVG overlay:", SVG_PATH, err);
    svgOverlay = null;
  }

  frontGfx = createGraphics(W, H);
  backGfx = createGraphics(W, H);
  //frontGfx.pixelDensity(5);
 // backGfx.pixelDensity(5);
  drawBackTexture(backGfx);
  drawFrontTexture(frontGfx);
  getOpaquePercentage(frontGfx);
//  save(frontGfx,"frontNew.png");
//  save(backGfx,"backNew.png");
}

function draw() {
  background(220);
  orbitControl();

  let s = min(width / 2200, height / 1300);
  scale(s);

  let segW = W / SEGMENTS; // 215 per 1/8th slice
  let peakDepth = segW;    // 215 depth for standard 90-degree peaks
  let zOffset = -2;

  // 1. DRAW OPAQUE ACCORDION BACK FIRST (RED LINES ON WHITE BACKGROUND)
  push();
  texture(backGfx);
  beginShape(QUADS);

  for (let i = 0; i < SEGMENTS; i++) {
    let x0 = -W / 2 + i * segW;
    let x1 = x0 + segW;

    let u0 = i / SEGMENTS;
    let u1 = (i + 1) / SEGMENTS;

    let peakIndex = floor(i / 2);
    let isDoubleFold = (peakIndex === 1 || peakIndex === 3);

    if (!isDoubleFold) {
      let z0 = (i % 2 === 0 ? 0 : -peakDepth) + zOffset;
      let z1 = (i % 2 === 0 ? -peakDepth : 0) + zOffset;

      vertex(x0, -H / 2, z0, u0, 0);
      vertex(x1, -H / 2, z1, u1, 0);
      vertex(x1, H / 2, z1, u1, 1);
      vertex(x0, H / 2, z0, u0, 1);
    } else {
      let xMid = (x0 + x1) / 2;
      let uMid = (u0 + u1) / 2;
      let halfDepth = segW / 2;

      let z0 = 0 + zOffset;
      let zMid = -halfDepth + zOffset;
      let z1 = 0 + zOffset;

      vertex(x0, -H / 2, z0, u0, 0);
      vertex(xMid, -H / 2, zMid, uMid, 0);
      vertex(xMid, H / 2, zMid, uMid, 1);
      vertex(x0, H / 2, z0, u0, 1);

      vertex(xMid, -H / 2, zMid, uMid, 0);
      vertex(x1, -H / 2, z1, u1, 0);
      vertex(x1, H / 2, z1, u1, 1);
      vertex(xMid, H / 2, zMid, uMid, 1);
    }
  }

  endShape();
  pop();

  // 2. DRAW TOP AND BOTTOM END-CAP TRIANGLES BETWEEN FRONT PLANE (z = 0) AND FOLDS
  for (let i = 0; i < SEGMENTS; i++) {
    let x0 = -W / 2 + i * segW;
    let x1 = x0 + segW;

    let peakIndex = floor(i / 2);
    let isDoubleFold = (peakIndex === 1 || peakIndex === 3);

    let topCol = topCapColors[i % topCapColors.length];
    let botCol = topCapColors[i % topCapColors.length];

    if (!isDoubleFold) {
      let z0 = (i % 2 === 0 ? 0 : -peakDepth) + zOffset;
      let z1 = (i % 2 === 0 ? -peakDepth : 0) + zOffset;

      push();
      fill(topCol);
      beginShape(TRIANGLES);
      vertex(x0, -H / 2, 0);
      vertex(x1, -H / 2, 0);
      vertex(x1, -H / 2, z1);
      if (abs(z0 - zOffset) > 0.01) {
        vertex(x0, -H / 2, 0);
        vertex(x1, -H / 2, z1);
        vertex(x0, -H / 2, z0);
      }
      endShape();
      pop();

      push();
      fill(botCol);
      beginShape(TRIANGLES);
      vertex(x0, H / 2, 0);
      vertex(x1, H / 2, z1);
      vertex(x1, H / 2, 0);
      if (abs(z0 - zOffset) > 0.01) {
        vertex(x0, H / 2, 0);
        vertex(x0, H / 2, z0);
        vertex(x1, H / 2, z1);
      }
      endShape();
      pop();
    } else {
      let xMid = (x0 + x1) / 2;
      let halfDepth = segW / 2;
      let zMid = -halfDepth + zOffset;

      push();
      fill(topCol);
      beginShape(TRIANGLES);
      vertex(x0, -H / 2, 0);
      vertex(xMid, -H / 2, 0);
      vertex(xMid, -H / 2, zMid);

      vertex(xMid, -H / 2, 0);
      vertex(x1, -H / 2, 0);
      vertex(xMid, -H / 2, zMid);
      endShape();
      pop();

      push();
      fill(botCol);
      beginShape(TRIANGLES);
      vertex(x0, H / 2, 0);
      vertex(xMid, H / 2, zMid);
      vertex(xMid, H / 2, 0);

      vertex(xMid, H / 2, 0);
      vertex(xMid, H / 2, zMid);
      vertex(x1, H / 2, 0);
      endShape();
      pop();
    }
  }

  // 3. DRAW TRANSPARENT FRONT PANEL LAST (1720 x 900 at z = 0) WITH BLUE LINES
  push();
  let gl = drawingContext;
  gl.depthMask(false);

  texture(frontGfx);
  beginShape(QUADS);
  vertex(-W / 2, -H / 2, 0, 0, 0);
  vertex(W / 2, -H / 2, 0, 1, 0);
  vertex(W / 2, H / 2, 0, 1, 1);
  vertex(-W / 2, H / 2, 0, 0, 1);
  endShape();


 

  gl.depthMask(true);
  pop();

  push();
  translate(0,0,0.5);
    texture(svgOverlay);
    rect(-754,350,280*0.85,100*0.85);
  pop();
}

// Back texture: opaque white background with red wave curves mapped across 8 folds
function drawBackTexture(pg) {
  const refW = W / 2;
  const refH = H / 2;
  const sx = pg.width / refW;
  const sy = pg.height / refH;

  pg.background(255);
  pg.noStroke();
  for (let x = 0; x < 16; x += 1) {
    pg.fill(backColors[x]);
    pg.rect(x * W / 16, 0, W / 16, H * 2);
  }
  pg.noFill();
  pg.strokeWeight(2);

  for (let x = 0; x < refW; x += 2) {
    pg.beginShape();
    pg.stroke(stripeColors[floor(x / refW * 16)]);
    for (let y = 0; y <= refH; y += 2) {
      let r = calcR(x, y, refW);
      pg.vertex((x - r) * sx, y * sy);
    }
    pg.endShape();
  }
}

// Front texture: transparent background, drawing lines only when -2 <= r <= 2
function drawFrontTexture(pg) {
  pg.clear();
  pg.noFill();

  const refW = W / 2;
  const refH = H / 2;
  const sx = pg.width / refW;
  const sy = pg.height / refH;

  for (let x = 0; x < refW; x += 2) {
    let shapeOpen = false;

    for (let y = 0; y <= refH; y += .2) {
      let r = calcR(x, y, refW);
 

      let px = null;
      let py = y * sy;
      let col = null;
      let weight = 2;

      if (x < 5 * refW / 16 && x > 4 * refW / 16) {
        col = frontColors[1];
        weight = 3;
        px = map(x + r, 4 * refW / 16, 5 * refW / 16, 4 * refW / 16, 6 * refW / 16) * sx;
      } else if (x < 10 * refW / 16 && x > 8 * refW / 16) {
        col = frontColors[3];
        weight = 3;
        px = map(x + r, 8 * refW / 16, 10 * refW / 16, 8 * refW / 16, 12 * refW / 16) * sx;
      } else if (x < 15 * refW / 16 && x > 14 * refW / 16) {
        col = frontColors[5];
        weight = 3;
        px = map(x + r, 14 * refW / 16, 15 * refW / 16, 14 * refW / 16, 16 * refW / 16) * sx;
      } else if (x < 4 * refW / 16 && x > 0 * refW / 16) {
        col = frontColors[0];
        weight = 1.75;
        px = (x+r) * sx;
      } else if (x < 8 * refW / 16 && x > 6 * refW / 16) {
        col = frontColors[2];
        weight = 1.75;
        px = (x+r) * sx;
      } else if (x < 14 * refW / 16 && x > 12 * refW / 16) {
        col = frontColors[4];
        weight = 1.75;
        px = (x+r) * sx;
      }

           let inRange = !(r >= -1 && r <= 1) || weight==3;

      if (!inRange) {
        if (shapeOpen) {
          pg.endShape();
          shapeOpen = false;
        }
        continue;
      }

      if (px !== null && col !== null) {
        if (!shapeOpen) {
          pg.stroke(col);
          pg.strokeWeight(weight);
          pg.beginShape();
          shapeOpen = true;
        }
        pg.vertex(px, py);
      } else if (shapeOpen) {
        pg.endShape();
        shapeOpen = false;
      }
      if (x>50&x<170 && y > 790/2 ) {
        break;
      }
    }

    if (shapeOpen) {
      pg.endShape();
      shapeOpen = false;
    }
  }

  

}

function calcR(x, y, refW) {
  let a = 0.75;
  let b = 5.75;
  let b1 = map(x, 0, refW, 2.5, 2.5);
  let r = a * 3 * sin(radians(y * 5 / 4 * b1 + x * 39 / 79 * b1 + 0))
      * sin(radians(y * 0 / 9 * b1 + x * 12 / 9 * b1 + 0))
      + a * 4 * sin(radians(y * 1 / 14 * b + x * 0 / 22 * b + 0))
      * sin(radians(y * 0 / 9 * b + x * 58 / 200 * b + 0))
      * sin(radians(y * -8 / 46 * b + x * 11 / 97 * b + 250));
  return r;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function getOpaquePercentage(pg) {
  if (!pg || typeof pg.loadPixels !== "function") {
    console.warn("getOpaquePercentage received an invalid graphics buffer:", pg);
    return 0;
  }

  pg.loadPixels();
  let alphaSum = 0;
  const totalBackingPixels = pg.pixels.length / 4;

  for (let i = 3; i < pg.pixels.length; i += 4) {
    alphaSum += pg.pixels[i] / 255;
  }

  const pct = (alphaSum / totalBackingPixels) * 100;
  console.log(`Opaque coverage: ${pct.toFixed(2)}%`);
  return pct;
}