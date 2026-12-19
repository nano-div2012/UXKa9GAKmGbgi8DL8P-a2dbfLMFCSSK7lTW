export type Options = { quality: string; reduced: boolean };
const { sin, abs, PI } = Math;
function resident(
  x: number,
  y: number,
  h: number,
  route: number[],
  wait: number,
) {
  return {
    x,
    y,
    baseY: y,
    h,
    route,
    wait,
    index: 0,
    dir: 1,
    step: 0,
    reaction: 0,
  };
}
export function town(
  canvas: HTMLCanvasElement,
  options: () => Options,
  ring: () => void,
  fail: () => void,
) {
  const c = canvas.getContext("2d")!,
    images = ["town.webp", "girl.webp", "boy.webp", "cat.webp", "walk.webp"].map(
      (src) => {
        const i = new Image();
        i.src = "/" + src;
        return i;
      },
    );
  const [street, girl, boy, cat, walk] = images;
  const actors = [
    resident(433, 379, 89, [528, 403, 403, 335, 402], 5),
    resident(688, 363, 78, [620, 736, 652, 694], 8),
    resident(562, 409, 44, [470, 362, 525, 650], 6.5),
  ];
  let staticFrame = false,
    frame = 0,
    disposed = false,
    clock = 0,
    last = 0,
    door = 0,
    shop = 0,
    slow = 0,
    autoLow = false;
  const heart = new Path2D("M0 7 C-20 -6 -4 -13 0 -5 C4 -13 20 -6 0 7");
  function glow(x: number, y: number, r: number, alpha: number) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,210,98,${alpha})`);
    g.addColorStop(1, "rgba(255,183,60,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function love(x: number, y: number, time: number) {
    if (time <= 0) return;
    c.save();
    c.translate(x, y - (options().reduced ? 0 : 14 * (1.5 - time)));
    c.globalAlpha = Math.min(1, time * 3);
    c.lineWidth = 2;
    c.strokeStyle = "#fff9da";
    c.fillStyle = "#ff595d";
    c.stroke(heart);
    c.fill(heart);
    c.restore();
  }
  // Sample feathered regions from the painting so only foliage and cloud layers move.
  function layer(
    x: number,
    y: number,
    w: number,
    h: number,
    amount: number,
    period: number,
  ) {
    const part = document.createElement("canvas");
    part.width = w * 3;
    part.height = h * 3;
    const p = part.getContext("2d")!;
    p.scale(3, 3);
    p.drawImage(street, -x, -y, 800, 450);
    p.globalCompositeOperation = "destination-in";
    p.scale(w, h);
    const g = p.createRadialGradient(0.5, 0.5, 0.32, 0.5, 0.5, 0.51);
    g.addColorStop(0, "black");
    g.addColorStop(1, "transparent");
    p.fillStyle = g;
    p.fillRect(0, 0, 1, 1);
    return () => {
      const a = sin(clock * period + x) * amount;
      c.drawImage(part, x + a, y + a * 0.18, w, h);
    };
  }
  let layers: (() => void)[] = [];
  function environment(low: boolean) {
    c.drawImage(street, 0, 0, 800, 450);
    if (!options().reduced) {
      layers.forEach((draw, i) => {
        if (!low || i < 4) draw();
      });
      for (let i = 0; i < 3; i++) {
        const x = ((clock * 28) % 680) - 65 - i * 14,
          y = 30 + sin(clock + i) * 3 + i * 6;
        if (x < 0 || x > 349) continue;
        c.strokeStyle = `rgba(79,83,88,${Math.min(0.75, (349 - x) / 30)})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(x - 5, y + sin(clock * 6 + i) * 3);
        c.quadraticCurveTo(x - 2, y - 2, x, y + 2);
        c.quadraticCurveTo(x + 2, y - 2, x + 5, y + sin(clock * 6 + i) * 3);
        c.stroke();
      }
      for (let j = 0; j < (low ? 4 : 12); j++) {
        const y = ((clock * (9 + (j % 6)) + j * 91) % 500) - 30,
          x = (j * 173 + sin(clock + j) * 14 + y * 0.43) % 835;
        c.beginPath();
        c.ellipse(
          x,
          y,
          3.1,
          1.1 + 0.65 * sin(clock * 2 + j),
          clock + j,
          0,
          2 * PI,
        );
        c.fillStyle = ["#abbe46d9", "#ffd1c2eb", "#ffffe3cf"][j % 3];
        c.fill();
      }
    }
    for (const x of [338, 484, 548])
      glow(x, 301, 28, 0.24 + 0.08 * sin(clock * 1.7 + x));
    glow(404, 307, 56, 0.1 + door * 0.5);
    glow(646, 320, 57, shop * 0.5);
    glow(180, 35, 370, 0.065 + 0.035 * sin(clock * 0.51));
    love(403, 253, door);
    love(642, 228, shop);
  }
  function actor(a: (typeof actors)[number], i: number, dt: number) {
    const pet = i === 2,
      still = options().reduced;
    a.reaction = Math.max(0, a.reaction - dt);
    const moving = !still && !a.reaction && a.wait <= 0;
    const atCafe = i === 0 && a.index === 2,
      atShop = i === 1 && a.index === 0;
    if (moving) {
      const dx = a.route[a.index] - a.x,
        dy = (atCafe ? 351 : atShop ? 351 : a.baseY) - a.y;
      const remaining = Math.hypot(dx, dy),
        distance = Math.min(remaining, dt * (pet ? 24 : 30));
      a.dir = Math.sign(dx) || 1;
      if (remaining) {
        a.x += (dx * distance) / remaining;
        a.y += (dy * distance) / remaining;
      }
      a.step += distance * (pet ? 0.43 : 0.3);
      if (remaining < 1) {
        a.index = (a.index + 1) % a.route.length;
        a.wait = atCafe ? 2.2 : 3 + Math.random() * 5;
        if (atCafe) door = 1;
        if (atShop) shop = 1.25;
      }
    } else if (!still) a.wait -= dt;
    const depth = i === 0 ? (a.baseY - a.y) / 28 : 0;
    const t = clock + i * 2.82,
      pace = moving ? sin(a.step) : 0,
      hop = still
        ? 0
        : Math.max(0, a.reaction - 1) * 14 * abs(sin(a.reaction * 6.28)),
      img = pet ? (moving ? walk : cat) : i ? boy : girl;
    const ratio = (canvas.clientHeight * 16) / (canvas.clientWidth * 9),
      h =
        a.h *
        (1 - depth * 0.14) *
        (pet && moving ? 0.79 : 1) *
        (1 + sin(t * 2.6) * 0.009),
      w = (h * img.width) / img.height;
    c.save();
    c.globalAlpha = Math.min(1, Math.max(0, (1 - depth) * 2.7));
    c.translate(a.x, a.y);
    c.fillStyle = "#63312248";
    c.beginPath();
    c.ellipse(1, 0, w * 0.56, 3.4, 0, 0, PI * 2);
    c.fill();
    c.translate(0, -abs(pace) * 1.9 - hop);
    c.scale(ratio * (i === 1 ? -1 : 1) * (moving ? a.dir : 1), 1);
    c.rotate(moving ? pace * 0.036 : sin(t * 1.65) * 0.021);
    const cut = moving ? (pet ? 0.78 : 0.844) : 1;
    function band(from: number, to: number, y: number, height: number) {
      c.drawImage(
        img,
        0,
        img.height * from,
        img.width,
        img.height * (to - from),
        -w / 2,
        (y - 1) * h,
        w,
        height * h,
      );
    }
    if (!moving && !still && t % (3.7 + i * 0.6) < 0.13) {
      const eye = pet ? 0.33 : 0.328,
        top = eye - 0.045,
        end = eye + 0.045;
      band(0, top, 0, eye - 0.009);
      band(top, end, eye - 0.009, 0.018);
      band(end, 1, eye + 0.009, 0.991 - eye);
    } else band(0, cut, 0, cut);
    if (moving) {
      const count = pet ? 4 : 2;
      for (let k = 0; k < count; k++) {
        const phase = pace * (k % 2 ? 1 : -1);
        c.save();
        c.translate((k / count - 0.5) * w, (cut - 1) * h - 0.5);
        c.transform(1, 0, phase * 0.37, 1 + Math.min(phase, 0) * 0.22, 0, 0);
        c.drawImage(
          img,
          (k * img.width) / count,
          cut * img.height,
          img.width / count,
          img.height * (1 - cut),
          0,
          0,
          w / count,
          h * (1 - cut) + 0.5,
        );
        c.restore();
      }
    }
    c.restore();
    love(a.x, a.y - h - 10, a.reaction);
  }
  function loop(now: number) {
    if (disposed) return;
    frame = requestAnimationFrame(loop);
    if (document.hidden || document.querySelector("dialog[open]")) {
      last = 0;
      return;
    }
    const opt = options(),
      low = opt.quality === "Low" || (autoLow && opt.quality === "Auto"),
      elapsed = now - last;
    if (elapsed < (opt.reduced ? 80 : low ? 31 : 15)) return;
    if (elapsed > 39 && elapsed < 150 && !opt.reduced && ++slow > 40)
      autoLow = true;
    const dt = last ? Math.min(0.065, elapsed / 1000) : 0;
    last = now;
    if (!opt.reduced) clock += dt;
    door = Math.max(0, door - dt);
    shop = Math.max(0, shop - dt);
    const width = Math.min(
      low ? 1152 : 2560,
      Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    if (!width) return;
    const idle =
      opt.reduced && !door && !shop && !actors.some((a) => a.reaction);
    if (idle && staticFrame && canvas.width === width) return;
    staticFrame = idle;
    if (width !== canvas.width) {
      canvas.width = width;
      canvas.height = Math.round((width * 9) / 16);
    }
    c.setTransform(width / 800, 0, 0, canvas.height / 450, 0, 0);
    environment(low);
    actors.forEach((a, i) => actor(a, i, dt));
  }
  function hit(e: PointerEvent) {
    const r = canvas.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 800) / r.width,
      y = ((e.clientY - r.top) * 450) / r.height;
    for (let i = 2; i >= 0; i--) {
      const b = actors[i];
      if (i === 0 && b.y < 358) continue;
      if (
        abs(b.x - x) <
          Math.max(
            21,
            ((i === 2 ? 25 : b.h * 0.27) * r.height * 16) / (r.width * 9),
          ) &&
        y > b.y - b.h - 3 &&
        y < b.y + 4
      )
        return i;
    }
    return y > 260 && y < 355 && x > 378 && x < 429
      ? 3
      : x > 596 && x < 702 && y > 234 && y < 352
        ? 4
        : -1;
  }
  function tap(e: PointerEvent) {
    const i = hit(e);
    if (i < 0) return;
    ring();
    if (i === 3) {
      door = 1.5;
      const a = actors[0];
      a.wait = 0;
      if (a.y > 358) a.index = 1;
      else a.index = 3;
    } else if (i === 4) {
      shop = 1.5;
      actors[1].index = 0;
      actors[1].wait = 0;
    } else actors[i].reaction = 1.5;
  }
  function hover(e: PointerEvent) {
    canvas.style.cursor = hit(e) >= 0 ? "pointer" : "default";
  }
  Promise.all(images.map((i) => i.decode()))
    .then(() => {
      if (disposed) return;
      layers = [
        layer(218, 29, 131, 62, 13, 0.13),
        layer(90, 34, 152, 130, 9, 0.17),
        layer(0, 0, 210, 135, 1.6, 1.3),
        layer(620, 0, 180, 135, 1.5, 1.2),
        layer(0, 355, 175, 95, 1.8, 1.8),
        layer(661, 345, 139, 105, 1.8, 1.65),
        layer(582, 300, 109, 47, 1, 1.5),
        layer(0, 133, 118, 166, 1.4, 1.35),
      ];
      canvas.addEventListener("pointerup", tap);
      canvas.addEventListener("pointermove", hover);
      frame = requestAnimationFrame(loop);
    })
    .catch(() => {
      if (!disposed) fail();
    });
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    canvas.removeEventListener("pointerup", tap);
    canvas.removeEventListener("pointermove", hover);
  };
}
