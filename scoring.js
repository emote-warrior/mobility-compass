/*
  All the arithmetic of the quiz. No wording and no page code lives here,
  so that tests/scoring.test.js can check it on its own.

  Every answer is stored as the row that was tapped, 1 (top) to 5 (bottom).
*/

const SCORING = (() => {
  // ---------- The compass: six choices on each scale ----------

  // A scale total runs from -12 to +12. Someone who taps at random stays within
  // 3 of the middle about two times in three, so up to 3 counts as the middle.
  const LEANING = 4;
  const FIRM = 8;

  /* -2 firm, -1 leaning, 0 middle, 1 leaning, 2 firm */
  function zone(total) {
    const size = Math.abs(total) >= FIRM ? 2 : Math.abs(total) >= LEANING ? 1 : 0;
    return total < 0 ? -size : size;
  }

  /* choices: [{ id, axis: "x" or "y", first: 1 or -1 }]. "first" says which end the top row points to. */
  function compass(choices, answers) {
    const result = {};
    for (const axis of ["x", "y"]) {
      const values = choices.filter((c) => c.axis === axis).map((c) => (3 - answers[c.id]) * c.first); // -2 to +2
      const total = values.reduce((a, b) => a + b, 0);
      const mean = total / values.length;
      const sd = Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1));
      result[axis] = {
        total,
        position: mean / 2, // -1 to +1 on the plot
        spread: Math.max(sd / Math.sqrt(values.length) / 2, 0.1), // standard error on the same scale, never too small to see
        zone: zone(total),
      };
    }
    return result;
  }

  // ---------- The five traits: four statements on each ----------

  // counts: how many people in India scored 4, 5 ... 20 on the same four statements.
  // reach: how far the yellow band goes either side of a score, so that for two people
  // in three the full test (56 more statements on that trait) lands inside it.
  // Both come from analysis/india-comparison.js. S is neuroticism turned round.
  const INDIA = {
    O: { reach: 2.05, counts: [1, 0, 0, 4, 11, 18, 40, 70, 126, 186, 235, 317, 432, 394, 346, 326, 281] },
    C: { reach: 1.8, counts: [2, 7, 18, 24, 61, 75, 136, 178, 220, 276, 312, 343, 341, 294, 240, 142, 122] },
    E: { reach: 2, counts: [6, 11, 26, 38, 87, 114, 161, 196, 250, 260, 307, 327, 312, 272, 192, 135, 109] },
    A: { reach: 1.75, counts: [2, 1, 0, 1, 5, 16, 30, 50, 73, 131, 209, 280, 425, 449, 472, 404, 236] },
    S: { reach: 2.35, counts: [29, 39, 53, 74, 117, 129, 197, 204, 268, 278, 311, 254, 284, 195, 139, 98, 116] },
  };

  /* Share of people who scored lower, counting half of those who tied: 0 to 100. */
  function percentile(trait, score) {
    const { counts } = INDIA[trait];
    const people = counts.reduce((a, b) => a + b, 0);
    const at = (whole) => {
      const below = counts.slice(0, whole - 4).reduce((a, b) => a + b, 0);
      return ((below + counts[whole - 4] / 2) / people) * 100;
    };
    const s = Math.min(20, Math.max(4, score));
    const low = Math.floor(s);
    return at(low) + (at(Math.ceil(s)) - at(low)) * (s - low);
  }

  /* statements: [{ id, trait, key: 1 or -1 }]. key -1 marks a statement that points to the low end. */
  function traits(statements, answers) {
    const result = {};
    for (const trait of Object.keys(INDIA)) {
      const score = statements
        .filter((s) => s.trait === trait)
        .reduce((sum, s) => sum + (s.key === 1 ? answers[s.id] : 6 - answers[s.id]), 0); // 4 to 20
      const place = percentile(trait, score);
      const from = percentile(trait, score - INDIA[trait].reach);
      const to = percentile(trait, score + INDIA[trait].reach);
      const level = place > 200 / 3 ? "high" : place < 100 / 3 ? "low" : "middle";
      result[trait] = {
        score,
        place,
        from,
        to,
        level,
        clear: (level === "high" && from > 50) || (level === "low" && to < 50),
      };
    }
    return result;
  }

  /* The one or two clear traits that stand furthest from the middle, for the line on the board. */
  function strongest(results) {
    return Object.keys(results)
      .filter((t) => results[t].clear)
      .sort((a, b) => Math.abs(results[b].place - 50) - Math.abs(results[a].place - 50))
      .slice(0, 2);
  }

  /* The same row on all 20 statements cannot be read, because half of them point the other way. */
  function sameRowThroughout(statements, answers) {
    return new Set(statements.map((s) => answers[s.id])).size === 1;
  }

  return { compass, zone, percentile, traits, strongest, sameRowThroughout, INDIA };
})();

if (typeof module !== "undefined") module.exports = SCORING;
