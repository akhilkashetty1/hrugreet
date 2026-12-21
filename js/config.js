// ─────────────────────────────────────────────────────────────
//  ✎  EDIT EVERYTHING IN THIS FILE TO MAKE IT TRULY YOURS
//  All the words on the site come from here.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  her: "Hrushithaa",
  from: "Akhil",

  // ── The heart lock ──
  // Stored as a salted SHA-256 hash so the code isn't readable in the source.
  // To change the code, run:
  //   node -e "console.log(require('crypto').createHash('sha256').update('hrushithaa-love:NEWCODE').digest('hex'))"
  // and paste the result below (replace NEWCODE with your 4 digits).
  passcodeHash: "c9347bef48b569d6cff88e8e99f111125cba954d2f9129c209280639bf1dd15c",
  passcodeLength: 4,
  lockHint: "Something very personal is waiting inside. Only you hold the key ♥",
  // Shown (in order) after wrong guesses
  lockMisses: [
    "Hmm, this doesn't look like Hrushithaa… sorry, try again.",
    "Sorry, my heart only opens for one person. Try again?",
    "Nope. Hrushithaa would know this one. Try again ♥",
    "Still not her… the lock is very loyal. One more try?",
  ],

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
