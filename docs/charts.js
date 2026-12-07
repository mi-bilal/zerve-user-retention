// Plain JS and SVG. No libraries. Numbers come from data.js.

const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString("en-US");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// make an element: html("div", {class: "x"}, "text" or child, ...)
function html(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  node.append(...children);
  return node;
}
function svg(tag, attrs = {}, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text !== undefined) node.textContent = text;
  return node;
}
// a fresh <svg> as wide as its container
function canvasFor(box, height, label) {
  const width = box.clientWidth;
  const root = svg("svg", { viewBox: `0 0 ${width} ${height}`, height, role: "group", "aria-label": label });
  box.replaceChildren(root);
  return [root, width];
}
// invisible area that writes its value under the chart on hover, tap or keyboard focus
function hotspot(root, readout, x, y, width, height, message) {
  const area = svg("rect", { x, y, width, height, class: "hit", tabindex: 0, "aria-label": message });
  ["pointerenter", "click", "focus"].forEach(e => area.addEventListener(e, () => readout.textContent = message));
  root.appendChild(area);
}
function toggle(names, onPick) {
  const bar = html("div", { class: "buttons" });
  names.forEach((name, i) => {
    const button = html("button", { "aria-pressed": i === 0 }, name);
    button.onclick = () => {
      [...bar.children].forEach(b => b.setAttribute("aria-pressed", b === button));
      onPick(name);
    };
    bar.appendChild(button);
  });
  return bar;
}

/* ---------- dot story ---------- */

const dots = $("dots");
const steps = [...document.querySelectorAll(".step")];
const OFF = [42, 42, 47], ON = [214, 214, 218], YELLOW = [255, 212, 0], FADED = [112, 94, 12];

// dots are grouped by how far each user got: [30+ days, 7+ days, second session, one session]
const GROUP_END = [USERS.month, USERS.week, USERS.secondSession, USERS.all];
const STAGES = [
  { colors: [ON, ON, ON, ON],           count: USERS.all,           label: "signed up" },
  { colors: [ON, ON, ON, OFF],          count: USERS.secondSession, label: "came back for a second session" },
  { colors: [YELLOW, YELLOW, OFF, OFF], count: USERS.week,          label: "stayed 7 days or more" },
  { colors: [YELLOW, FADED, OFF, OFF],  count: USERS.month,         label: "stayed 30 days or more" },
];
let stage = 0;
let shownColors = STAGES[0].colors;
let shownCount = STAGES[0].count;

function paintDots(colors) {
  const ratio = window.devicePixelRatio || 1;
  const w = dots.clientWidth, h = dots.clientHeight;
  dots.width = w * ratio;
  dots.height = h * ratio;
  const ctx = dots.getContext("2d");
  ctx.scale(ratio, ratio);

  // pick the biggest square cell that fits every user
  let cell = Math.sqrt(w * h / USERS.all);
  while (Math.floor(w / cell) * Math.floor(h / cell) < USERS.all) cell *= 0.995;
  const cols = Math.floor(w / cell);

  let group = 0;
  ctx.fillStyle = `rgb(${colors[0]})`;
  for (let i = 0; i < USERS.all; i++) {
    if (i === GROUP_END[group]) ctx.fillStyle = `rgb(${colors[++group]})`;
    ctx.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell * 0.68, cell * 0.68);
  }
  shownColors = colors;
}

