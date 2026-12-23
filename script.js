const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const NS = "http://www.w3.org/2000/svg";
const svg = (tag, at2, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in at2) e.setAttribute(k, at2[k]);
  parent.append(e);
  return e;
};
const count = (el) => {
  const to = +el.dataset.count, dec = +el.dataset.dec || 0, t0 = performance.now();
  const step = (t) => {
    const k = clamp((t - t0) / 900);
    el.textContent = (to * k).toFixed(dec);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const seen = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  if (e.target.dataset.count && !calm) count(e.target);
  seen.unobserve(e.target);
}), { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
$$("[data-r],[data-count],.trio").forEach((el) => seen.observe(el));
const TRAVEL = 126.717, ARM = 225, A0 = 223.218901, B0 = 28.254594, W = 1.1594;
const height = (s) => 4 * (Math.sqrt(ARM ** 2 - (A0 - s) ** 2) - B0);
const travelFor = (H) => A0 - Math.sqrt(ARM ** 2 - (H / 4 + B0) ** 2);
const force = (s) => 2 * W * (A0 - s) / Math.sqrt(ARM ** 2 - (A0 - s) ** 2);
function scissor(root) {
  const g = (c) => svg("g", { class: c }, root), path = (p) => svg("path", {}, p);
  svg("path", { d: "M-380 32H380" }, g("ground"));
  svg("rect", { class: "frame", x: -350, y: 8, width: 700, height: 24 }, root);
  const far = g("far"), farIn = g("far in"), near = g("near"), nearIn = g("near in"), rod = g("rod");
  const arm = (o, i) => [path(o), path(i)];
  const [a1, a2, b1, b2] = [arm(far, farIn), arm(far, farIn), arm(near, nearIn), arm(near, nearIn)], p1 = path(rod), p2 = path(rod);
  for (const x of [-346, 242]) svg("rect", { class: "cyl", x, y: -13, width: 104, height: 26 }, root);
  const pins = g("pins"), dots = Array.from({ length: 8 }, () => svg("circle", { r: 6 }, pins));
  const plate = svg("rect", { class: "plate", x: -270, width: 540, height: 20 }, root);
  const line = (ps, x1, y1, x2, y2) => [ps].flat().forEach((p) => p.setAttribute("d", `M${x1} ${-y1}L${x2} ${-y2}`));
  return (s) => {
    const a = A0 - s, b = Math.sqrt(ARM ** 2 - a ** 2);
    line(a1, -a, 0, a, 2 * b);
    line(a2, a, 2 * b, -a, 4 * b);
    line(b1, a, 0, -a, 2 * b);
    line(b2, -a, 2 * b, a, 4 * b);
    line(p1, -242, 0, -a, 0);
    line(p2, 242, 0, a, 0);
    plate.setAttribute("y", -4 * b - 32);
    [[-a, 0], [a, 0], [0, b], [-a, 2 * b], [a, 2 * b], [0, 3 * b], [-a, 4 * b], [a, 4 * b]].forEach(([x, y], i) => {
      dots[i].setAttribute("cx", x);
      dots[i].setAttribute("cy", -y);
    });
  };
}
const shape = $("#shape"), ctx = shape.getContext("2d"), SW = shape.width, SH = shape.height;
const pixels = ctx.createImageData(SW, SH), { sin, cos, hypot, atan2 } = Math;
const colour = [[111, 168, 201], [185, 211, 180], [243, 198, 165]];
let lean = [0, 0], want = [0, 0];
const soft = (v) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
function paint(t) {
  lean = lean.map((v, i) => v + (want[i] - v) * 0.04);
  const d = pixels.data, [A, B, C] = colour;
  const glow = 150 * clamp((Math.max(...A.map((v, i) => Math.abs(v - C[i]))) - 90) / 42);
  for (let j = 0, p = 0; j < SH; j++) for (let i = 0; i < SW; i++, p += 4) {
    const x0 = (i / SW - 0.56) * 3 - lean[0], y0 = (j / SH - 0.47) * 2 - lean[1];
    const x = x0 + 0.26 * sin(2.3 * y0 + t) + 0.1 * sin(5.1 * y0 - 1.4 * t + x0);
    const y = y0 + 0.2 * sin(1.9 * x0 - 0.8 * t + 1) + 0.07 * cos(4.7 * x0 + t);
    const a = atan2(y, x), R = 0.74 + 0.17 * sin(2 * a + 0.8 + 0.3 * t) + 0.13 * sin(3 * a - 0.5 * t) + 0.06 * sin(5 * a + t);
    const blur = 0.42 + 0.2 * sin(a + 1.2 + 0.2 * t);
    const edge = soft(Math.min(i, SW - 1 - i, j, SH - 1 - j) / 26);
    const k = soft((R - hypot(x, y)) / blur + 0.12) * edge;
    const g = soft(0.5 + 0.75 * x + 0.35 * sin(2 * y + t)), h = 0.75 * soft(0.35 - 0.95 * y + 0.3 * sin(2.4 * x - t));
    const light = glow * g * (1 - g);
    for (let c = 0; c < 3; c++) d[p + c] = 255 + (Math.min(250, A[c] * (1 - g) + C[c] * g + light) * (1 - h) + B[c] * h - 255) * k;
    d[p + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
}
let last = 0;
function drift(ms) {
  if (shown !== "home") return;
  if (ms - last > 32 && scrollY < innerHeight) {
    last = ms;
    paint(ms / 3800 + 2);
  }
  requestAnimationFrame(drift);
}
$(".home").addEventListener("pointermove", (e) => {
  want = [(e.clientX / innerWidth - 0.5) * 0.3, (e.clientY / innerHeight - 0.5) * 0.22];
});
const travel = (t) => {
  const k = t / 10;
  return TRAVEL * (3 * k * k - 2 * k ** 3);
};
const speed = (t) => (height(travel(Math.min(10, t + 1e-3))) - height(travel(Math.max(0, t - 1e-3)))) / 2e-3;
const curves = {
  H: { f: (t) => height(travel(t)), max: 750, ticks: [0, 200, 400, 600], text: (v) => Math.round(v), note: [5, "520 mm at 5 s", 12, 22] },
  F: { f: (t) => force(travel(t)), max: 20, ticks: [0, 5, 10, 15, 20], text: (v) => v.toFixed(1), note: [0.04, "18.3 kN", 14, 6] },
  P: { f: (t) => W * Math.max(0, speed(t)), max: 172, ticks: [0, 50, 100, 150], text: (v) => Math.round(v), note: [1.52, "149.8 W at 1.5 s", 12, -6] }
};
const X = (t) => t * 40, Y = (v, c) => 210 - v / c.max * 205;
const charts = $$("[data-chart]").map((fig) => {
  const c = curves[fig.dataset.chart], s = $("svg", fig), out = $("output", fig);
  const label = (x, y, t, end) => {
    svg("text", { x, y, "text-anchor": end }, s).textContent = t;
  };
  c.ticks.forEach((v) => {
    if (v) svg("path", { class: "grid", d: `M0 ${Y(v, c)}H400` }, s);
    label(-10, Y(v, c) + 6, v, "end");
  });
  for (let t = 0; t <= 10; t += 2) {
    svg("path", { class: "axis", d: `M${X(t)} 210v5` }, s);
    label(X(t), 238, t === 10 ? "10 s" : t, t === 10 ? "end" : "middle");
  }
  svg("path", { class: "axis", d: "M0 5V210H400" }, s);
  svg("path", { class: "curve", pathLength: 1, d: "M" + Array.from({ length: 251 }, (_, i) => `${X(i / 25)} ${Y(c.f(i / 25), c).toFixed(1)}`).join("L") }, s);
  const [t0, words, dx, dy] = c.note, y0 = Y(c.f(t0), c);
  svg("circle", { class: "peak", cx: X(t0), cy: y0, r: 4.5 }, s);
  label(X(t0) + dx, y0 + dy, words, "start");
  s.lastChild.classList.add("note");
  const cross = svg("path", { class: "cross" }, s), dot = svg("circle", { class: "dot", r: 6 }, s);
  const show = (t) => {
    const v = c.f(t);
    dot.setAttribute("cx", X(t));
    dot.setAttribute("cy", Y(v, c));
    cross.setAttribute("d", `M${X(t)} 210V5`);
    out.textContent = c.text(v);
  };
  return { s, show };
});
const drawings = ["Full assembly", "Base", "Welded frame", "Winch", "Winch drum", "Piston, exploded", "Piston body", "Two-stage scissor", "Long centre pin", "Platform, unfolded", "Platform"];
const tall = { 4: 1, 6: 1, 8: 1, 9: 1, 10: 1 };
const big = $("#big");
let page = 0;
const file = (i, s = "") => {
  const p = `img/plans/${String(i + 1).padStart(2, "0")}${s}.webp`;
  return (window.IMG || {})[p] || p;
};
const open = (i) => {
  page = (i + drawings.length) % drawings.length;
  $("img", big).src = file(page, "c");
  $("img", big).alt = drawings[page];
  $("span", big).textContent = `${page + 1} / ${drawings.length}  ${drawings[page]}`;
  if (!big.open) big.showModal();
};
drawings.forEach((name, i) => {
  const b = document.createElement("button"), im = new Image(), t = document.createElement("span");
  b.type = "button";
  im.src = file(i, "s");
  im.alt = "";
  im.loading = "lazy";
  im.width = tall[i] ? 509 : 720;
  im.height = tall[i] ? 720 : 509;
  t.textContent = name;
  b.append(im, t);
  b.onclick = () => open(i);
  $("#sheet").append(b);
});
$(".x", big).onclick = () => big.close();
$$("[data-go]", big).forEach((b) => {
  b.onclick = () => open(page + +b.dataset.go);
});
big.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") open(page + 1);
  if (e.key === "ArrowLeft") open(page - 1);
});
const views = $$(".view"), menu = $$(".top nav a");
const spots = $$("[data-spot]"), under = () => $(".top").offsetHeight;
const mark = (links, hash) => links.forEach((a) => {
  const on = a.hash === hash;
  if (on === a.hasAttribute("aria-current")) return;
  on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  if (on && a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollLeft = a.offsetLeft - 60;
});
let shown = "";
const infos = $$("[data-info]"), blocks = $$(".track a");
function pick(k, tapped) {
  const it = infos.find((i) => i.dataset.info === k) || infos[0];
  infos.forEach((i) => {
    i.hidden = i !== it;
  });
  mark(blocks, "#path/" + it.dataset.info);
  if (tapped && innerWidth <= 820) $(".side").scrollIntoView({ behavior: calm ? "instant" : "smooth" });
}
blocks.forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  location.hash === a.hash ? pick(a.hash.split("/")[1], true) : location.replace(a.hash);
}));
function go() {
  const [id, part] = decodeURIComponent(location.hash.slice(1) || "home").split("/");
  const view = views.find((v) => v.id === id) || views[0], fresh = shown !== view.id;
  views.forEach((v) => {
    v.hidden = v !== view;
  });
  const back = shown && fresh && view.id === "home";
  shown = view.id;
  document.body.classList.toggle("on-home", shown === "home");
  if (fresh && shown === "home") calm ? paint(2) : requestAnimationFrame(drift);
  mark(menu, "#" + shown);
  document.title = shown === "home" ? "Alejandro Romero" : `${view.dataset.title}, Alejandro Romero`;
  const spot = part && spots.find((s) => s.id === `${id}/${part}`);
  if (shown === "path") pick(part, !fresh);
  if (shown !== "path" || fresh) scrollTo({ top: spot && spot !== spots.find((s) => s.id.startsWith(id + "/")) ? spot.getBoundingClientRect().top + scrollY - under() + 20 : back ? $("#start").offsetTop : 0, behavior: fresh || calm ? "instant" : "smooth" });
  ask();
}
addEventListener("hashchange", go);
const slide = (top) => scrollTo({ top, behavior: calm ? "instant" : "smooth" });
$(".down").onclick = () => slide($("#start").offsetTop);
let busy = 0;
if (matchMedia("(min-width:821px)").matches && !calm) addEventListener("wheel", (e) => {
  if (shown !== "home" || e.ctrlKey || !e.deltaY) return;
  const y = $("#start").offsetTop, now = performance.now();
  if (now < busy) return e.preventDefault();
  const to = e.deltaY > 0 && scrollY < y - 4 ? y : e.deltaY < 0 && scrollY <= y + 4 && scrollY > 0 ? 0 : -1;
  if (to < 0) return;
  e.preventDefault();
  busy = now + 900;
  slide(to);
}, { passive: false });
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a && a.hash === location.hash) {
    e.preventDefault();
    go();
  }
});
let asked = false;
function onScroll() {
  asked = false;
  document.body.classList.toggle("past", scrollY > innerHeight * 0.6);
}
function ask() {
  if (!asked) {
    asked = true;
    requestAnimationFrame(onScroll);
  }
}
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", ask);
const draw = scissor($("#scissor"));
function at(t) {
  const s = travel(t);
  draw(s);
  $("#tt").textContent = `${t.toFixed(1)} s`;
  $("#slide").value = t * 10;
  charts.forEach((c) => c.show(t));
}
let touched = false;
$("#slide").addEventListener("input", (e) => {
  touched = true;
  at(e.target.value / 10);
});
charts.forEach(({ s }) => s.addEventListener("pointermove", (e) => {
  const b = s.getBoundingClientRect();
  touched = true;
  at(clamp(((e.clientX - b.left) / b.width * 456 - 50) / 400) * 10);
}));
at(calm ? 10 : 0);
if (!calm) new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting) return;
  o.disconnect();
  let t0;
  const step = (n) => {
    t0 ??= n;
    if (touched) return;
    const t = Math.min(10, (n - t0) / 400);
    at(t);
    if (t < 10) requestAnimationFrame(step);
  };
  setTimeout(requestAnimationFrame, 500, step);
}, { threshold: 0.5 }).observe($("#scissor"));
go();
const once = (el, f, t = 0.6) => new IntersectionObserver((es, o) => {
  if (es[0].isIntersecting) {
    o.disconnect();
    f();
  }
}, { threshold: t }).observe(el);
{
  let place2 = function() {
    phones.forEach((e, i) => {
      const d = away(i);
      e.style.cssText = `--d:${d.toFixed(4)};--s:${(1 - 0.16 * Math.min(1, Math.abs(d))).toFixed(4)}`;
    });
    const t = phones[(Math.round(now) % N + N) % N].alt;
    if (title.textContent !== t) title.textContent = t;
  }, glide2 = function(t) {
    const dt = Math.min(0.032, (t - last2) / 1e3 || 0.016);
    last2 = t;
    speed2 += ((to - now) * 70 - speed2 * 16.7) * dt;
    now += speed2 * dt;
    const done = Math.abs(to - now) < 8e-4 && Math.abs(speed2) < 4e-3;
    if (done) {
      now = to;
      speed2 = 0;
    }
    place2();
    moving = done ? 0 : requestAnimationFrame(glide2);
  }, go2 = function(n) {
    to = n;
    if (calm) {
      now = to;
      place2();
    } else if (!moving) {
      last2 = 0;
      moving = requestAnimationFrame(glide2);
    }
  };
  var place = place2, glide = glide2, go = go2;
  const pan2 = $("#pan"), phones = $$(".reel img", pan2), N = phones.length, title = $(".turn b", pan2);
  let now = 0, to = 0, speed2 = 0, last2 = 0, moving = 0, grip = null, still = 0;
  const away = (i) => ((i - now + N / 2) % N + N) % N - N / 2;
  const hold = () => {
    cancelAnimationFrame(moving);
    moving = 0;
  };
  const width = () => parseFloat(getComputedStyle(phones[0]).width) * 19 / 17;
  pan2.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button")) return;
    hold();
    speed2 = 0;
    grip = { x: e.clientX, now, step: width(), from: Math.round(to), hit: phones.indexOf(e.target), moved: false, at: now, t: e.timeStamp };
    pan2.setPointerCapture(e.pointerId);
  });
  pan2.addEventListener("pointermove", (e) => {
    if (!grip) return;
    const dx = e.clientX - grip.x;
    if (Math.abs(dx) > 5) grip.moved = true;
    now = grip.now - dx / grip.step;
    place2();
    const dt = (e.timeStamp - grip.t) / 1e3;
    if (dt > 8e-3) {
      speed2 = speed2 * 0.4 + (now - grip.at) / dt * 0.6;
      grip.at = now;
      grip.t = e.timeStamp;
    }
  });
  const drop = (e) => {
    if (!grip) return;
    const g = grip;
    grip = null;
    if (e.timeStamp - g.t > 90) speed2 = 0;
    if (!g.moved) return go2(g.hit < 0 ? g.from : Math.round(now + away(g.hit)));
    let n = Math.round(now + speed2 * 0.16);
    if (n === g.from && Math.abs(now - g.from) > 0.18) n += Math.sign(now - g.from);
    go2(Math.max(g.from - 3, Math.min(g.from + 3, n)));
  };
  ["pointerup", "pointercancel"].forEach((t) => pan2.addEventListener(t, drop));
  $$(".turn button", pan2).forEach((b, i) => b.addEventListener("click", () => go2(Math.round(to) + (i ? 1 : -1))));
  pan2.addEventListener("keydown", (e) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (k) {
      e.preventDefault();
      go2(Math.round(to) + k);
    }
  });
  pan2.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    go2(to + e.deltaX / width());
    clearTimeout(still);
    still = setTimeout(() => go2(Math.round(to)), 130);
  }, { passive: false });
  place2();
}
pan.addEventListener("dragstart", (e) => e.preventDefault());
