const rings = [
  {
    color: "#034484",
    weight: 13,
    commands: [
      ["M", 176.479, 97],
      ["C", 227.005, 97.164, 272.675, 135.616, 272.5, 189.979],
      ["C", 272.324, 244.465, 223.915, 286.164, 173.521, 286],
      ["C", 122.838, 285.836, 74.3255, 246.242, 74.5, 192.021],
      ["C", 74.6745, 137.833, 125.76, 96.8355, 176.479, 97],
    ],
  },
  {
    color: "#46225F",
    weight: 10,
    commands: [
      ["M", 198.935, 64.4524],
      ["C", 271.657, 64.6883, 329.166, 120.169, 328.932, 192.936],
      ["C", 328.698, 265.552, 267.829, 320.689, 194.948, 320.453],
      ["C", 122.203, 320.217, 63.199, 263.69, 63.433, 190.945],
      ["C", 63.6662, 118.446, 125.929, 64.2157, 198.935, 64.4524],
    ],
  },
  {
    color: "#FB4D10",
    weight: 12,
    commands: [
      ["M", 182.981, 92.5],
      ["C", 247.121, 92.7081, 299.713, 138.213, 299.5, 204.48],
      ["C", 299.287, 270.664, 244.751, 316.208, 180.519, 316],
      ["C", 116.782, 315.793, 63.7856, 264.673, 63.9999, 198.02],
      ["C", 64.2116, 132.23, 118.299, 92.2902, 182.981, 92.5],
    ],
  },
  {
    color: "#2F7F42",
    weight: 16,
    commands: [
      ["M", 190.255, 110.283],
      ["C", 233.22, 110.42, 273.927, 144.559, 273.781, 189.258],
      ["C", 273.634, 233.814, 231.931, 267.421, 188.806, 267.283],
      ["C", 146.443, 267.148, 110.132, 233.479, 110.28, 188.216],
      ["C", 110.428, 143.136, 147.701, 110.148, 190.255, 110.283],
    ],
  },
  {
    color: "#D61C21",
    weight: 21,
    commands: [
      ["M", 177.753, 138.75],
      ["C", 199.647, 140.877, 215.024, 148.809, 224.944, 159.742],
      ["C", 234.961, 170.782, 240.292, 185.85, 240.234, 203.713],
      ["C", 240.18, 220.132, 232.121, 235.077, 219.457, 246.132],
      ["C", 206.734, 257.238, 190.021, 263.799, 174.101, 263.748],
      ["C", 142.141, 263.646, 111.623, 235.592, 111.733, 201.783],
      ["C", 111.844, 168.03, 140.452, 138.998, 177.753, 138.75],
    ],
  },
  {
    color: "#FD7D0E",
    weight: 30,
    commands: [
      ["M", 194.68, 142.206],
      ["C", 224.579, 144.35, 240.079, 165.163, 240, 188.783],
      ["C", 239.927, 210.635, 218.138, 232.288, 191.235, 232.203],
      ["C", 180.882, 232.171, 169.689, 227.327, 160.967, 218.914],
      ["C", 152.289, 210.544, 147.152, 199.715, 147.188, 188.882],
      ["C", 147.264, 165.956, 169.177, 142.514, 194.68, 142.206],
    ],
  },
];

let hitLayer;
let overlapLayer;
let selectedRing = null;
let offsetX = 0;
let offsetY = 0;

function setup() {
  createCanvas(400, 400);
  pixelDensity(1);
  cursor("grab");

  rings.forEach((ring) => {
    ring.x = 0;
    ring.y = 0;
  });

  hitLayer = createGraphics(width, height);
  overlapLayer = createGraphics(width, height);
  hitLayer.pixelDensity(1);
  overlapLayer.pixelDensity(1);
}

function draw() {
  background(255);

  for (const ring of rings) {
    drawRing(this, ring, ring.color);
  }

  drawOverlaps();

  noFill();
  stroke(0);
  strokeWeight(1);
  rect(0.5, 0.5, 399, 399);
}

function mousePressed() {
  selectedRing = findRingAt(mouseX, mouseY);

  if (selectedRing) {
    offsetX = mouseX - selectedRing.x;
    offsetY = mouseY - selectedRing.y;
    cursor("grabbing");
  }
}

function mouseDragged() {
  if (selectedRing) {
    selectedRing.x = mouseX - offsetX;
    selectedRing.y = mouseY - offsetY;
  }
}

function mouseReleased() {
  selectedRing = null;
  cursor("grab");
}

function findRingAt(x, y) {
  if (x < 0 || x >= width || y < 0 || y >= height) {
    return -1;
  }

  for (let i = rings.length - 1; i >= 0; i--) {
    hitLayer.clear();
    drawRing(hitLayer, rings[i], "#000");
    hitLayer.loadPixels();

    const pixelIndex = 4 * (floor(y) * width + floor(x));
    if (hitLayer.pixels[pixelIndex + 3] > 0) {
      return rings[i];
    }
  }

  return null;
}

function drawOverlaps() {
  for (let i = 0; i < rings.length; i++) {
    for (let j = i + 1; j < rings.length; j++) {
      overlapLayer.clear();
      drawRing(overlapLayer, rings[i], "#000");
      overlapLayer.drawingContext.globalCompositeOperation = "source-in";
      drawRing(overlapLayer, rings[j], "#000");
      overlapLayer.drawingContext.globalCompositeOperation = "source-over";
      image(overlapLayer, 0, 0);
    }
  }
}

function drawRing(target, ring, colorValue) {
  target.push();
  target.translate(ring.x, ring.y);
  target.noFill();
  target.stroke(colorValue);
  target.strokeWeight(ring.weight);
  target.strokeJoin(ROUND);
  target.strokeCap(ROUND);
  target.beginShape();

  for (const command of ring.commands) {
    if (command[0] === "M") {
      target.vertex(command[1], command[2]);
    } else {
      target.bezierVertex(
        command[1],
        command[2],
        command[3],
        command[4],
        command[5],
        command[6]
      );
    }
  }

  target.endShape(CLOSE);
  target.pop();
}
