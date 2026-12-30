let frontImg;
let backImg;

const W = 1720;
const H = 900;
const SEGMENTS = 8;

// Customize fill colors per top and bottom triangle (one per segment/fold panel)
const topCapColors = [
  [235, 85, 55],
  [235, 85, 55],
  [16, 185, 129],
  [59, 130, 246],
  [139, 92, 246],
   [139, 92, 246],
  [20, 184, 166],
  [249, 115, 22],
];

const bottomCapColors = [
  [185, 55, 35],
  [185, 55, 35],
  [10, 135, 95],
  [37, 99, 235],
  [109, 62, 216],
    [109, 62, 216],
  [13, 138, 126],
  [194, 85, 12],
];

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  textureMode(NORMAL);
  noStroke();
  frontImg = await loadImage('front.png');
  backImg = await loadImage('back.png');
}

function draw() {
  background(20, 22, 28);
  orbitControl();

  let s = min(width / 2200, height / 1300);
  scale(s);

  let segW = W / SEGMENTS; // 215 per 1/8th slice
  let peakDepth = segW;    // 215 depth for standard 90-degree peaks
  let zOffset = -2;

  // 1. DRAW OPAQUE ACCORDION BACK FIRST
  push();
  texture(backImg);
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
    let botCol = bottomCapColors[i % bottomCapColors.length];

    if (!isDoubleFold) {
      let z0 = (i % 2 === 0 ? 0 : -peakDepth) + zOffset;
      let z1 = (i % 2 === 0 ? -peakDepth : 0) + zOffset;

      // Top triangle (y = -H/2)
      push();
      fill(topCol);
      beginShape(TRIANGLES);
      vertex(x0, -H / 2, 0);
      vertex(x1, -H / 2, 0);
      vertex(x1, -H / 2, z1);
      // If z0 is also recessed, include its apex on the fold edge
      if (abs(z0 - zOffset) > 0.01) {
        vertex(x0, -H / 2, 0);
        vertex(x1, -H / 2, z1);
        vertex(x0, -H / 2, z0);
      }
      endShape();
      pop();

      // Bottom triangle (y = H/2)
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

      // Top triangles for double fold (y = -H/2)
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

      // Bottom triangles for double fold (y = H/2)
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

  // 3. DRAW FRONT PANEL LAST (1720 x 900 at z = 0)
  push();
  let gl = drawingContext;
  gl.depthMask(false);

  texture(frontImg);
  beginShape(QUADS);
  vertex(-W / 2, -H / 2, 0, 0, 0);
  vertex(W / 2, -H / 2, 0, 1, 0);
  vertex(W / 2, H / 2, 0, 1, 1);
  vertex(-W / 2, H / 2, 0, 0, 1);
  endShape();

  gl.depthMask(true);
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}