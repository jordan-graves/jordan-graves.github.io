let frontGfx;
let backGfx;

const W = 1720;
const H = 900;
const SEGMENTS = 8;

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
[0, 0, 0],       // Black (#000000)
[0, 0, 0],       // Black (#000000)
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



function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  textureMode(NORMAL);
  noStroke();

  frontGfx = createGraphics(W, H);
  backGfx = createGraphics(W, H);

  drawBackTexture(backGfx);
  drawFrontTexture(frontGfx);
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
}

// Back texture: opaque white background with red wave curves mapped across 8 folds
function drawBackTexture(pg) {

    // Sample in reference 860x450 space and scale to pg.width x pg.height (1720x900)
  const refW = W / 2;
  const refH = H / 2;
  const sx = pg.width / refW;
  const sy = pg.height / refH;

  pg.background(255);
pg.noStroke();
  for (let x = 0; x < 16; x += 1) {
    pg.fill(backColors[x]);
    pg.rect(x*W/16,0,W/16,H*2);
  }
  pg.noFill();
  
  pg.strokeWeight(2);



  for (let x = 0; x < refW; x += 2) {
    pg.beginShape();
    pg.stroke(stripeColors[floor(x/refW*16)]);
    for (let y = 0; y <= refH; y += 2) {
      let r = calcR(x, y, refW);
      pg.vertex((x - r) * sx, y * sy);
    }
    pg.endShape();
  }
}

// Front texture: transparent background so red accordion folds show through, with blue curves
function drawFrontTexture(pg) {
  pg.clear();
  pg.noFill();



  const refW = W / 2;
  const refH = H / 2;
  const sx = pg.width / refW;
  const sy = pg.height / refH;

  for (let x = 0; x < refW; x += 2) {
    pg.beginShape();
    for (let y = 0; y <= refH; y += 2) {
      let r = calcR(x, y, refW);

 

      if (x < 5 * refW / 16 && x > 4 * refW / 16) {
          pg.stroke(frontColors[1]);
          pg.strokeWeight(4);
        let x1 = map(x + r, 4 * refW / 16, 5 * refW / 16, 4 * refW / 16, 6 * refW / 16);
        pg.vertex(x1 * sx, y * sy);
      } else     if (x < 10 * refW / 16 && x > 8 * refW / 16) {
          pg.stroke(frontColors[3]);
          pg.strokeWeight(4);
        let x1 = map(x + r, 8 * refW / 16, 10 * refW / 16, 8 * refW / 16, 12 * refW / 16);
        pg.vertex(x1 * sx, y * sy);
      } else if (x < 15 * refW / 16 && x > 14 * refW / 16) {
          pg.stroke(frontColors[5]);
          pg.strokeWeight(4);
        let x1 = map(x + r, 14 * refW / 16, 15 * refW / 16, 14 * refW / 16, 16 * refW / 16);
        pg.vertex(x1 * sx, y * sy);
      }

    //   if (x < 5 * refW / 8 && x > 4 * refW / 8) {
    //       pg.stroke(0, 0, 255);
    //       pg.strokeWeight(4);
    //     let x1 = map(x + r, 4 * refW / 8, 5 * refW / 8, 4 * refW / 8, 6 * refW / 8);
    //     pg.vertex(x1 * sx, y * sy);
    //   }

    //   if (x < 7 * refW / 8 && x > 6 * refW / 8) {
    //       pg.stroke(0, 0, 255);
    //       pg.strokeWeight(4);
    //     let x1 = map(x + r, 6 * refW / 8, 7 * refW / 8, 6 * refW / 8, 8 * refW / 8);
    //     pg.vertex(x1 * sx, y * sy);
    //   }
    // }

         else if (x < 4 * refW / 16 && x > 0 * refW / 16) {

          pg.stroke(frontColors[0]);
          pg.strokeWeight(2);
          pg.vertex(x * sx, y * sy);
      } else if (x < 8 * refW / 16 && x > 6 * refW / 16) {

          pg.stroke(frontColors[2]);
          pg.strokeWeight(2);
          pg.vertex(x * sx, y * sy);
      } else if (x < 14 * refW / 16 && x > 12 * refW / 16) {

          pg.stroke(frontColors[4]);
          pg.strokeWeight(2);
          pg.vertex(x * sx, y * sy);
      }
    }
    pg.endShape();
  }

  pg.stroke(0);
  pg.strokeWeight(10);
  pg.rect(5,5,W/4-5,H-5);
      pg.rect(5+1/4*W,5,2*W/4-5,H-5);
    pg.rect(5+3/4*W,5,W/4-5,H-5);
}

function calcR(x, y, refW) {
  let a = 0.75;
  let b = 5.75;
  let b1 = map(x, 0, refW, 2.5, 2.5);
  let r = a*3*sin(radians(y*5/4*b1+x*39/79*b1+0))
      *sin(radians(y*0/9*b1+x*12/9*b1+0))
      +a*4*sin(radians(y*1/14*b+x*0/22*b+0))
      *sin(radians(y*0/9*b+x*58/200*b+0))
      *sin(radians(y*-8/46*b+x*11/97*b+250));
  return r;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}