// F06. Coordinates are in the original 768 × 1024 drawing.
// The grip is a single bone. Rotation and foreshortening share the same wrist.
function drawCards(c, im, f, mesh) {
  const frame = Math.max(332, Math.min(371, f));
  const ramp = (lo, hi, v) => {
    const u = Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
    return u * u * (3 - 2 * u);
  };
  function curve(keys, delay = 0) {
    const t = frame - delay;
    let i = 1;
    while (i < keys.length - 1 && t > keys[i][0]) i++;
    const [l, a] = keys[i - 1], [r, b] = keys[i];
    return a + (b - a) * ramp(l, r, t);
  }

  // Card edges, then the outside contour of the index, middle and ring fingers.
  // The forearm joins the original cuff well below the moving wrist.
  const gripPath = `M 63 349.5 L 92.6 330.3 99 345 97 327.6 131 319.3
    134.2 334 134.8 318.8 170.5 319.4 169.1 346 177.4 321.2 211 332.2
    175.8 428.2 Q 185.8 428.1 181.7 435.3 Q 178.4 441.8 171.1 441.4
    L 165.9 457.8 171.9 459.7 186.6 483.2 Q 189.2 488.4 182.1 488.6
    Q 176.3 488 169.9 481.4 L 177.4 494 Q 178.8 496 176.4 516.8
    Q 174.8 521.6 168.9 515.7 Q 170 521 169.5 523 Q 180.5 553 176.9 567.2
    C 171.2 591 171.1 618 173.5 645 L 129.2 645
    C 133.3 597 126.6 574 123 571 L 78 489 106.9 450 Z`;

  function separate() {
    function layer() {
      const el = document.createElement('canvas');
      el.width = im.width;
      el.height = im.height;
      return el.getContext('2d');
    }
    const body = layer(), grip = layer();
    grip.clip(new Path2D(gripPath));
    grip.drawImage(im, 0, 0);
    body.drawImage(im, 0, 0);
    body.globalCompositeOperation = 'destination-out';
    body.fill(new Path2D(`M 0 313 L 130 313 135 317 181 317 213 331 182 418
      188 456 191 492 180 508 180 576 173 620 173 641 130 641 123 583 0 580 Z`));
    body.globalCompositeOperation = 'source-over';
    const fill = (p, color) => {
      body.fillStyle = color;
      body.fill(new Path2D(p));
    };
    const line = (p, color, width = 0.9) => {
      body.lineWidth = width;
      body.strokeStyle = color;
      body.stroke(new Path2D(p));
    };

    // Complete the locks that disappear behind the four swatches.
    const hair = body.createLinearGradient(148, 314, 178, 436);
    hair.addColorStop(0, '#f0e4d9');
    hair.addColorStop(1, '#e1d3c5');
    fill(`M 151 315 Q 166 316 191 316 L 215 330 203 367 198 391
      Q 197 415 205 429 Q 188 414 182 398 Q 182 412 193 428
      Q 167 414 160 379 Q 159 390 163 402 Q 143 373 151 315`, hair);
    fill('M 122 311 Q 122 352 143 370 Q 126 344 124 311 Z', '#eee2d5');
    line(`M 121.8 311 Q 122 352 143 370 M 151 315 Q 143 373 163 402
      Q 159 390 160 379 Q 167 414 193 428 Q 182 412 182 398
      Q 188 414 205 429 M 158 314 Q 154 368 172 396 M 166 325
      Q 166 382 183 410 M 182 314 Q 181 366 191 396
      M 193 320 Q 191 359 200 392`, '#77675fa8');
    // Reconstruct the shoulder and sleeve under the hand.
    fill(`M 110 627 Q 129 562 155 514 Q 178 475 194 466 L 199 529
      L 185 580 178 641 128 641 127 596 Z`, '#7d8796');
    line('M 113 616 Q 129 560 155 514 Q 178 475 194 466', '#434658');
    line('M 124 610 Q 141 562 158 543 M 158 543 Q 167 558 190 569', '#545869a6');
    return { im, body: body.canvas, grip: grip.canvas };
  }
  if (drawCards.layers?.im !== im) drawCards.layers = separate();
  const { body, grip } = drawCards.layers;

  // Small anticipation, open the fan towards camera, then settle on 黑.
  const lift = curve([[332, 25], [337, 31], [350, -25], [358, -15], [368, -18]]);
  const reach = curve([[332, 10], [338, 16], [352, -22], [362, -13], [370, -15]]);
  const roll = curve([[332, 7], [338, 11], [353, -10], [361, -3], [369, -5]]) * Math.PI / 180;
  const yaw = curve([[332, .72], [336, .65], [351, 1.02], [360, .985], [368, 1]]);
  const nod = [[332, 3], [340, 5.5], [356, -5.5], [365, -3.5], [369, -4]];
  const tilt = curve(nod) * Math.PI / 180;
  const loose = curve(nod, 4) - curve(nod);
  const chin = curve([[332, 8], [340, 13], [355, -15], [363, -8], [370, -10]]);
  const smile = curve([[332, -.75], [341, -.9], [357, 1], [368, .78]]);
  const earrings = curve([[332, 0], [340, -2], [353, 5], [363, -2], [371, 1]]);
  const breath = curve([[332, -7], [340, -9], [358, 11], [369, 8]]);
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
  const cosR = Math.cos(roll), sinR = Math.sin(roll);
  function jacket(x, y) {
    const arm = (1 - ramp(172, 350, x)) * ramp(470, 620, y) * (1 - ramp(739, 955, y));
    const spine = (1 - ramp(440, 970, y)) * (1 - arm);
    return [x + reach * .46 * arm + breath * spine, y + lift * .65 * arm + chin * .39 * spine];
  }
  function face(x, y) {
    const torso = jacket(x, y);
    if (y > 502) return torso;
    const head = 1 - ramp(413, 502, y);
    const lock = ramp(445, 590, x) * ramp(90, 341, y);
    const pendant = ramp(310, 340, y) * (1 - ramp(357, 373, y))
      * ramp(383, 398, x) * (1 - ramp(431, 447, x));
    const corner = Math.max(0, 1 - ((x - 311) / 32) ** 2 - ((y - 332) / 23) ** 2);
    const dx = x - 357 + corner ** 2 * smile * 3 + earrings * pendant;
    const dy = y - 417 - corner ** 2 * smile * 3.6;
    const tx = 357 + breath + dx * cosT - dy * sinT + lock * loose * 1.35;
    const ty = 417 + chin + dy * cosT + dx * sinT + lock * loose * 1.55;
    return [torso[0] + head * (tx - torso[0]), torso[1] + head * (ty - torso[1])];
  }
  function hold(x, y) {
    const arm = jacket(x, y);
    const wrist = 1 - ramp(547, 635, y);
    const dx = (x - 151) * (1 + (yaw - 1) * (1 - ramp(421, 557, y)));
    const dy = y - 570;
    const tx = 151 + reach + dx * cosR - dy * sinR;
    const ty = 570 + lift + dy * cosR + dx * sinR;
    return [arm[0] + wrist * (tx - arm[0]), arm[1] + wrist * (ty - arm[1])];
  }
  mesh(body, face, 5);
  markRapLayer('头发、脸和上身');
  mesh(grip, hold, 5);
  markRapLayer('翻腕与色卡');
}
