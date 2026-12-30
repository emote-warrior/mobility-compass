# Mobility Compass

A quiz about how Indian cities should move and about the person answering. It takes about 5 minutes and runs at https://emote-warrior.github.io/mobility-compass/.

It asks 34 questions:

- 12 choices between two things a city could do, six on each scale of the compass. One scale runs from own vehicles to buses and walking, the other from tried and tested to new ideas.
- 1 guess of how many people out of 10 would give a new lane to buses, asked right after the person's own answer.
- 1 question about the usual way of travelling on a weekday.
- 20 short statements that measure the Big Five personality traits.

Answers stay in the browser tab. Nothing is sent or saved.

## Change it

| File | What it holds |
| :---- | :---- |
| `content.js` | Every question, result text and source |
| `index.html` | The start page and "How it works" |
| `scoring.js` | The arithmetic and the comparison with India |
| `script.js` | The pages, the plot and the picture to save |
| `style.css` | The look |

There is nothing to build or install. Open `index.html` in a browser to see a change, and run `node --test` to check that the questions are still balanced and the scoring still works. Merging to `main` publishes the site.

## How it scores

**Compass.** Each choice gives 2, 1, 0, -1 or -2, and six choices add up to a total between -12 and 12. A total up to 3 either way counts as the middle, 4 to 7 as leaning, and 8 or more as firm. Somebody who taps at random lands in the middle of a scale 68 per cent of the time and is called firm 3 per cent of the time. Each end of a scale comes first in three of its six choices, so tapping the same row throughout leads to the middle.

**Traits.** The statements come from the [International Personality Item Pool](https://ipip.ori.org/), which is in the public domain. The black mark shows the share of 2,841 people in India who scored lower on the same four statements. The yellow band is wide enough that the full test of 300 statements landed inside it for two people in three. `analysis/india-comparison.js` rebuilds these numbers from [J. A. Johnson's open data](https://osf.io/tbmh5/).

## What still needs checking

- The 12 choices were written for this quiz. After 150 to 300 answers, check that the six choices on each scale go together and that no choice gets the same answer from nearly everybody.
- The 2,841 people chose to take the test online, in English, between 2001 and 2011. They do not represent the whole country.
- Somebody who taps at random on the 20 statements still gets a trait result. Only the same row on all 20 is caught.

## Font

[Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License in `fonts/OFL.txt`.
