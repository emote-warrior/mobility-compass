/*
  Checks the scoring and the balance of the questions. Run: node --test
*/

const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const CONTENT = require("../content.js");
const SCORING = require("../scoring.js");
const SENDING = require("../send.js");

const { views, statements } = CONTENT;

/* Answers that tap the same row on every item of a list. */
const sameRow = (items, row) => Object.fromEntries(items.map((item) => [item.id, row]));

/* Statements about cities answered firmly for one end of each scale, or in the middle where the end is 0. */
function answersFor(x, y) {
  const end = { x, y };
  return Object.fromEntries(views.map((v) => [v.id, 3 + 2 * end[v.axis] * v.key]));
}

/* Statements about the person answered with the same score from 1 to 5 in the direction of each trait. */
const statementsAt = (score) =>
  Object.fromEntries(statements.map((s) => [s.id, s.key === 1 ? score : 6 - score]));

/* The questions in the order in which the quiz asks them. */
const asked = [
  ...views.flatMap((v) => (v.id === CONTENT.guess.after ? [v, CONTENT.guess] : [v])),
  CONTENT.mode,
  ...statements,
];

// ---------- The questions ----------

test("each scale has six statements, and agreeing points each way in three of them", () => {
  for (const axis of ["x", "y"]) {
    const own = views.filter((v) => v.axis === axis);
    assert.equal(own.length, 6);
    assert.equal(own.filter((v) => v.key === 1).length, 3);
  }
});

test("each trait has four statements, two of them turned round", () => {
  for (const trait of CONTENT.traitOrder) {
    const own = statements.filter((s) => s.trait === trait);
    assert.equal(own.length, 4);
    assert.equal(own.filter((s) => s.key === 1).length, 2);
  }
});

test("no two questions share an id", () => {
  const ids = asked.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("the start page and the part about sending give the right number of questions", () => {
  const page = readFileSync(`${__dirname}/../index.html`, "utf8");
  const counts = [...`${page} ${CONTENT.research.how}`.matchAll(/(\d+) (?:questions|answers are sent)/g)].map((found) => Number(found[1]));
  assert.deepEqual(counts, [asked.length, asked.length, asked.length]);
});

test("every source that a text names exists and has a secure link", () => {
  const named = [
    CONTENT.habit,
    ...Object.values(CONTENT.traits),
    ...Object.values(CONTENT.week),
    ...Object.values(CONTENT.others),
  ].flatMap((words) => words.sources || []);
  for (const key of named) assert.match(CONTENT.sources[key][1], /^https:/);
  assert.deepEqual([...new Set(named)].sort(), Object.keys(CONTENT.sources).sort());
});

// ---------- The compass ----------

test("the same row on every statement lands in the middle", () => {
  for (let row = 1; row <= 5; row++) {
    const c = SCORING.compass(views, sameRow(views, row));
    assert.deepEqual([c.x.total, c.y.total], [0, 0]);
  }
});

test("all nine places can be reached, and each has a name", () => {
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      const c = SCORING.compass(views, answersFor(x, y));
      assert.deepEqual([c.x.position, c.y.position], [x, y]);
      assert.deepEqual([c.x.zone, c.y.zone], [2 * x, 2 * y]);
      assert.ok(CONTENT.places[`${x},${y}`]);
    }
  }
});

test("an answer counts on one scale only", () => {
  const before = SCORING.compass(views, sameRow(views, 3));
  for (const view of views) {
    const after = SCORING.compass(views, { ...sameRow(views, 3), [view.id]: 5 });
    const other = view.axis === "x" ? "y" : "x";
    assert.equal(after[view.axis].total, 2 * view.key);
    assert.equal(after[other].total, before[other].total);
  }
});

test("random tapping mostly stays in the middle and is almost never called firm", () => {
  const own = views.filter((v) => v.axis === "x");
  const seen = { 0: 0, 1: 0, 2: 0 };
  for (let n = 0; n < 5 ** 6; n++) {
    const answers = sameRow(views, 3);
    own.forEach((v, i) => (answers[v.id] = (Math.floor(n / 5 ** i) % 5) + 1));
    seen[Math.abs(SCORING.compass(views, answers).x.zone)]++;
  }
  assert.ok(seen[0] / 5 ** 6 > 0.65, `middle ${seen[0] / 5 ** 6}`);
  assert.ok(seen[2] / 5 ** 6 < 0.05, `firm ${seen[2] / 5 ** 6}`);
});

