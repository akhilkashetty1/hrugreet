// ─────────────────────────────────────────────────────────────
//  ✎  EDIT EVERYTHING IN THIS FILE TO MAKE IT TRULY YOURS
//  All the words on the site come from here.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  her: "Hrushithaa",
  from: "Akhil",

  // ── The heart lock ──
  passcode: "0531",
  passcodeLength: 4,
  lockHint: "Something very personal is waiting inside. Only you hold the key ♥",
  // Shown (in order) after wrong guesses
  lockMisses: [
    "Hmm, this doesn't look like Hrushithaa… sorry, try again.",
    "Sorry, my heart only opens for one person. Try again?",
    "Nope. Hrushithaa would know this one. Try again ♥",
    "Still not her… the lock is very loyal. One more try?",
  ],

  // ── Surprises on the lock screen ──
  // Every visit, and every tap, picks a random surprise with a random line. Nothing repeats until a few others have had a turn.
  // \n starts a new line. {n} is how many times she has opened the site today.
  // Use { t: "…", min: 3 } to show a line only from the 3rd visit of the day, or { t: "…", night: true } for late nights only.
  fun: {
    beard: false, // true draws Akhil with the trimmed beard

    // The very first thing she sees, once. After that it joins the other board lines.
    first: "ide aithu nimduu anyways i came all the way to see you\nlove youuu !!!",

    // Akhil walks in and holds up a board
    board: [
      "ide aithu nimduu anyways i came all the way to see you\nlove youuu !!!",
      { t: "Visit no. {n} today da.\nYour textbook is getting jealous", min: 3 },
      { t: "{n} times today?!\nIf this was attendance, you'd have 100%", min: 4 },
      "Your syllabus: 10 chapters.\nMy syllabus: only you",
      "Are you a tough question?\nBecause I can't get you out of my head",
      "You + me = the only sum\nI never get wrong",
      "Oota aytha?\nFirst food, then books, then me",
      { t: "Still awake da?\nSleep. I'll come in your dream, no exam there", night: true },
    ],
    // A paper plane pulls a banner across the top
    plane: [
      "Breaking news: she opened it AGAIN ♥",
      "This is your captain speaking: please return to your books, cutie",
      "Special delivery: one flying kiss, no signature needed",
      "Air Akhil, now boarding: all my love",
    ],
    // A shop sign drops from the top on ropes
    sign: [
      "CLOSED for studying\nOPEN for kisses",
      "Caught you!\nHogi odko ♥",
      "Offer of the day:\n1 chapter = 1 kiss",
      "Beware of boyfriend.\nHe misses you",
    ],
    // Akhil leans in from the side of the screen
    peek: [
      "Psst… are you really studying?",
      "Just checking.\nYep, still the cutest",
      "Don't mind me.\nOnly here to stare",
    ],
    // Akhil hangs upside down from the top
    hang: [
      "You turn my world upside down",
      "I've fallen for you.\nLiterally. Send help",
      "Reading this is\nyour exercise for today",
    ],
    // Akhil floats down under a big heart balloon (keep these very short)
    balloon: ["You lift me up", "Falling for you, slowly", "Just floating by to say hi"],
    // A row of tiny Akhils, one word each
    parade: [
      "You will rock this exam ♥",
      "Go study then call me",
      "We all love you too much",
    ],
    // A pretend phone notification: [title, text]
    ping: [
      ["Akhil's heart", "You have 1 missed you ♥"],
      ["Storage almost full", "99% of my brain is you. Delete? Never."],
      ["Low battery", "Akhil needs 1 hug to recharge"],
      ["Study reminder", "One hour of books, then open this again. I'll wait."],
      ["Weather today", "100% chance of me thinking about you"],
    ],
    // A giant Akhil rises from the bottom
    giant: ["BOO!\nOkay, back to books now", "My love for you,\nactual size", "I'm a big fan of yours"],

    wrong: ["0 out of 4 marks.\nPlease don't do this in the exam", "Wrong answer da!\nBut full marks for cuteness"],
    right: "Full marks!\nCome in ♥",
  },

  // Wedding / big-day countdown. Leave "" to show "date coming soon".
  // Format: "2027-02-14T10:30:00+05:30"
  weddingDate: "",

  // Optional: put your song in /assets (e.g. assets/our-song.mp3) and set the path here.
  // If empty, a soft, original music-box lullaby is generated live in the browser.
  musicUrl: "",

  // The 3D story. Each chapter morphs the particle universe into a shape.
  // shapes available: galaxy, name, rose, ring, heart
  chapters: [
    { shape: "galaxy", eyebrow: "a little universe, made for one", line: "Out of all the stars in all the skies…", sub: "scroll slowly" },
    { shape: "name",   eyebrow: "", line: "…they only ever wanted to spell one name.", sub: "" },
    { shape: "rose",   eyebrow: "", line: "So I grew you a rose that will never wilt.", sub: "touch the petals — they'll dance for you" },
    { shape: "ring",   eyebrow: "", line: "And a promise — I'll keep choosing you, every single day.", sub: "" },
    { shape: "heart",  eyebrow: "", line: "Everything I am, quietly becoming everything we are.", sub: "" },
  ],

  // "He loves me, he loves me not" — one reason per petal.
  // (The last petal is always "he loves me". I counted.)
  reasons: [
    "The way your laugh arrives a second before the joke even ends.",
    "You make ordinary days feel like they were planned on purpose.",
    "Your kindness — to everyone, especially when no one is watching.",
    "How you say my name like it's a little secret.",
    "You're the first person I want to tell everything to. Good, bad, silly.",
    "The way you love your family. It shows me what home looks like.",
    "Your patience with me. (I know. I know.)",
    "You dream big, and you make me want to dream bigger.",
    "Your voice is my favourite sound at the end of a long day.",
    "You see the best in me, even on the days I can't.",
    "You turn small moments into memories without even trying.",
    "With you, the future stopped feeling uncertain and started feeling exciting.",
  ],

  // "Open when…" letters
  letters: [
    { when: "you miss me", body: "Close your eyes for five seconds. That warm, slightly-silly feeling? That's me, thinking about you at the exact same time. Distance is just a number we're counting down. Call me — even if it's late. Especially if it's late." },
    { when: "you can't sleep", body: "Count the stars on this page instead of sheep — there are twenty-four thousand of them, and I put every single one there for you. If you're still awake after that, text me. I'll tell you the most boring story in the world until you fall asleep." },
    { when: "you're stressed", body: "Breathe in for four. Hold for four. Out for four. You have handled every hard day so far — that's a 100% success rate. Whatever it is, we'll figure it out together. You're not doing life alone anymore." },
    { when: "you need a laugh", body: "Remember: somewhere out there, I am trying to look cool and failing. Also, I bought a whole domain name just to say I love you. Who does that? (Me. For you. Obviously.)" },
    { when: "we've had a fight", body: "I'm probably already sorry. Even when we disagree, I'm on your side — I'm on our side. Come find me. Let's be annoyed at each other while holding hands." },
    { when: "you're happy", body: "Good. That's all I ever want. Now go find me and tell me why — I want to be happy with you. Your smile is the best thing that happens to my day." },
  ],

  // Our little story (leave date "" to hide it)
  story: [
    { date: "", title: "The first hello", text: "Somewhere between nervous and curious, a conversation started that hasn't really stopped since." },
    { date: "", title: "The day it became us", text: "Families, blessings, a hundred phone calls, and one very certain heart." },
    { date: "", title: "Today", text: "You're reading a website with your name on it. Yes, I bought the domain. Yes, it's yours. Forever." },
    { date: "", title: "Next", text: "A wedding, a home, and a lifetime of ordinary days I cannot wait to spend with you." },
  ],

  // Shape the particles form after she holds the heart
  finaleText: "I love you",
  finaleMessage: "This little corner of the internet is yours — it literally has your name on it. Whatever comes next, I'll be right here, building our universe, one star at a time.",

  // Hidden: revealed by tapping the tiny heart in the footer 5 times
  secretNote: "You found the secret! Here's your reward: one unlimited, never-expiring, redeemable-anytime hug. Terms & conditions: must be redeemed in person, repeatedly, forever.",
};
