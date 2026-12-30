/*
  Every word of the quiz that is not in index.html: the questions, the results and the sources.
  Change wording here. The arithmetic is in scoring.js and the page code in script.js.
*/

const CONTENT = {
  address: "emote-warrior.github.io/mobility-compass",

  // ---------- Buttons, labels and short notes ----------

  page: {
    back: "Back",
    next: "Next",
    go: "Continue",
    save: "Save as a picture",
    again: "Start again",
    city: "Your city, {n} of {all}",
    you: "You, {n} of {all}",
    answered: "Questions answered",
    answer: "Your answer",
    keys: "The keys 1 to 5 work too.",
    guessNote: "0 means nobody and 10 means everybody.",
    halfwayLine: "This is where you stand on the compass.",
    halfwayTitle: "Next, what you are like",
    halfwayText: "Say how accurate each statement is about you. Answer as you are now, not as you wish to be. It takes about 2 minutes.",
    plotNote: "The dot is you. The yellow area grows when your answers point different ways. The thin lines mark where leaning starts and where a position becomes firm.",
    pictureNote: "To save the picture, press and hold it, or ",
    pictureLink: "download it",
    pictureAlt: "Your result: {place}. {line}",
    source: "Source: ",
  },

  // ---------- Part 1: the city ----------

  // axis x: 1 is buses and walking, -1 is own vehicles. axis y: 1 is new ideas, -1 is tried and tested.
  // "first" is the end that the first option points to. Each end comes first three times out of six,
  // so tapping the top row every time leads to the middle of the compass.
  choices: [
    {
      id: "lane", axis: "x", first: 1,
      ask: "A busy road is getting one extra lane. Should it be for buses only, or for all vehicles?",
      options: ["buses only", "all vehicles"],
    },
    {
      id: "trial", axis: "y", first: 1,
      ask: "A street idea has worked well in another country. Should your city try it next month, or wait until another Indian city has tried it?",
      options: ["try it next month", "wait"],
    },
    {
      id: "project", axis: "x", first: -1,
      ask: "There is money for one project this year. Should it pay for a flyover at the busiest crossing, or for more buses on the busiest routes?",
      options: ["the flyover", "more buses"],
    },
    {
      id: "leftover", axis: "y", first: -1,
      ask: "Some money is left over at the end of the year. Should the city repair what it already has, or test a new idea?",
      options: ["repair what it has", "test a new idea"],
    },
    {
      id: "kerb", axis: "x", first: 1,
      ask: "There is an empty strip along the road outside your nearest market. Should it become a wider footpath, or parking?",
      options: ["a wider footpath", "parking"],
    },
    {
      id: "street", axis: "y", first: 1,
      ask: "The city offers to redesign the street you live on. Would you take the new design, or keep the street as it is?",
      options: ["take the new design", "keep it as it is"],
    },
    {
      id: "parking", axis: "x", first: -1,
      ask: "Should parking on a busy street be free, or charged by the hour?",
      options: ["free", "charged by the hour"],
    },
    {
      id: "crossing", axis: "y", first: -1,
      ask: "Who should run a busy crossing: a police officer, or a signal that sets its own timing with cameras?",
      options: ["a police officer", "the automatic signal"],
    },
    {
      id: "evening", axis: "x", first: 1,
      ask: "A crowded market street could be kept for people on foot every evening, or stay open to vehicles. Which would you choose?",
      options: ["people on foot only", "open to vehicles"],
    },
    {
      id: "train", axis: "y", first: 1,
      ask: "Two metro trains arrive together. One runs without a driver, as some Delhi Metro trains now do. Which one would you board?",
      options: ["the one without a driver", "the one with a driver"],
    },
    {
      id: "signal", axis: "x", first: -1,
      ask: "At a big crossing, somebody has to wait longer. Should the signal favour vehicles, or people crossing on foot?",
      options: ["vehicles", "people on foot"],
    },
    {
      id: "routes", axis: "y", first: -1,
      ask: "Suppose your city’s bus routes have not changed in 20 years. Should they stay the way people know them, or be drawn again from scratch?",
      options: ["stay as they are", "be drawn again"],
    },
  ],
  choiceRows: ["Definitely", "Probably", "I can’t choose", "Probably", "Definitely"],

  guess: {
    id: "guess",
    ask: "Out of 10 people in your city, how many would give that extra lane to buses only?",
  },

  mode: {
    id: "mode",
    ask: "On most weekdays, how do you cover the longest part of your trip?",
    // side: which end of the first scale the mode belongs to
    options: [
      { id: "foot", label: "On foot", by: "on foot", side: 1 },
      { id: "cycle", label: "Bicycle", by: "by bicycle", side: 1 },
      { id: "bus", label: "Bus", by: "by bus", side: 1 },
      { id: "metro", label: "Metro or train", by: "by metro or train", side: 1 },
      { id: "auto", label: "Auto, e-rickshaw or cab", by: "by auto, e-rickshaw or cab", side: 0 },
      { id: "scooter", label: "Motorcycle or scooter", by: "by motorcycle or scooter", side: -1 },
      { id: "car", label: "Car", by: "by car", side: -1 },
      { id: "none", label: "I stay in on most weekdays" },
    ],
  },

  // ---------- Part 2: you ----------

  // Public-domain statements from the International Personality Item Pool, with "I" added in front.
  // item: the number in the IPIP-NEO-300. key -1: agreeing points to the low end of the trait.
  statements: [
    { id: "o1", trait: "O", key: 1, item: 78, text: "I am interested in many things." },
    { id: "e1", trait: "E", key: 1, item: 2, text: "I make friends easily." },
    { id: "c1", trait: "C", key: 1, item: 130, text: "I do things according to a plan." },
    { id: "s1", trait: "S", key: -1, item: 91, text: "I get stressed out easily." },
    { id: "a1", trait: "A", key: 1, item: 34, text: "I believe that others have good intentions." },
    { id: "o2", trait: "O", key: -1, item: 203, text: "I avoid philosophical discussions." },
    { id: "e2", trait: "E", key: -1, item: 247, text: "I avoid crowds." },
    { id: "c2", trait: "C", key: -1, item: 205, text: "I waste my time." },
    { id: "s2", trait: "S", key: 1, item: 176, text: "I remain calm under pressure." },
    { id: "a2", trait: "A", key: -1, item: 249, text: "I take advantage of others." },
    { id: "o3", trait: "O", key: 1, item: 8, text: "I believe in the importance of art." },
    { id: "e3", trait: "E", key: 1, item: 57, text: "I have a lot of fun." },
    { id: "c3", trait: "C", key: 1, item: 5, text: "I complete tasks successfully." },
    { id: "s3", trait: "S", key: -1, item: 36, text: "I get irritated easily." },
    { id: "a3", trait: "A", key: -1, item: 229, text: "I insult people." },
    { id: "o4", trait: "O", key: -1, item: 273, text: "I have difficulty imagining things." },
    { id: "e4", trait: "E", key: -1, item: 212, text: "I avoid contacts with others." },
    { id: "c4", trait: "C", key: -1, item: 270, text: "I act without thinking." },
    { id: "s4", trait: "S", key: 1, item: 246, text: "I keep my cool." },
    { id: "a4", trait: "A", key: 1, item: 74, text: "I love to help others." },
  ],
  statementAsk: "How accurate is this about you?",
  statementRows: [
    "Very inaccurate",
    "Moderately inaccurate",
    "Neither accurate nor inaccurate",
    "Moderately accurate",
    "Very accurate",
  ],

  // ---------- Result: the place on the compass ----------

  // "x,y", each from -1 (own vehicles, tried and tested) to 1 (buses and walking, new ideas)
  places: {
    "1,1": "Buses and walking, new ideas",
    "1,0": "Buses and walking first",
    "1,-1": "Buses and walking, tried and tested",
    "0,1": "New ideas first",
    "0,0": "Middle of the road",
    "0,-1": "Tried and tested first",
    "-1,1": "Own vehicles, new ideas",
    "-1,0": "Own\u00a0vehicles first", // \u00a0 is a space that never breaks across lines
    "-1,-1": "Own vehicles, tried and tested",
  },
  scale: { left: "Own vehicles", right: "Buses and walking", top: "New ideas", bottom: "Tried and tested" },
  whereX: {
    2: "When a city has to choose, you put buses and people on foot ahead of cars and two-wheelers.",
    1: "When a city has to choose, you lean towards buses and people on foot.",
    0: "When a city has to choose, you give cars and two-wheelers about as much as buses and people on foot.",
    "-1": "When a city has to choose, you lean towards cars and two-wheelers.",
    "-2": "When a city has to choose, you put cars and two-wheelers ahead of buses and people on foot.",
  },
  whereY: {
    2: "You would try a new idea now, before somebody else has proved it.",
    1: "You lean towards trying new ideas.",
    0: "On new ideas you go either way, depending on the case.",
    "-1": "You lean towards what is already known to work.",
    "-2": "You want repairs and proof before anything new.",
  },
  habit: {
    text: "Psychologists call the pull of the familiar status quo bias. It can hide a better option. When a strike closed parts of the London Underground in 2014, about 1 in 20 of the travellers affected found a route they preferred and kept using it.",
    sources: ["samuelson", "larcom"],
  },

  // ---------- Result: the five traits ----------

  traitsTitle: "What you are like",
  traitsIntro: "These are the Big Five, the traits that psychologists use most to describe personality. The black mark shows where your answers place you among 2,841 people in India who took the full test of 300 statements. The yellow band allows for error: the full test landed inside it for two in three of them.",
  traitsNote: "The links between traits and travel are small. Age, income and where people live matter more.",
  portrait: "You come across as {words}.",
  portraitNone: "None of your five traits stands out.",
  middleWord: "in between",
  score: {
    top: "Higher than nearly everyone",
    higher: "Higher than about {n} in 10 people",
    middle: "Close to the middle",
    lower: "Lower than about {n} in 10 people",
    bottom: "Lower than nearly everyone",
  },
  sameRow: {
    text: "You tapped the same row on all 20 statements. Half of them point the opposite way to the other half, so the five traits cannot be read from these answers.",
    button: "Answer the 20 statements again",
  },

  traits: {
    O: {
      name: "Openness",
      about: "Curiosity, ideas and imagination",
      word: { high: "curious", low: "practical" },
      high: "You are curious about many things and ideas hold your attention. The thinking behind a new metro line may interest you as much as the trains.",
      middle: "You are curious about some things and happy to leave the rest to others.",
      low: "You keep to practical matters. You would rather know what a new metro line does for your trip than hear the thinking behind it.",
      finding: "In two surveys in Sweden, people who scored higher on openness used the car a little less.",
      sources: ["roos2020", "roos2022"],
    },
    C: {
      name: "Conscientiousness",
      about: "Planning, finishing and thinking ahead",
      word: { high: "organised", low: "spontaneous" },
      high: "You plan, finish what you start and think before you act. A bus that keeps to a timetable suits you better than one that comes when it can.",
      middle: "You plan the things that matter to you and let the rest take its course.",
      low: "You decide late and act on the spur of the moment. That works well where a bus comes every five minutes, and badly where one comes every forty.",
      finding: "Across 34 studies of drivers, people who scored higher on conscientiousness took fewer risks on the road.",
      sources: ["luo"],
    },
    E: {
      name: "Extraversion",
      about: "Company, crowds and high spirits",
      word: { high: "extroverted", low: "introverted" },
      high: "You make friends easily and crowds do not put you off. A full coach may feel like company to you.",
      middle: "You enjoy company, and you also like a trip with nobody to talk to.",
      low: "You prefer fewer people around you. A packed coach may tire you more than the distance does.",
      finding: "On trains near Chicago, people who were asked to talk to a stranger enjoyed the trip more than people who were asked to sit alone, whatever their personality. Other travellers had expected the opposite.",
      sources: ["epley"],
    },
    A: {
      name: "Agreeableness",
      about: "Trust, fairness and helping others",
      word: { high: "trusting", low: "guarded" },
      high: "You trust people and like helping them. In traffic you are probably the one who lets others go first.",
      middle: "You help people readily and stay on your guard with some of them.",
      low: "You are slower to trust people and quicker to push back. On the road, expecting mistakes from others can keep you safe.",
      finding: "Across 34 studies of drivers, people who scored lower on agreeableness drove more aggressively. It was the strongest link among the five traits.",
      sources: ["luo"],
    },
    S: {
      name: "Emotional stability",
      about: "Calm under pressure, the opposite of neuroticism",
      word: { high: "calm", low: "easily stressed" },
      high: "You keep your cool when things go wrong. If your train stalls, you find something else to do.",
      middle: "You take most delays well, and on some days they still get to you.",
      low: "Pressure and small irritations reach you quickly. A late train with no announcement is harder on you than on most people around you.",
      finding: "Among 56 rail commuters into New York, those whose journeys were harder to predict were more stressed, and tests of their saliva showed the same.",
      sources: ["evans"],
    },
  },
  traitOrder: ["O", "C", "E", "A", "S"],

  // ---------- Result: worth noticing ----------

  noticeTitle: "Worth noticing",

  week: {
    differ: {
      title: "Your view and your weekday differ",
      text: "You lean towards {view}, yet on most weekdays you go {by}. Many people are in the same position: in a survey in Ghent, Belgium, about half of 1,656 people had made their last leisure trip by a mode they did not prefer. The discomfort of such a gap is called cognitive dissonance, and travellers ease it more often by changing their view than by changing how they travel.",
      ask: { own: "What would have to change on your route for you to travel differently?", shared: "What would make you choose to go {by} even with a car at the door?" },
      sources: ["devos", "kroesen"],
    },
    agree: {
      title: "Your view and your weekday agree",
      text: "You lean towards {view}, and on most weekdays you go {by}. One may have led to the other. A study that followed the same travellers over time found that the way people travel shapes their views more than their views shape the way they travel.",
      ask: "If you had to go {other} for a month, which of your 12 choices would change?",
      sources: ["kroesen"],
    },
    middle: {
      title: "Your weekday may shape your view",
      text: "You are in the middle on this scale, and on most weekdays you go {by}. A study that followed the same travellers over time found that the way people travel shapes their views more than their views shape the way they travel.",
      ask: "If you had to go {other} for a month, which of your 12 choices would change?",
      sources: ["kroesen"],
    },
    hired: {
      title: "You travel between the two ends",
      text: "On most weekdays you go by auto, e-rickshaw or cab. You ride without owning the vehicle, and many people use it in a day. A study that followed the same travellers over time found that the way people travel shapes their views more than their views shape the way they travel.",
      ask: "Which of your 12 choices did you make as a passenger in the back seat?",
      sources: ["kroesen"],
    },
    views: { own: "cars and two-wheelers", shared: "buses and people on foot" },
    other: { own: "by bus", shared: "by car" },
  },

  others: {
    poll: "In Britain in 2020, 56% of people backed schemes for more walking and cycling, such as new cycle lanes, and they guessed that only 33% did.",
    minority: {
      title: "You think few people agree with you",
      text: "You would give the lane to buses, and you guessed that {n} in 10 people in your city would do the same. Such guesses are often too low, which psychologists call pluralistic ignorance. {poll}",
      sources: ["yougov"],
    },
    majority: {
      title: "You think most people agree with you",
      text: "You guessed that {n} in 10 people in your city would choose as you did. People tend to overestimate how many others share their view, which psychologists call the false consensus effect.",
      sources: ["ross"],
    },
    against: {
      title: "You think most people would pick buses",
      text: "You chose the other side, and you guessed that {n} in 10 people in your city would give the lane to buses. Guesses usually run lower than that. {poll}",
      sources: ["yougov"],
    },
    high: {
      title: "What you think your city wants",
      text: "You guessed that {n} in 10 people in your city would give the lane to buses. Guesses usually run lower than that. {poll}",
      sources: ["yougov"],
    },
    neutral: {
      title: "What you think your city wants",
      text: "You guessed that {n} in 10 people in your city would give the lane to buses. Guesses like this are often too low, which psychologists call pluralistic ignorance. {poll}",
      sources: ["yougov"],
    },
    gap: "Nobody seems to have measured this in an Indian city yet.",
  },

  contrast: {
    curious: {
      title: "Curious yourself, careful with your city",
      text: "You score high on openness, and you still chose the tried and tested for your city. When a trial on a road fails, everybody who uses the road pays for it, and that may be your reason.",
    },
    practical: {
      title: "Practical yourself, adventurous with your city",
      text: "You score low on openness, and you still chose new ideas for your city. Would you want the first trial on the street where you live?",
    },
  },

  // ---------- Sending the answers for research ----------

  // Answers leave the device only when somebody presses the button. To switch this off, empty form. See the README.
  research: {
    form: "https://docs.google.com/forms/d/e/1FAIpQLSfn5aFaAYMAFmYl2h-k4efGWYxM7U1zx2eLWjtUSELB0nWvlw/viewform?usp=pp_url&entry.1070802732=word",
    promiseOff: "Your answers stay on this device. Nothing is sent or saved anywhere else.", // on the start page when form is empty
    title: "Give your answers to research",
    why: "Answers like yours can show how people in a city choose, and how well they guess what others would choose.",
    who: "The answers go to the researcher behind {site}, who studies how people travel in Indian cities.",
    site: ["yellowmousepad.in", "https://yellowmousepad.in/"],
    how: "All 34 answers are sent through a Google Form, without your name, email address or phone number. The form does not show who sent them, so they cannot be removed later.",
    place: "Your city or town, if you like",
    button: "Send my answers",
    sent: "Your answers are sent. Thank you.",
    failed: "Your answers were not sent. Check your connection and try again.",
  },

  // ---------- Sources ----------

  sources: {
    roos2020: ["Roos and others, 2020", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7349195"],
    roos2022: ["Roos and others, 2022", "https://www.mdpi.com/2076-3417/12/3/1467"],
    luo: ["Luo, Ge and Qu, 2023", "https://doi.org/10.1016/j.aap.2023.106968"],
    epley: ["Epley and Schroeder, 2014", "https://faculty.haas.berkeley.edu/jschroeder/Publications/Epley%26Schroeder2014.pdf"],
    evans: ["Evans, Wener and Phillips, 2002", "https://faculty.buffalostate.edu/hennesda/morning%20rush%20hour.pdf"],
    larcom: ["Larcom, Rauch and Willems, 2017", "https://doi.org/10.1093/qje/qjx020"],
    samuelson: ["Samuelson and Zeckhauser, 1988", "https://doi.org/10.1007/BF00055564"],
    devos: ["De Vos, 2018", "https://doi.org/10.1016/j.tra.2018.08.034"],
    kroesen: ["Kroesen, Handy and Chorus, 2017", "https://doi.org/10.1016/j.tra.2017.05.013"],
    yougov: ["YouGov for Cycling UK, 2020", "https://www.cyclinguk.org/press-release/new-research-finds-public-overestimates-opposition-new-bike-lanes-50"],
    ross: ["Ross, Greene and House, 1977", "https://doi.org/10.1016/0022-1031(77)90049-X"],
  },
};

if (typeof module !== "undefined") module.exports = CONTENT;