let frame;
function showStage(next) {
  stage = next;
  const fromColors = shownColors, toColors = STAGES[next].colors;
  const fromCount = shownCount, toCount = STAGES[next].count;
  const start = performance.now();
  cancelAnimationFrame(frame);
  $("count-label").textContent = STAGES[next].label;

  function tick(now) {
    const t = reduceMotion ? 1 : Math.min(1, Math.max(0, (now - start) / 500));
    paintDots(fromColors.map((c, g) => c.map((v, k) => Math.round(v + (toColors[g][k] - v) * t))));
    shownCount = Math.round(fromCount + (toCount - fromCount) * t);
    $("count").textContent = fmt(shownCount);
    if (t < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

function onScroll() {
  // wide screens: the text sits in the middle of a tall step. phones: it sits at the top.
  const wide = innerWidth > 760;
  let next = 0;
  steps.forEach((s, i) => {
    const box = s.getBoundingClientRect();
    const textAt = wide ? box.top + box.height / 2 : box.top;
    if (textAt < innerHeight * (wide ? 0.75 : 0.85)) next = i;
  });
  steps.forEach((s, i) => s.classList.toggle("active", i === next));
  if (next !== stage) showStage(next);
}

/* ---------- first 12 hours: columns ---------- */

let hourlyView = "Active users";
function drawHourly() {
  const box = html("div"), readout = html("p", { class: "readout" }, "Tap or hover a column.");
  const buttons = toggle(Object.keys(HOURLY), name => { hourlyView = name; render(); });
  [...buttons.children].forEach(b => b.setAttribute("aria-pressed", b.textContent === hourlyView));
  $("hourly").replaceChildren(buttons, box, readout);

  function render() {
    const values = HOURLY[hourlyView];
    const [root, w] = canvasFor(box, 270, `${hourlyView} in each of the first 12 hours after signup`);
    const step = w / values.length, base = 235, tall = 205, max = Math.max(...values);
    values.forEach((v, hour) => {
      const h = Math.max(2, v / max * tall);
      root.appendChild(svg("rect", { x: hour * step + 2, y: base - h, width: step - 4, height: h, rx: 3,
        class: "col", fill: hour === 0 ? "var(--accent)" : "var(--muted)", style: `transition-delay:${hour * 40}ms` }));
      root.appendChild(svg("text", { x: hour * step + step / 2, y: base + 17, "text-anchor": "middle" }, hour));
      hotspot(root, readout, hour * step, 0, step, base, `Hour ${hour}: ${fmt(v)} ${hourlyView.toLowerCase()}`);
    });
    root.appendChild(svg("text", { x: step + 6, y: base - tall + 11, class: "num" }, fmt(values[0])));
    root.appendChild(svg("text", { x: step + 2, y: base - values[1] / max * tall - 8, class: "num" }, fmt(values[1])));
    root.appendChild(svg("text", { x: w, y: base + 34, "text-anchor": "end" }, "hours since signup"));
  }
  render();
}

/* ---------- first-hour activity: line ---------- */

function drawFirstHour() {
  const box = html("div"), readout = html("p", { class: "readout" }, "Tap or hover a point.");
  $("firsthour").replaceChildren(box, readout);
  const [root, w] = canvasFor(box, 260, "7-day survival by number of events in the first hour");
  const step = w / FIRST_HOUR.length, base = 215;
  const x = i => step * i + step / 2, y = v => base - v / 13 * 195;

  root.appendChild(svg("line", { x1: 0, x2: w, y1: base, y2: base, class: "axis" }));
  root.appendChild(svg("line", { x1: 0, x2: w, y1: y(BASELINE), y2: y(BASELINE), class: "dash" }));
  root.appendChild(svg("text", { x: w, y: y(BASELINE) + 16, "text-anchor": "end" }, `average ${BASELINE}%`));
  root.appendChild(svg("path", { d: "M" + FIRST_HOUR.map((r, i) => `${x(i)},${y(r[1])}`).join(" L"),
    fill: "none", stroke: "var(--accent)", "stroke-width": 2.5, pathLength: 1, class: "draw" }));
  FIRST_HOUR.forEach(([name, rate, users], i) => {
    root.appendChild(svg("circle", { cx: x(i), cy: y(rate), r: 5, fill: "var(--accent)", class: "pop" }));
    root.appendChild(svg("text", { x: x(i), y: y(rate) - 13, "text-anchor": "middle", class: "num pop" }, rate + "%"));
    root.appendChild(svg("text", { x: x(i), y: base + 18, "text-anchor": "middle" }, name));
    hotspot(root, readout, step * i, 0, step, base, `${name} events: ${rate}% stayed (${fmt(users)} users)`);
  });
  root.appendChild(svg("text", { x: w / 2, y: base + 38, "text-anchor": "middle" }, "events in the first hour"));
}

/* ---------- agent: slope chart ---------- */

function drawAgent() {
  const box = html("div");
  const key = html("div", { class: "key" });
  key.innerHTML = '<span><i style="background:var(--accent)"></i>Used the agent</span>' +
                  '<span><i style="background:var(--muted)"></i>Did not</span>';
  $("agent").replaceChildren(key, box);
  const [root, w] = canvasFor(box, 270,
    "7-day survival. Any time: agent 8.9%, no agent 2.5%. First hour only: agent 5.8%, no agent 6.1%.");
  const left = 56, right = w - 56, base = 235, y = v => base - v / 10 * 220;

  [left, right].forEach(x => root.appendChild(svg("line", { x1: x, x2: x, y1: 10, y2: base, class: "axis" })));
  root.appendChild(svg("text", { x: left, y: base + 22, "text-anchor": "middle" }, "any time"));
  root.appendChild(svg("text", { x: right, y: base + 22, "text-anchor": "middle" }, "first hour only"));

  [0, 1].forEach(who => {
    const a = AGENT.anyTime[who], b = AGENT.firstHour[who];
    const color = who === 0 ? "var(--accent)" : "var(--muted)";
    root.appendChild(svg("line", { x1: left, y1: y(a), x2: right, y2: y(b), stroke: color,
      "stroke-width": 3, pathLength: 1, class: "draw" }));
    root.appendChild(svg("circle", { cx: left, cy: y(a), r: 5, fill: color }));
    root.appendChild(svg("circle", { cx: right, cy: y(b), r: 5, fill: color, class: "pop" }));
    root.appendChild(svg("text", { x: left - 12, y: y(a) + 4, "text-anchor": "end", class: "num" }, a + "%"));
    // the two right-hand values are close, so push one down and one up
    root.appendChild(svg("text", { x: right + 12, y: y(b) + (who === 0 ? 14 : -5), class: "num pop" }, b + "%"));
  });
}

/* ---------- credits: how much more often warned users stayed ---------- */

function drawCredits() {
  // [label, users, 7-day survival %], the average user first
  const rows = [["average user", USERS.all, BASELINE],
    ...CREDITS.map(([left, rate, users]) => [`below ${left} credits`, users, rate])];
  const most = Math.max(...rows.map(r => r[2]));
  const ladder = html("div");
  rows.forEach(([name, users, rate], i) => {
    const average = i === 0;
    ladder.appendChild(html("div", { class: average ? "rung average" : "rung" },
      html("p", { class: "level" }, name, html("span", { class: "small" }, `${fmt(users)} users`)),
      html("div", { class: "bar" },
        html("i", { style: `--share:${rate / most}; transition-delay:${i * 180}ms` }),
        html("b", {}, (average ? rate : rate.toFixed(1)) + "%")),
      average ? "" : html("p", { class: "times" }, (rate / BASELINE).toFixed(1) + "x")));
  });
  $("credits").replaceChildren(ladder,
    html("p", { class: "readout" }, "Share still active 7 days after signup. x is against the average."));
}

/* ---------- November: all four at once on desktop, swipe on phones ---------- */

function drawNovember() {
  const track = html("div", { class: "periods" });
  Object.entries(NOVEMBER).forEach(([view, rates]) => {
    const pair = html("div", { class: "pair" });
    ["before 1 Nov", "from 1 Nov"].forEach((name, side) => {
      const rate = rates[side];
      const waffle = html("div", { class: "waffle", "aria-hidden": "true" });
      // each square is 1%. whole squares only; under 1% gets one outlined square
      for (let i = 0; i < 100; i++) {
        const state = i < Math.round(rate) ? "on" : (i === 0 && rate > 0 && rate < 0.5 ? "trace" : "");
        waffle.appendChild(html("i", { class: state, style: `transition-delay:${i * 35}ms` }));
      }
      pair.appendChild(html("div", {}, html("span", { class: "big" }, rate.toFixed(1) + "%"),
        html("span", { class: "small" }, name), waffle));
    });
    track.appendChild(html("div", { class: "period" }, html("h3", {}, view), pair));
  });

  // the two dots under the cards (phones only)
  const periods = [...track.children];
  const pager = html("div", { class: "pager" });
  Object.keys(NOVEMBER).forEach((view, i) => {
    const dot = html("button", { "aria-label": `Show ${view}`, "aria-pressed": i === 0 });
    dot.onclick = () => track.scrollTo({ left: periods[i].offsetLeft - periods[0].offsetLeft,
      behavior: reduceMotion ? "auto" : "smooth" });
    pager.appendChild(dot);
  });
  track.addEventListener("scroll", () => {
    const now = Math.round(track.scrollLeft / track.clientWidth);
    [...pager.children].forEach((dot, i) => dot.setAttribute("aria-pressed", i === now));
  }, { passive: true });
  $("november").replaceChildren(track, pager);
}

/* ---------- models: a race from coin flip to perfect ---------- */

function drawModels() {
  const rows = [
    ["Logistic regression", MODELS.logistic, "var(--accent)"],
    ["Random forest",       MODELS.forest,   "var(--model-2)"],
    ["XGBoost",             MODELS.xgboost,  "var(--model-3)"],
  ];
  const race = html("div", { class: "race", role: "img",
    "aria-label": "AUC. " + rows.map(r => `${r[0]} ${r[1]}`).join(", ") + ". 0.5 is a coin flip, 1.0 is perfect." });
  rows.forEach(([name, auc, color], i) => {
    const far = (auc - 0.5) / 0.5 * 100;   // % of the way from coin flip to perfect
    race.appendChild(html("p", { class: "who" }, name));
    race.appendChild(html("div", { class: "lane" },
      html("i", { style: `width:${far}%; background:${color}; transition-delay:${i * 180}ms` }),
      html("b", { class: "pop", style: `left:${far}%` }, auc.toFixed(3))));
  });
  $("models").replaceChildren(race, html("div", { class: "ends" },
    html("span", {}, "0.5, coin flip"), html("span", {}, "1.0, perfect")));
}

/* ---------- start ---------- */

function drawAll() {
  [drawHourly, drawFirstHour, drawAgent, drawCredits, drawModels].forEach(draw => draw());
  paintDots(STAGES[stage].colors);
}
drawAll();
drawNovember();   // built once, CSS handles its size
steps[0].classList.add("active");
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// add .seen once a chart is on screen, which lets the CSS animate it
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("seen"); observer.unobserve(e.target); }
}), { threshold: 0.35 });
// on phones, the second November card waits until you swipe to it
document.querySelectorAll("figure:not(#november), .period").forEach(f => observer.observe(f));

// redraw charts only when the width changes (phones fire resize when the address bar hides)
let lastWidth = innerWidth;
addEventListener("resize", () => {
  if (innerWidth !== lastWidth) { lastWidth = innerWidth; drawAll(); }
  else paintDots(STAGES[stage].colors);
});

// links come from data.js. an empty one stays on the page but is not clickable
const LINKS = { linkedin: LINKEDIN_URL, github: REPO_URL };
document.querySelectorAll("a[data-link]").forEach(a => {
  const url = LINKS[a.dataset.link];
  if (url) a.href = url;
});
