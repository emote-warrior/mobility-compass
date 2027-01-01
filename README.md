# Mobility Compass

A quiz about how Indian cities should move and about the person answering. It takes about 5 minutes and runs at https://emote-warrior.github.io/mobility-compass/.

It asks 34 questions:

- 12 statements about cities to agree or disagree with, six on each scale of the compass. One scale runs from own vehicles to buses and walking, the other from tried and tested to new ideas. People learn about the two scales after they have answered, because knowing them could steer the answers.
- 1 guess of how many people out of 10 would agree that a good street is one where cars go slowly, asked right after the person's own answer.
- 1 question about the usual way of travelling on a weekday.
- 20 short statements that measure the Big Five personality traits.

Answers stay in the browser tab. They leave it only when somebody presses "Send my answers" on the result page.

## Change it

| File | What it holds |
| :---- | :---- |
| `content.js` | Every question, result text and source |
| `index.html` | The start page and "How it works" |
| `scoring.js` | The arithmetic and the comparison with India |
| `script.js` | The pages, the plot and the picture to save |
| `send.js` | The sending of answers |
| `style.css` | The look |

There is nothing to build or install. Open `index.html` in a browser to see a change, and run `node --test` to check that the questions are still balanced and the scoring still works. Merging to `main` publishes the site.

Before you publish a change to `style.css` or a script, raise the number after `?v=` in `index.html`, in all five links. Browsers keep these files for ten minutes, and somebody who comes back within that time would otherwise get a new page with old files.

## How it scores

**Compass.** Each statement gives 2, 1, 0, -1 or -2, and six statements add up to a total between -12 and 12. A total up to 3 either way counts as the middle, 4 to 7 as leaning, and 8 or more as firm. Somebody who taps at random lands in the middle of a scale 68 per cent of the time and is called firm 3 per cent of the time. Three of the six statements on a scale point each way, so agreeing with everything leads to the middle.

**Traits.** The statements come from the [International Personality Item Pool](https://ipip.ori.org/), which is in the public domain. The black mark shows the share of 2,841 people in India who scored lower on the same four statements. The yellow band is wide enough that the full test of 300 statements landed inside it for two people in three. `analysis/india-comparison.js` rebuilds these numbers from [J. A. Johnson's open data](https://osf.io/tbmh5/).

## Collect answers

At the end people can send their answers to a Google Form. Each person arrives in the sheet behind the form as one line of text. "Split text to columns" turns the lines into these columns:

```
version,time,wide,fail,metro,counter,parking,electric,slow,guess,works,freedom,computers,entry,waste,mode,o1,e1,c1,s1,a1,o2,e2,c2,s2,a2,o3,e3,c3,s3,a3,o4,e4,c4,s4,a4,place
```

For the statements, 1 is the top row on the screen and 5 the bottom row. `guess` runs from 0 to 10. `time` is 1 when a browser tab sends for the first time, so keep only those lines to count each person once. A 0 marks a test.

To stop collecting, empty `research.form` in `content.js`. The quiz then sends nothing and does not ask.

To use another form:

1. Make a Google Form with one paragraph question. Leave "Limit to 1 response" and the collection of email addresses off, because the first asks people to sign in and the second records who they are.
2. Click Publish, then Manage, and let anyone with the link respond.
3. Click More, then "Pre-fill form", type any word in the field, click "Get link" and copy the link.
4. Paste the link into `research.form` in `content.js`, and check that `research.who` still says who collects the answers and what for.
5. Finish the quiz once, send the answers and look for them in the form. Google does not tell the quiz whether a form took the answers, so only this test shows that it works.

## What still needs checking

- The 12 statements about cities were written for this quiz. After 150 to 300 answers, check that the six statements on each scale go together and that no statement gets the same answer from nearly everybody.
- The 2,841 people chose to take the test online, in English, between 2001 and 2011. They do not represent the whole country.
- Somebody who taps at random on the 20 statements still gets a trait result. Only the same row on all 20 is caught.

## Font

[Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License in `fonts/OFL.txt`.
