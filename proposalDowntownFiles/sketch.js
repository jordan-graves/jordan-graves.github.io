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
  createCanvas(W, H, SVG);

  noStroke();


  //frontGfx.pixelDensity(5);
 // backGfx.pixelDensity(5);
  drawBackTexture(backGfx);
  save("back.svg");
  drawFrontTexture(frontGfx);
    save("front.svg");
  drawFrontTextureMask(frontGfx);
save("frontmask.png");
//  save(frontGfx,"frontNew.png");
//  save(backGfx,"backNew.png");
}

function draw() {
 // background(220);




  let segW = W / SEGMENTS; // 215 per 1/8th slice
  let peakDepth = segW;    // 215 depth for standard 90-degree peaks
  let zOffset = -2;




  //image(backGfx,0,0,W,H);
  // image(frontGfx,0,0,W,H);



}

// Back texture: opaque white background with red wave curves mapped across 8 folds
function drawBackTexture(pg) {
  const refW = W / 2;
  const refH = H / 2;
  const sx =  width / refW;
  const sy =  height / refH;

  background(255);
   noStroke();
  for (let x = 0; x < 16; x += 1) {
     fill(backColors[x]);
     rect(x * W / 16, 0, W / 16, H * 2);
  }
   noFill();
   strokeWeight(2);


  for (let x = 0; x < refW+50; x += 2) {
     beginShape();
     stroke(stripeColors[floor(x / refW * 16)]);
    for (let y = 0; y <= refH; y += 2) {
      let r = calcR(x, y, refW);
       curveVertex((x - r) * sx, y * sy);
    }
     endShape();
  }
}

// Front texture: transparent background, drawing lines only when -2 <= r <= 2
function drawFrontTexture(pg) {
  clear();
   noFill();

  const refW = W / 2;
  const refH = H / 2;
  const sx =  width / refW;
  const sy =  height / refH;

  for (let x = 0; x < refW; x += 2) {
    let shapeOpen = false;

    for (let y = 0; y <= refH; y += .2) {
      let r = calcR(x, y, refW);
 

      let px = null;
      let py = y * sy;
      let col = null;
      let weight = 2;
let f = 3;
      if (x <= 5 * refW / 16+f && x > 4 * refW / 16) {
        col = frontColors[1];
        weight = 3;
        px = map(x + r, 4 * refW / 16, 5 * refW / 16, 4 * refW / 16, 6 * refW / 16) * sx;
      } else if (x <= 10 * refW / 16+f && x > 8 * refW / 16) {
        col = frontColors[3];
        weight = 3;
        px = map(x + r, 8 * refW / 16, 10 * refW / 16, 8 * refW / 16, 12 * refW / 16) * sx;
      } else if (x <= 15 * refW / 16+f && x > 14 * refW / 16) {
        col = frontColors[5];
        weight = 3;
        px = map(x + r, 14 * refW / 16, 15 * refW / 16, 14 * refW / 16, 16 * refW / 16) * sx;
      } else if (x <= 4 * refW / 16 && x > 0 * refW / 16) {
        col = frontColors[0];
        weight = 1.75;
        px = (x+r) * sx;
      } else if (x <= 8 * refW / 16 && x > 6 * refW / 16) {
        col = frontColors[2];
        weight = 1.75;
        px = (x+r) * sx;
      } else if (x <= 14 * refW / 16 && x > 12 * refW / 16) {
        col = frontColors[4];
        weight = 1.75;
        px = (x+r) * sx;
      }

           let inRange = !(r >= -1 && r <= 1) || weight==3;
inRange = true;
      if (!inRange) {
        if (shapeOpen) {
           endShape();
          shapeOpen = false;
        }
        continue;
      }

      if (px !== null && col !== null) {
        if (!shapeOpen) {
           stroke(col);
           strokeWeight(weight);
           beginShape();
          shapeOpen = true;
        }
         curveVertex(px, py);
      } else if (shapeOpen) {
         endShape();
        shapeOpen = false;
      }
    }

    if (shapeOpen) {
       endShape();
      shapeOpen = false;
    }
  }
}

function drawFrontTextureMask(pg) {
  clear();
  noStroke();
fill(0);
  const refW = W / 2;
  const refH = H / 2;
  const sx =  width / refW;
  const sy =  height / refH;

  for (let x = 0; x < refW; x += .5) {
    let shapeOpen = false;

    for (let y = 0; y <= refH; y += .5) {
      let r = calcR(x, y, refW);
 


           let inRange = !(r >= -1 && r <= 1);

           if (inRange) {
            rect((x+r)*2,(y)*2,1+abs(r),1);
           }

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

