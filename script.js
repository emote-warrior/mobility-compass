/*
  The page: start, questions about the city, halfway point, 20 statements about the person, result.
  Wording is in content.js, arithmetic in scoring.js and the sending of answers in send.js.
*/

(() => {
  const STORE = "mobility-compass";
  const $ = (id) => document.getElementById(id);

  // The guess comes straight after the statement it refers to. The usual mode closes the first part.
  const steps = [
    ...CONTENT.views.flatMap((v) => {
      const step = { kind: "view", ...v, ask: v.text };
      return v.id === CONTENT.guess.after ? [step, { kind: "guess", ...CONTENT.guess }] : [step];
    }),
    { kind: "mode", ...CONTENT.mode },
    { kind: "halfway" },
    ...CONTENT.statements.map((s) => ({ kind: "statement", ...s, ask: s.text })),
    { kind: "result" },
  ];
  const questions = steps.filter((s) => s.id);
  const cityCount = questions.filter((s) => s.kind !== "statement").length;
  const page = CONTENT.page;
  const form = SENDING.target(CONTENT.research.form); // null: nothing is ever sent

  let step = -1; // -1 is the start page
  let answers = {};
  let sent = { times: 0, answers: "" }; // how often this tab has sent answers, and the last ones it sent
  let moves = 0; // how many steps this page has added to the browser's history
  let ready = false; // false for a moment after each new question, so that a double tap answers one question only

  // ---------- Small helpers ----------

  function el(tag, attributes, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes || {})) {
      if (name === "onclick") node.addEventListener("click", value);
      else if (value !== null && value !== false) node.setAttribute(name, value);
    }
    node.append(...children.filter((c) => c !== null && c !== undefined));
    return node;
  }

  function svg(tag, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);

  function sourceLine(keys) {
    const line = el("p", { class: "label" }, CONTENT.page.source);
    keys.forEach((key, i) => {
      const [name, address] = CONTENT.sources[key];
      if (i) line.append("; ");
      line.append(el("a", { href: address }, name));
    });
    return line;
  }

  // ---------- Moving through the quiz ----------

  /* The answers live in this browser tab only, so that a reload does not lose them. */
  function remember() {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ step, answers, sent }));
    } catch (error) {
      // Storage can be switched off. The quiz works without it.
    }
  }

  function recall() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE));
      if (saved && saved.answers) {
        answers = saved.answers;
        sent = saved.sent || sent;
        step = reachable(saved.step);
      }
    } catch (error) {
      answers = {};
    }
  }

  /* Never further than the first unanswered question. */
  function reachable(wanted) {
    const gap = steps.findIndex((s) => s.id && !(s.id in answers));
    const last = gap === -1 ? steps.length - 1 : gap;
    return Math.max(-1, Math.min(wanted, last));
  }

  function go(to) {
    step = reachable(to);
    remember();
    try {
      history.pushState({ step }, "");
      moves++;
    } catch (error) {
      moves = 0;
    }
    draw();
  }

  function back() {
    if (moves > 0) history.back();
    else go(step - 1);
  }

  window.addEventListener("popstate", (event) => {
    moves = Math.max(0, moves - 1);
    step = reachable(event.state && Number.isInteger(event.state.step) ? event.state.step : -1);
    remember();
    draw();
  });

  function restart() {
    answers = {};
    go(-1);
  }

  function draw() {
    const current = steps[step];
    const view = !current ? "start" : current.id ? "question" : current.kind;
    for (const id of ["start", "question", "halfway", "result"]) $(id).hidden = id !== view;
    $("how").hidden = view === "question" || view === "halfway";
    $("scales-later").hidden = view !== "start";
    $("scales").hidden = view === "start";

    if (view === "question") drawQuestion(current);
    if (view === "halfway") drawHalfway();
    if (view === "result") drawResult();

    window.scrollTo(0, 0);
    if (view !== "start") {
      const heading = $(view).querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  // ---------- Questions ----------

  function optionsFor(s) {
    const rows = { view: CONTENT.viewRows, statement: CONTENT.statementRows }[s.kind];
    if (rows) return rows.map((label, i) => [i + 1, label]);
    if (s.kind === "mode") return s.options.map((o) => [o.id, o.label]);
    if (s.kind === "guess") return Array.from({ length: 11 }, (_, n) => [n, String(n)]);
  }

  function choose(s, value, button) {
    if (!ready) return;
    ready = false;
    answers[s.id] = value;
    for (const other of button.parentNode.querySelectorAll("button")) {
      other.classList.toggle("chosen", other === button);
      other.setAttribute("aria-pressed", other === button);
    }
    setTimeout(() => go(step + 1), 200);
  }

  const isStatement = (s) => s.kind === "view" || s.kind === "statement"; // about the city or about the person

  function drawQuestion(s) {
    const number = questions.indexOf(s) + 1;
    const label = s.kind === "statement"
      ? fill(page.you, { n: number - cityCount, all: questions.length - cityCount })
      : fill(page.city, { n: number, all: cityCount });

    const progress = el("div", {
      class: "progress",
      role: "progressbar",
      "aria-label": page.answered,
      "aria-valuemin": 0,
      "aria-valuemax": questions.length,
      "aria-valuenow": number - 1,
    });
    questions.forEach((_, i) => {
      const classes = [i < number - 1 ? "done" : "", i === cityCount - 1 ? "half" : ""].join(" ").trim();
      progress.append(el("i", { class: classes || null }));
    });

    const answered = s.id in answers;
    const bar = el(
      "div",
      { class: "bar" },
      el("button", { class: "plain", type: "button", onclick: back }, page.back),
      el("span", { class: "label" }, label),
      el("button", { class: "plain", type: "button", onclick: () => go(step + 1), hidden: answered ? null : "" }, page.next)
    );
    if (!answered) bar.append(el("span", { "aria-hidden": "true" })); // keeps the label in the middle

    const layout = { guess: "rows numbers", mode: "rows pairs" }[s.kind] || "rows";
    const rows = el("div", { class: layout, role: "group", "aria-label": page.answer });
    for (const [value, text] of optionsFor(s)) {
      const chosen = answers[s.id] === value;
      const button = el("button", { type: "button", class: chosen ? "chosen" : null, "aria-pressed": String(chosen) }, text);
      button.addEventListener("click", () => choose(s, value, button));
      rows.append(button);
    }
    if (isStatement(s)) rows.append(el("p", { class: "label keys" }, page.keys));
    if (s.kind === "guess") rows.append(el("p", { class: "label" }, page.guessNote));

    const lead = { view: CONTENT.viewAsk, statement: CONTENT.statementAsk }[s.kind];
    $("question").replaceChildren(
      bar,
      progress,
      el(
        "div",
        { class: "ask" },
        el("div", null, lead ? el("p", { class: "label" }, lead) : null, el("h1", null, s.ask)),
        rows
      )
    );
    ready = false;
    setTimeout(() => (ready = true), 250);
  }

  document.addEventListener("keydown", (event) => {
    const s = steps[step];
    if (!s || !isStatement(s)) return;
    if (event.ctrlKey || event.metaKey || event.altKey || !/^[1-5]$/.test(event.key)) return;
    $("question").querySelectorAll(".rows button")[Number(event.key) - 1].click();
  });

  // ---------- The compass ----------

  const sign = (zone) => Math.sign(zone);
  const placeName = (c) => CONTENT.places[`${sign(c.x.zone)},${sign(c.y.zone)}`];
  const placeParts = (c) => placeName(c).split(/(?<=,) /); // the best place for a line break is after the comma

  function board(c, line) {
    const title = el("h1", null, ...placeParts(c).flatMap((part) => [el("span", null, part), " "]));
    return el(
      "div",
      { class: "platform" },
      el("div", { class: "board" }, title, line ? el("p", null, line) : null),
      el("div", { class: "edge", "aria-hidden": "true" })
    );
  }

  // Positions run from -1 to 1. The plot goes a little further, so that a dot at the very end is still whole.
  const EDGE = 1.1;
  // The thin lines stand halfway between the totals 3 and 4 (leaning starts) and 7 and 8 (firm starts).
  const ZONE_LINES = [-7.5 / 12, -3.5 / 12, 3.5 / 12, 7.5 / 12];

  function plot(c) {
    const picture = svg("svg", { viewBox: `${-EDGE} ${-EDGE} ${2 * EDGE} ${2 * EDGE}` });
    const rule = (x1, y1, x2, y2, colour, width) =>
      svg("line", { x1, y1, x2, y2, stroke: colour, "stroke-width": width, "vector-effect": "non-scaling-stroke" });
    for (const at of ZONE_LINES) {
      picture.append(rule(at, -EDGE, at, EDGE, "var(--faint)", 1), rule(-EDGE, at, EDGE, at, "var(--faint)", 1));
    }
    picture.append(rule(0, -EDGE, 0, EDGE, "var(--ink)", 1.5), rule(-EDGE, 0, EDGE, 0, "var(--ink)", 1.5));
    picture.append(
      svg("rect", { x: -EDGE, y: -EDGE, width: 2 * EDGE, height: 2 * EDGE, fill: "none", stroke: "var(--line)", "stroke-width": 2, "vector-effect": "non-scaling-stroke" })
    );
    const mark = svg("g", { class: "mark", style: `transform: translate(${c.x.position}px, ${-c.y.position}px)` });
    mark.append(
      svg("ellipse", { rx: c.x.spread, ry: c.y.spread, fill: "var(--yellow)", "fill-opacity": 0.75, stroke: "var(--ink)", "stroke-width": 1, "vector-effect": "non-scaling-stroke" }),
      svg("circle", { r: 0.045, fill: "var(--ink)", stroke: "var(--paper)", "stroke-width": 2, "vector-effect": "non-scaling-stroke" })
    );
    picture.append(mark);

    // Each label sits on the side of its line that the dot is not on.
    const above = c.y.position < 0;
    const left = c.x.position >= 0;
    const besideX = above ? "bottom: calc(50% + 12px)" : "top: calc(50% + 12px)";
    const besideY = left ? "right: calc(50% + 12px); text-align: right" : "left: calc(50% + 12px)";
    return el(
      "div",
      { class: "plot", "aria-hidden": "true" }, // the sentences beside it say the same
      picture,
      el("span", { style: `left: 8px; ${besideX}` }, CONTENT.scale.left),
      el("span", { style: `right: 8px; ${besideX}` }, CONTENT.scale.right),
      el("span", { style: `top: 8px; ${besideY}` }, CONTENT.scale.top),
      el("span", { style: `bottom: 8px; ${besideY}` }, CONTENT.scale.bottom)
    );
  }

  /* The plot with the position in words beside it, and around that whatever the page adds. */
  function where(c, first, ...more) {
    return el(
      "div",
      { class: "where" },
      plot(c),
      el(
        "div",
        { class: "words" },
        ...[
          first,
          el("p", null, `${CONTENT.whereX[c.x.zone]} ${CONTENT.whereY[c.y.zone]}`),
          el("p", { class: "label" }, page.plotNote),
          ...more,
        ].filter(Boolean)
      )
    );
  }

  function drawHalfway() {
    const c = SCORING.compass(CONTENT.views, answers);
    $("halfway").replaceChildren(
      board(c, page.halfwayLine),
      where(
        c,
        el("p", null, page.scales),
        el("h2", null, page.halfwayTitle),
        el("p", null, page.halfwayText),
        el("button", { class: "main", type: "button", onclick: () => go(step + 1) }, page.go)
      )
    );
  }

  // ---------- The result ----------

  function portrait(t) {
    const words = SCORING.strongest(t).map((key) => CONTENT.traits[key].word[t[key].level]);
    return words.length ? fill(CONTENT.portrait, { words: words.join(" and ") }) : CONTENT.portraitNone;
  }

  function scoreText(place) {
    const words = CONTENT.score;
    if (place >= 95) return words.top;
    if (place <= 5) return words.bottom;
    if (place > 45 && place < 55) return words.middle;
    if (place >= 55) return fill(words.higher, { n: Math.round(place / 10) });
    return fill(words.lower, { n: Math.round((100 - place) / 10) });
  }

  function traitRow(key, result) {
    const words = CONTENT.traits[key];
    return el(
      "div",
      { class: "trait" },
      el(
        "div",
        null,
        el("h3", null, words.name),
        el("p", { class: "label" }, words.about),
        el("p", { class: "score" }, scoreText(result.place)),
        el(
          "div",
          { class: "strip", "aria-hidden": "true" },
          el("div", { class: "band", style: `left: ${result.from}%; width: ${result.to - result.from}%` }),
          el("div", { class: "you", style: `left: ${result.place}%` })
        ),
        el("div", { class: "poles label", "aria-hidden": "true" }, el("span", null, words.word.low), el("span", null, words.word.high))
      ),
      el(
        "div",
        null,
        el("p", null, words[result.level]),
        el("p", { class: "research" }, words.finding),
        sourceLine(words.sources)
      )
    );
  }

  /* ask is a question for the reader, note is a plain closing sentence. */
  function notice(words, values, { ask, note } = {}) {
    return el(
      "div",
      { class: "notice" },
      el("h3", null, words.title),
      el("p", null, note ? `${fill(words.text, values)} ${note}` : fill(words.text, values)),
      ask ? el("p", { class: "question-back" }, fill(ask, values)) : null,
      words.sources ? sourceLine(words.sources) : null
    );
  }

  /* What the person says about the city, next to how they travel. */
  function weekNotice(c) {
    const mode = CONTENT.mode.options.find((o) => o.id === answers.mode);
    if (!mode.by) return null;
    const words = CONTENT.week;
    const view = sign(c.x.zone);
    const values = {
      by: mode.by,
      view: view === 1 ? words.views.shared : words.views.own,
      other: mode.side === 1 ? words.other.shared : words.other.own,
    };
    if (mode.side === 0) return notice(words.hired, values, { ask: words.hired.ask });
    if (view === 0) return notice(words.middle, values, { ask: words.middle.ask });
    if (view === mode.side) return notice(words.agree, values, { ask: words.agree.ask });
    return notice(words.differ, values, { ask: mode.side === -1 ? words.differ.ask.own : words.differ.ask.shared });
  }

  /* What the person thinks others in the city would answer to the question before the guess. */
  function othersNotice() {
    const words = CONTENT.others;
    const guessed = answers.guess;
    const own = Math.sign(answers[CONTENT.guess.after] - 3); // 1 agrees, -1 disagrees, 0 neither
    let kind = guessed >= 5 ? "high" : "low";
    let n = guessed;
    if (own === 1 && guessed <= 4) kind = "minority";
    if (own === 1 && guessed >= 6) kind = "majority";
    if (own === -1 && guessed >= 6) kind = "against";
    if (own === -1 && guessed <= 4) {
      kind = "majority";
      n = 10 - guessed;
    }
    return notice(words[kind], { n, poll: words.poll }, { note: words.gap });
  }

  function contrastNotice(c, t) {
    if (t.O.level === "high" && c.y.zone < 0) return notice(CONTENT.contrast.curious, {});
    if (t.O.level === "low" && c.y.zone > 0) return notice(CONTENT.contrast.practical, {});
    return null;
  }

  function drawResult() {
    const c = SCORING.compass(CONTENT.views, answers);
    const unreadable = SCORING.sameRowThroughout(CONTENT.statements, answers);
    const t = unreadable ? null : SCORING.traits(CONTENT.statements, answers);
    const line = t ? portrait(t) : null;

    const traits = el("div", { class: "section" }, el("h2", null, CONTENT.traitsTitle));
    if (t) {
      traits.append(
        el("p", { class: "lead" }, CONTENT.traitsIntro),
        ...CONTENT.traitOrder.map((key) => traitRow(key, t[key])),
        el("p", { class: "label" }, CONTENT.traitsNote)
      );
    } else {
      traits.append(
        el("p", null, CONTENT.sameRow.text),
        el("div", { class: "actions" }, el("button", { class: "main", type: "button", onclick: answerAgain }, CONTENT.sameRow.button))
      );
    }

    const notices = [weekNotice(c), othersNotice(), t ? contrastNotice(c, t) : null].filter(Boolean);
    const pictureSlot = el("div", { class: "picture", "aria-live": "polite" });

    const parts = [
      board(c, line),
      where(c, null, el("p", null, CONTENT.habit.text), sourceLine(CONTENT.habit.sources)),
      traits,
      el("div", { class: "section" }, el("h2", null, CONTENT.noticeTitle), el("div", { class: `notices of-${notices.length}` }, ...notices)),
      form && t ? researchPart() : null,
      el(
        "div",
        { class: "actions" },
        el("button", { class: "main", type: "button", onclick: () => showPicture(c, t, line, pictureSlot) }, page.save),
        el("button", { class: "plain", type: "button", onclick: restart }, page.again)
      ),
      pictureSlot,
    ];
    $("result").replaceChildren(...parts.filter(Boolean));
  }

  /* Offers to send the answers, once the person has seen the result. */
  function researchPart() {
    const words = CONTENT.research;
    const part = el("div", { class: "section" }, el("h2", null, words.title));
    if (sent.answers === JSON.stringify(answers)) {
      part.append(el("p", null, words.sent));
      return part;
    }

    const [before, after] = words.who.split("{site}");
    const place = el("input", { id: "place", type: "text", maxlength: 40, autocomplete: "address-level2" });
    const button = el("button", { class: "main", type: "submit" }, words.button);
    const status = el("p", { role: "status", tabindex: -1 });
    const ask = el(
      "form",
      { class: "send" },
      el("p", null, `${words.why} ${before}`, el("a", { href: words.site[1] }, words.site[0]), after),
      el("p", null, words.how),
      el("label", { class: "label", for: "place" }, words.place),
      place,
      button,
      status
    );
    ask.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      status.textContent = "";
      try {
        await SENDING.send(form, SENDING.line(questions, answers, sent.times + 1, place.value));
        sent = { times: sent.times + 1, answers: JSON.stringify(answers) };
        remember();
        status.textContent = words.sent;
        ask.replaceChildren(status);
        status.focus({ preventScroll: true });
      } catch (error) {
        status.textContent = words.failed;
        button.disabled = false;
      }
    });
    part.append(ask);
    return part;
  }

  function answerAgain() {
    CONTENT.statements.forEach((s) => delete answers[s.id]);
    go(steps.findIndex((s) => s.kind === "statement"));
  }

  // ---------- The picture to keep or share ----------

  async function showPicture(c, t, line, slot) {
    const font = (weight, size, wide) => `${weight} ${wide ? "expanded " : ""}${size}px "Anek Latin", Arial, sans-serif`;
    if (document.fonts) await Promise.all([document.fonts.load(font(700, 64, true)), document.fonts.load(font(600, 28))]);

    const canvas = el("canvas", { width: 1080, height: 1080 });
    const pen = canvas.getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const colour = (name) => css.getPropertyValue(`--${name}`).trim();
    const write = (text, x, y, style, ink = "ink", align = "left") => {
      pen.font = style;
      pen.fillStyle = colour(ink);
      pen.textAlign = align;
      pen.fillText(text, x, y);
    };
    const line2 = (x1, y1, x2, y2, name, width) => {
      pen.strokeStyle = colour(name);
      pen.lineWidth = width;
      pen.beginPath();
      pen.moveTo(x1, y1);
      pen.lineTo(x2, y2);
      pen.stroke();
    };

    pen.fillStyle = colour("paper");
    pen.fillRect(0, 0, 1080, 1080);

    // Board
    const title = placeParts(c);
    pen.font = font(700, 72, true);
    const widest = Math.max(...title.map((text) => pen.measureText(text).width));
    const big = font(700, Math.min(72, Math.floor((72 * 888) / widest)), true); // smaller if a line is too long
    const boardHeight = 80 + title.length * 80 + (line ? 64 : 8);
    pen.fillStyle = colour("yellow");
    pen.fillRect(48, 48, 984, boardHeight);
    title.forEach((text, i) => write(text, 96, 152 + i * 80, big));
    if (line) write(line, 96, 152 + title.length * 80, font(600, 36));

    // Compass
    const size = t ? 456 : 600;
    const top = 48 + boardHeight + 64;
    const cx = 48 + size / 2;
    const cy = top + size / 2;
    const unit = size / 2 / EDGE;
    for (const at of ZONE_LINES) {
      line2(cx + at * unit, top, cx + at * unit, top + size, "faint", 2);
      line2(48, cy + at * unit, 48 + size, cy + at * unit, "faint", 2);
    }
    line2(cx, top, cx, top + size, "ink", 3);
    line2(48, cy, 48 + size, cy, "ink", 3);
    pen.strokeStyle = colour("line");
    pen.strokeRect(48, top, size, size);
    const x = cx + c.x.position * unit;
    const y = cy - c.y.position * unit;
    pen.save();
    pen.beginPath();
    pen.rect(48, top, size, size);
    pen.clip();
    pen.globalAlpha = 0.75;
    pen.fillStyle = colour("yellow");
    pen.beginPath();
    pen.ellipse(x, y, c.x.spread * unit, c.y.spread * unit, 0, 0, Math.PI * 2);
    pen.fill();
    pen.globalAlpha = 1;
    pen.lineWidth = 2;
    pen.strokeStyle = colour("ink");
    pen.stroke();
    pen.restore();
    pen.beginPath();
    pen.arc(x, y, 12, 0, Math.PI * 2);
    pen.fillStyle = colour("ink");
    pen.fill();
    pen.lineWidth = 4;
    pen.strokeStyle = colour("paper");
    pen.stroke();
    const small = font(600, 24);
    const labelY = c.y.position < 0 ? cy - 20 : cy + 36;
    write(CONTENT.scale.left, 60, labelY, small);
    write(CONTENT.scale.right, 48 + size - 12, labelY, small, "ink", "right");
    const labelX = c.x.position >= 0 ? [cx - 16, "right"] : [cx + 16, "left"];
    write(CONTENT.scale.top, labelX[0], top + 36, small, "ink", labelX[1]);
    write(CONTENT.scale.bottom, labelX[0], top + size - 16, small, "ink", labelX[1]);

    // Traits
    if (t) {
      const from = 560;
      const wide = 472;
      const gap = 104;
      CONTENT.traitOrder.forEach((key, i) => {
        const words = CONTENT.traits[key];
        const y0 = top + i * gap;
        write(words.name, from, y0 + 20, font(600, 28));
        const after = from + pen.measureText(words.name).width + 16;
        write(words.word[t[key].level] || CONTENT.middleWord, after, y0 + 20, font(400, 26), "soft");
        pen.fillStyle = colour("track");
        pen.fillRect(from, y0 + 36, wide, 24);
        pen.fillStyle = colour("yellow");
        const left = from + (t[key].from / 100) * wide;
        const right = from + (t[key].to / 100) * wide;
        pen.fillRect(left, y0 + 36, right - left, 24);
        pen.lineWidth = 2;
        pen.strokeStyle = colour("ink");
        pen.strokeRect(left + 1, y0 + 37, right - left - 2, 22);
        pen.fillStyle = colour("ink");
        pen.fillRect(from + (t[key].place / 100) * wide - 4, y0 + 30, 8, 36);
      });
    }

    write($("name").textContent, 48, 996, font(600, 32));
    write(CONTENT.address, 48, 1032, font(400, 26), "soft");

    // canvas.toBlob would be shorter, but a browser may take seconds to answer it.
    const bytes = Uint8Array.from(atob(canvas.toDataURL("image/png").split(",")[1]), (letter) => letter.charCodeAt(0));
    const address = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
    slot.replaceChildren(
      el("p", { class: "label" }, page.pictureNote, el("a", { href: address, download: "mobility-compass.png" }, page.pictureLink), "."),
      el("img", { src: address, width: canvas.width, height: canvas.height, alt: fill(page.pictureAlt, { place: placeName(c), line: line || "" }) })
    );
    slot.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- Start ----------

  $("begin").addEventListener("click", () => go(0));
  if (!form) $("promise").textContent = CONTENT.research.promiseOff;
  for (const [name, address] of Object.values(CONTENT.sources)) {
    $("sources").append(el("li", null, el("a", { href: address }, name)));
  }
  recall();
  try {
    history.replaceState({ step }, "");
  } catch (error) {
    // Some embedded viewers do not allow this. The Back button on the page still works.
  }
  if (step >= 0) draw();
})();
