// The dynamic tree, drawn in a flat doodle style (thick ink outlines).
// Shape comes from the wellbeing score (0-100):
//   low  -> small young seedling, a few soft leaves (never a dead tree:
//           this is a vulnerable-user app, the tree must feel hopeful)
//   high -> big, wide, full green crown with daisies.
// Same score + same seed always draws the same tree.
(function () {
  const INK = "#1e1b1b";

  // Small seeded random generator so the tree doesn't change on every reload.
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (c1, c2, t) => {
    const a = hex(c1), b = hex(c2);
    return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], t))).join(",")})`;
  };

  function stageFor(score) {
    if (score < 25) return "Seedling";
    if (score < 50) return "Sapling";
    if (score < 75) return "Growing";
    return "Flourishing";
  }

  // Build the branch structure once per score (drawing happens every frame).
  function buildTree(score, seed) {
    const s = clamp01(score / 100);
    const rnd = mulberry32(seed);
    const maxDepth = Math.round(3 + s * 4);   // 3..7 levels: chunky doodle branches
    const spread = 0.38 + s * 0.2;            // how wide branches open (radians)
    const lenRatio = 0.72 + s * 0.05;         // child branch length vs parent

    function node(depth) {
      const n = {
        lenK: 0.85 + rnd() * 0.3,
        angK: (rnd() - 0.5) * 0.35,
        phase: rnd() * Math.PI * 2,
        side: 0, kids: [], leaves: [], flower: null,
      };
      if (depth < maxDepth) {
        const three = depth >= 1 && rnd() < 0.15 + s * 0.3;
        const count = three ? 3 : 2;
        for (let i = 0; i < count; i++) {
          const c = node(depth + 1);
          c.side = count === 2 ? (i === 0 ? -1 : 1) : i - 1;
          n.kids.push(c);
        }
      }
      // Leaves on the outer branches; more and greener as the score rises.
      if (depth >= maxDepth - 1) {
        const count = Math.round(1 + s * 3 + rnd() * (1 + s * 2));
        for (let i = 0; i < count; i++) {
          const g = clamp01(s + (rnd() - 0.5) * 0.3);
          n.leaves.push({
            t: 0.45 + rnd() * 0.55, off: (rnd() - 0.5) * 1.6,
            r: 0.8 + rnd() * 0.5, rot: rnd() * Math.PI,
            color: rnd() < 0.5 ? mix("#b4bd86", "#5dbb63", g) : mix("#c2c79a", "#8ed16f", g),
          });
        }
        // Daisies bloom from about the middle of the scale upwards.
        if (depth >= maxDepth - 1 && rnd() < Math.max(0, s - 0.45) * 0.9) {
          n.flower = { petals: 7 + Math.floor(rnd() * 3), r: 0.9 + rnd() * 0.4, rot: rnd() * Math.PI };
        }
      }
      return n;
    }

    const tree = { s, maxDepth, spread, lenRatio, root: node(0), wood: mix("#c9a27e", "#b8744a", s) };
    tree.bounds = measure(tree);
    return tree;
  }

  // Size of the full-grown tree at trunk length 1, so it can be scaled to any screen.
  function measure(tree) {
    const b = { minX: 0, maxX: 0, minY: 0 };
    (function walk(n, x, y, ang, len, depth) {
      const a = ang + n.angK * (depth === 0 ? 0.3 : 1);
      const x2 = x + Math.cos(a) * len * n.lenK, y2 = y + Math.sin(a) * len * n.lenK;
      b.minX = Math.min(b.minX, x2); b.maxX = Math.max(b.maxX, x2); b.minY = Math.min(b.minY, y2);
      for (const k of n.kids) walk(k, x2, y2, a + k.side * tree.spread, len * tree.lenRatio, depth + 1);
    })(tree.root, 0, 0, -Math.PI / 2, 1, 0);
    return b;
  }

  // Draw one frame. grow: 0..1 grow-in animation; time: seconds (gentle sway).
  function drawTree(ctx, tree, w, h, time, grow, calm) {
    ctx.clearRect(0, 0, w, h);
    const s = tree.s;
    const u = Math.min(w, h) / 400;           // drawing unit, scales with the screen
    const gx = w / 2, gy = h - 34 * u;

    // Scale: seedling ~35% of the height, flourishing ~85%, never wider than the screen.
    const targetH = (gy - 24 * u) * (0.35 + 0.5 * s);
    const bw = tree.bounds.maxX - tree.bounds.minX, bh = -tree.bounds.minY;
    const baseLen = Math.min(targetH / bh, (w - 70 * u) / bw);
    const baseWidth = (5 + s * 9) * u;
    const levels = tree.maxDepth + 1;

    // Collect geometry first, then draw in layers so outlines stay clean.
    const segs = [], leaves = [], flowers = [];
    (function branch(n, x, y, ang, len, width, depth) {
      const g = clamp01(grow * levels - depth);
      if (g <= 0) return;
      const sway = calm ? 0 : Math.sin(time * 0.9 + n.phase) * 0.014 * depth;
      const a = ang + n.angK * (depth === 0 ? 0.3 : 1) + sway;
      const L = len * n.lenK * g;
      const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
      segs.push([x, y, x2, y2, Math.max(1.5 * u, width)]);
      if (g < 1) return;
      for (const k of n.kids) branch(k, x2, y2, a + k.side * tree.spread, len * tree.lenRatio, width * 0.66, depth + 1);
      const lg = clamp01(grow * levels - depth - 0.4);   // leaves pop in last
      const leafR = (7 + s * 4) * u * lg;
      const nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2);
      for (const lf of n.leaves) {
        leaves.push({
          x: x + (x2 - x) * lf.t + nx * lf.off * leafR, y: y + (y2 - y) * lf.t + ny * lf.off * leafR,
          r: leafR * lf.r, rot: lf.rot + sway * 5, color: lf.color,
        });
      }
      if (n.flower && lg > 0) flowers.push({ x: x2, y: y2, ...n.flower, size: (8 + s * 3) * u * lg, sway });
    })(tree.root, gx, gy, -Math.PI / 2, baseLen, baseWidth, 0);

    // Ground: a little yellow mound
    ctx.lineWidth = 2.5 * u; ctx.strokeStyle = INK; ctx.fillStyle = "#f4c84a";
    ctx.beginPath();
    ctx.ellipse(gx, gy + 10 * u, Math.min(w * 0.36, 150 * u) * (0.6 + 0.4 * s), 18 * u, 0, Math.PI, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Branches: ink outline pass, then wood fill pass
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? tree.wood : INK;
      for (const [x, y, x2, y2, wd] of segs) {
        ctx.lineWidth = pass ? wd : wd + 4 * u;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }

    // Leaves: flat blobs with an ink outline
    ctx.lineWidth = 1.8 * u; ctx.strokeStyle = INK;
    for (const l of leaves) {
      if (l.r < 0.5) continue;
      ctx.fillStyle = l.color;
      ctx.beginPath(); ctx.ellipse(l.x, l.y, l.r, l.r * 0.62, l.rot, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Daisies: white petals, yellow centre
    for (const f of flowers) {
      const pr = f.size * f.r;
      for (let i = 0; i < f.petals; i++) {
        const a = f.rot + f.sway * 3 + (i / f.petals) * Math.PI * 2;
        ctx.fillStyle = "#fffdf8";
        ctx.beginPath();
        ctx.ellipse(f.x + Math.cos(a) * pr * 0.75, f.y + Math.sin(a) * pr * 0.75, pr * 0.55, pr * 0.3, a, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#f4c84a";
      ctx.beginPath(); ctx.arc(f.x, f.y, pr * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  window.WellbeingTree = { buildTree, drawTree, stageFor };
})();
