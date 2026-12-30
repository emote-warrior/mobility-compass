/*
  Rebuilds the comparison table in scoring.js.

  Data: J. A. Johnson's public IPIP-NEO-300 answers, file IPIP300.dat (103 MB),
  from https://osf.io/tbmh5/. The file is not kept in this repository.

  Usage: node analysis/india-comparison.js path/to/IPIP300.dat

  Each line is one person: country in columns 23 to 33, then 300 answers of one
  digit from column 34. 0 means no answer. Answers to reversed statements are
  already turned round in the file, so 5 is always the high end of the trait.
*/

// The four statements used for each trait, by their number in the IPIP-NEO-300.
// N is neuroticism; the quiz reports its opposite, emotional stability.
const USED = {
  O: [78, 8, 203, 273],
  C: [130, 5, 205, 270],
  E: [2, 57, 247, 212],
  A: [34, 74, 249, 229],
  N: [91, 36, 176, 246],
};

const isIndia = (line) => line.slice(22, 33).trim() === "India";
const answer = (line, item) => Number(line[32 + item]);
const sum = (values) => values.reduce((a, b) => a + b, 0);

function variance(values) {
  const mean = sum(values) / values.length;
  return sum(values.map((v) => (v - mean) ** 2)) / (values.length - 1);
}

/* Every fifth statement belongs to the same trait, in the order N, E, O, A, C. */
function otherStatements(trait) {
  const all = Array.from({ length: 300 }, (_, k) => k + 1);
  return all.filter((i) => "NEOAC"[(i - 1) % 5] === trait && !USED[trait].includes(i));
}

/* Turns a score of 4 to 20 into the share of people who scored lower, 0 to 100. */
function percentiles(counts) {
  const people = sum(counts);
  const at = (whole) => ((sum(counts.slice(0, whole - 4)) + counts[whole - 4] / 2) / people) * 100;
  return (score) => {
    const s = Math.min(20, Math.max(4, score));
    const low = Math.floor(s);
    return at(low) + (at(Math.ceil(s)) - at(low)) * (s - low);
  };
}

function summarise(lines) {
  const out = {};
  for (const trait of Object.keys(USED)) {
    const rest = otherStatements(trait);
    const people = lines
      .map((line) => {
        const short = USED[trait].map((i) => answer(line, i));
        const long = rest.map((i) => answer(line, i)).filter((a) => a > 0);
        return { short, score: sum(short), long: long.length >= 50 ? sum(long) / long.length : null };
      })
      .filter((p) => p.short.every((a) => a >= 1 && a <= 5));

    const counts = new Array(17).fill(0); // how many people scored 4, 5 ... 20
    people.forEach((p) => counts[p.score - 4]++);
    const place = percentiles(counts);

    // Where the other 56 statements on the same trait put each person, 0 to 100.
    const both = people.filter((p) => p.long !== null);
    const sorted = both.map((p) => p.long).sort((a, b) => a - b);
    both.forEach((p) => (p.full = (100 * sorted.findIndex((v) => v >= p.long)) / sorted.length));

    // The band: how far to go either side of a score so that two people in three
    // have their place on the other 56 statements inside it.
    const inside = (reach) =>
      both.filter((p) => p.full >= place(p.score - reach) && p.full <= place(p.score + reach)).length / both.length;
    let reach = 0.5;
    while (inside(reach) < 2 / 3) reach += 0.05;

    // Traits strong enough to be named on the board: outer third, whole band on one side of the middle.
    const named = both.filter(
      (p) =>
        (place(p.score) > 200 / 3 && place(p.score - reach) > 50) ||
        (place(p.score) < 100 / 3 && place(p.score + reach) < 50)
    );
    const right = named.filter((p) => p.full > 50 === place(p.score) > 50);

    const parts = sum(USED[trait].map((_, k) => variance(people.map((p) => p.short[k]))));
    out[trait] = {
      people: people.length,
      counts,
      reach,
      inside: inside(reach),
      named: named.length / both.length,
      right: right.length / named.length,
      alpha: (4 / 3) * (1 - parts / variance(people.map((p) => p.score))), // Cronbach's alpha
    };
  }
  return out;
}

async function main(path) {
  const lines = [];
  const reader = require("readline").createInterface({
    input: require("fs").createReadStream(path, "latin1"),
  });
  for await (const line of reader) if (isIndia(line)) lines.push(line);
  console.log(`${lines.length} people in India`);
  const share = (v) => `${Math.round(v * 100)}%`;
  for (const [trait, r] of Object.entries(summarise(lines))) {
    console.log(
      `${trait}: ${r.people} people, band ${r.reach.toFixed(2)} either side holds ${share(r.inside)}, ` +
        `named ${share(r.named)}, of which on the right side ${share(r.right)}, alpha ${r.alpha.toFixed(2)}\n` +
        `   counts ${r.counts.join(", ")}`
    );
  }
}

if (typeof module !== "undefined") {
  module.exports = { summarise, isIndia, USED };
  if (require.main === module) main(process.argv[2]);
}