// ---------- The five traits ----------

test("a trait runs from 4 to 20 whichever way its statements point", () => {
  for (const score of [1, 3, 5]) {
    const t = SCORING.traits(statements, statementsAt(score));
    for (const trait of CONTENT.traitOrder) assert.equal(t[trait].score, 4 * score);
  }
});

test("a higher score never means a lower place, and the band holds the mark", () => {
  for (const trait of CONTENT.traitOrder) {
    let last = 0;
    for (let score = 4; score <= 20; score += 0.25) {
      const place = SCORING.percentile(trait, score);
      assert.ok(place >= last && place <= 100);
      last = place;
    }
  }
  for (const score of [1, 2, 3, 4, 5]) {
    for (const t of Object.values(SCORING.traits(statements, statementsAt(score)))) {
      assert.ok(t.from <= t.place && t.place <= t.to);
    }
  }
});

test("the board names at most two traits, and only clear ones", () => {
  const high = SCORING.traits(statements, statementsAt(5));
  assert.equal(SCORING.strongest(high).length, 2);
  for (const t of Object.values(high)) assert.deepEqual([t.level, t.clear], ["high", true]);

  // Four statements close to what most people in India answer: nothing stands out.
  const usual = { ...statementsAt(4), c2: 3, e2: 3, s1: 3, s3: 3 };
  assert.deepEqual(SCORING.strongest(SCORING.traits(statements, usual)), []);
});

test("the same row on all 20 statements is noticed", () => {
  assert.equal(SCORING.sameRowThroughout(statements, sameRow(statements, 4)), true);
  assert.equal(SCORING.sameRowThroughout(statements, { ...sameRow(statements, 4), o1: 5 }), false);
});

// ---------- Sending the answers ----------

test("sending is either switched off or set up with a link that works", () => {
  const { form, who } = CONTENT.research;
  if (form) assert.ok(SENDING.target(form));
  assert.equal(who.split("{site}").length, 2);
});

test("a pre-filled link gives the address and the field, and other links are refused", () => {
  const start = "https://docs.google.com/forms/d/e/1FAIpQLSc_a-b/viewform";
  const expected = { address: "https://docs.google.com/forms/d/e/1FAIpQLSc_a-b/formResponse", field: "entry.42" };
  assert.deepEqual(SENDING.target(`${start}?usp=pp_url&entry.42=word`), expected);
  assert.deepEqual(SENDING.target(`${start}?entry.42=word`), expected);
  for (const link of ["", start, "https://forms.gle/abc", "https://example.com/forms/d/e/x/viewform?entry.42=word"]) {
    assert.equal(SENDING.target(link), null);
  }
});

test("a line has one value for each column, whatever is typed as the place", () => {
  const answers = { ...sameRow(asked, 3), guess: 0, mode: "bus" };
  const columns = SENDING.columns(asked);
  for (const place of ["", "New Delhi", 'Pune, "MH", 411001', "=SUM(A1)", "someone@example.com 9876543210"]) {
    const values = SENDING.line(asked, answers, 1, place).split(",");
    assert.equal(values.length, columns.length);
    assert.equal(values[columns.indexOf("guess")], "0");
    assert.equal(values[columns.indexOf("mode")], "bus");
    assert.doesNotMatch(values.at(-1), /[\d@="]/);
  }
});

test("the README lists the columns that are sent", () => {
  const readme = readFileSync(`${__dirname}/../README.md`, "utf8");
  assert.ok(readme.includes(`\n${SENDING.columns(asked).join(",")}\n`));
});

// ---------- The page ----------

test("the page asks for the same version of the stylesheet and of every script", () => {
  const page = readFileSync(`${__dirname}/../index.html`, "utf8");
  const links = [...page.matchAll(/(?:src|href)="(\w+\.(?:js|css))(\?v=\d+)?"/g)];
  assert.equal(links.length, 5);
  assert.ok(links[0][2]);
  assert.equal(new Set(links.map((link) => link[2])).size, 1);
});
