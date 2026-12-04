/* Plot Twist — a life sim made for Margaux
   Plain JavaScript, no build step. Saves to this device automatically,
   and to the cloud (via /api/save) so she can switch between phone and laptop. */
(function () {
  "use strict";

  const SAVE_KEY = "plottwist-save-v1";
  const CLOUD_KEY = "plottwist-cloud-v1";
  const VERSION = 1;
  const TOWN = "Willow Bay";
  const MUSICAL = "Comet Girl: The Musical";

  // ---------------------------------------------------------------- data
  const NEEDS = [
    { id: "energy", label: "Energy", color: "#7b5cff", decay: 4 },
    { id: "hunger", label: "Hunger", color: "#ff8a3d", decay: 6 },
    { id: "fun", label: "Fun", color: "#ff5fa2", decay: 3 },
    { id: "social", label: "Social", color: "#1fb5a6", decay: 2.5 },
    { id: "inspiration", label: "Inspiration", color: "#ffb020", decay: 2 },
    { id: "hygiene", label: "Hygiene", color: "#3aa0ff", decay: 3 },
  ];

  const SKILLS = [
    { id: "drawing", label: "Drawing", em: "✏️" },
    { id: "acting", label: "Acting", em: "🎭" },
    { id: "writing", label: "Writing", em: "📓" },
    { id: "lore", label: "Comic Lore", em: "🦸" },
    { id: "driving", label: "Driving", em: "🚗" },
  ];

  const TRAITS = [
    { id: "creative", label: "Creative", desc: "Draws & writes faster. Inspiration lasts longer." },
    { id: "dramatic", label: "Dramatic", desc: "Acting comes naturally. Big feelings, big fun." },
    { id: "bookworm", label: "Bookworm", desc: "Writing boost. Reading is extra fun." },
    { id: "superfan", label: "Superfan", desc: "Comic Lore boost. Comics are extra fun." },
    { id: "nightowl", label: "Night Owl", desc: "Energy drains slower." },
    { id: "social", label: "Social Butterfly", desc: "Friendships grow faster." },
  ];

  const SKIN = ["#ffe0c7", "#f8cfae", "#e8b48f", "#c98e62", "#9a6340", "#6b4128"];
  const HAIR = ["#c8a165", "#e6c98a", "#8a5a33", "#4a2f1f", "#1f1a17", "#b5482b", "#8e6bd6", "#ff7fb0"];
  const HAIR_STYLES = [
    { id: "long", label: "Long" }, { id: "pony", label: "Ponytail" }, { id: "bun", label: "Bun" },
    { id: "bob", label: "Bob" }, { id: "curly", label: "Curly" }, { id: "pixie", label: "Short" },
  ];
  const OUTFITS = [
    { id: "overalls", label: "Overalls" }, { id: "hoodie", label: "Hoodie" },
    { id: "tee", label: "Graphic tee" }, { id: "blacks", label: "Theatre blacks" },
  ];
  const OUTFIT_COLORS = ["#ff8fa3", "#ffd166", "#8ecae6", "#b8f2c4", "#cdb4ff", "#ffffff", "#ff6f61", "#2a2140"];

  const FRIENDS = [
    { id: "mom", name: "Mom", face: "👩", bg: "#ffe6ef", blurb: "Your biggest fan. Also your driving teacher (brave)." },
    { id: "priya", name: "Priya", face: "🎭", bg: "#efeaff", blurb: "Drama Club co-conspirator. Knows every cast album by heart." },
    { id: "theo", name: "Theo", face: "🦸", bg: "#e6f6ff", blurb: "Works at Panel & Page. Will debate hero lore until closing time." },
    { id: "jas", name: "Jas", face: "🎨", bg: "#fff3e0", blurb: "Art Club friend. Owns 140 gel pens and uses all of them." },
  ];

  const SHOP = [
    { id: "easel", name: "Art easel", em: "🖼️", price: 60, desc: "Drawing XP +25%" },
    { id: "typewriter", name: "Vintage typewriter", em: "⌨️", price: 55, desc: "Writing XP +25%" },
    { id: "mirror", name: "Light-up vanity mirror", em: "🪞", price: 40, desc: "Acting XP +25%" },
    { id: "longbox", name: "Comic longbox", em: "📦", price: 35, desc: "Comic Lore XP +25%" },
    { id: "lights", name: "Fairy lights", em: "✨", price: 25, desc: "Wake up with extra Fun & Inspiration" },
    { id: "beanbag", name: "Cozy beanbag", em: "🛋️", price: 45, desc: "Reading comics is +10 Fun" },
  ];
  const ITEM_BOOST = { drawing: "easel", writing: "typewriter", acting: "mirror", lore: "longbox" };

  const POWERS = ["Ink-bending (drawings come to life)", "Flight", "Super speed", "Telekinesis", "Shapeshifting", "Weather control", "Invisibility", "Sonic voice"];
  const EMBLEMS = ["star", "bolt", "comet", "heart", "diamond"];

  // Florida Class E knowledge exam practice (rules as of 2026)
  const QUIZ = [
    { q: "An eight-sided (octagon) sign means:", a: ["Stop", "Yield", "School zone", "Railroad crossing"], c: 0 },
    { q: "A downward-pointing triangle sign means:", a: ["Yield", "Stop", "Warning", "No passing"], c: 0 },
    { q: "A flashing RED traffic light means:", a: ["Come to a full stop, then go when it's safe", "Slow down and proceed with caution", "The light is broken — ignore it", "Speed up to clear the intersection"], c: 0 },
    { q: "A flashing YELLOW traffic light means:", a: ["Slow down and proceed with caution", "Come to a full stop", "Turn right only", "Stop and wait for green"], c: 0 },
    { q: "A five-sided (pentagon) sign warns you about:", a: ["A school zone or school crossing", "A railroad crossing", "A hospital", "A no-passing zone"], c: 0 },
    { q: "A round yellow sign warns you about:", a: ["A railroad crossing ahead", "A school zone", "A sharp curve", "A dead end"], c: 0 },
    { q: "Diamond-shaped signs are used for:", a: ["Warnings about possible hazards ahead", "Speed limits", "Guide and mileage info", "Parking rules"], c: 0 },
    { q: "With a Florida learner's license, you must always drive with:", a: ["A licensed driver age 21+ in the front passenger seat", "Any friend who has a license", "A licensed driver 18+ anywhere in the car", "No one — you can drive alone in daylight"], c: 0 },
    { q: "During the first 3 months of a learner's license, you may drive:", a: ["During daylight hours only", "Until 10 p.m.", "Until 11 p.m.", "Any time with an adult"], c: 0 },
    { q: "After the first 3 months, a learner's license holder may drive until:", a: ["10 p.m.", "8 p.m.", "Midnight", "1 a.m."], c: 0 },
    { q: "Before getting a driver license at 16, a parent must certify how much supervised driving?", a: ["50 hours, with 10 at night", "20 hours, with 5 at night", "100 hours, all in daylight", "30 hours, with 10 on the highway"], c: 0 },
    { q: "Drivers under 21 in Florida lose their license if their blood alcohol level is:", a: ["0.02 or higher", "0.08 or higher", "0.05 or higher", "0.10 or higher"], c: 0 },
    { q: "An emergency vehicle with lights and siren is coming toward you. You should:", a: ["Pull over to the right edge of the road and stop", "Speed up to get out of the way", "Stop right where you are, even in an intersection", "Keep driving the same speed"], c: 0 },
    { q: "Florida's Move Over law: on a multi-lane road, when passing a stopped emergency vehicle you should:", a: ["Move out of the lane closest to it, or slow to 20 mph below the speed limit if you can't", "Honk to let them know you're there", "Speed up to pass quickly", "Stop completely in your lane"], c: 0 },
    { q: "A school bus is stopped with red lights flashing on a two-lane road. You should:", a: ["Stop — traffic in BOTH directions must stop", "Stop only if you're behind the bus", "Slow down and pass carefully", "Honk and keep going"], c: 0 },
    { q: "A solid yellow line on your side of the center line means:", a: ["No passing", "Passing is allowed", "Bike lane", "Lane ends ahead"], c: 0 },
    { q: "Can you turn right on a red light in Florida?", a: ["Yes, after a full stop, unless a sign says no", "Never", "Only if there's a green arrow", "Yes, without stopping if it's clear"], c: 0 },
    { q: "Two cars arrive at a four-way stop at the same time. Who goes first?", a: ["The driver on the right", "The driver on the left", "Whoever is bigger", "Whoever honks first"], c: 0 },
    { q: "When it's raining, Florida law says you must:", a: ["Turn on your headlights", "Turn on your hazard lights", "Drive in the left lane", "Pull over until it stops"], c: 0 },
    { q: "If your car starts to hydroplane, you should:", a: ["Ease off the gas and steer straight", "Slam on the brakes", "Turn the wheel sharply", "Speed up"], c: 0 },
    { q: "Texting while driving in Florida is:", a: ["Illegal — police can pull you over for it", "Allowed at red lights", "Allowed on empty roads", "Only illegal on highways"], c: 0 },
    { q: "Who in the car must wear a seat belt when a teen is driving?", a: ["Everyone under 18 — and the driver", "Only the driver", "Only front-seat passengers", "Nobody on short trips"], c: 0 },
    { q: "Broken white lines separate:", a: ["Lanes of traffic going the same direction", "Traffic going opposite directions", "Parking spaces", "Bike lanes"], c: 0 },
    { q: "A steady yellow light means:", a: ["The light is about to turn red — stop if you safely can", "Speed up to make it", "Same as green", "Flashing red is next"], c: 0 },
    { q: "Before changing lanes you should:", a: ["Signal, check your mirrors, and look over your shoulder", "Just signal", "Honk first", "Just check the rearview mirror"], c: 0 },
  ];
  const HANDBOOK_TIPS = [
    "Learner's license: a licensed driver 21+ must sit in the front passenger seat.",
    "First 3 months with a learner's license: daylight driving only. After that, until 10 p.m.",
    "You need 50 supervised hours (10 at night) before a license at 16.",
    "Florida's real Class E exam has 50 questions — you need 40 right (80%).",
    "School bus stopped with red lights on a two-lane road? Everyone stops — both directions.",
    "Move Over law: change lanes away from stopped emergency vehicles, or slow to 20 below the limit.",
    "Raining? Headlights on — it's the law in Florida.",
    "Hydroplaning: ease off the gas, steer straight, no slamming the brakes.",
  ];

  const MORNING = [
    "☀️ Birds are yelling outside. Good morning!",
    "🥞 You smell pancakes from the kitchen.",
    "📱 Priya sent 14 voice memos of show tunes overnight.",
    "🦸 Theo texted: “hot take incoming, call me.”",
    "🎨 Jas posted a sketch of you as a superhero. Iconic.",
    "🌧️ Rainy morning. Perfect drawing weather.",
    "🐦 A pelican is staring at you from the fence. Respect.",
  ];

  // ---------------------------------------------------------------- utils
  const $ = (sel, el = document) => el.querySelector(sel);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const H = (h, m = 0) => h * 60 + m;
  const DOW = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  const dowOf = (s) => DOW[(s.day - 1) % 7];
  const isWeekday = (s) => !["Sat", "Sun"].includes(dowOf(s));
  function fmtTime(min) {
    const h24 = Math.floor(min / 60) % 24, m = min % 60;
    const h = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h}:${String(m).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
  }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------------------------------------------------------------- state
  let S = null; // game state
  const ui = { tab: "life", view: "home", draft: null, editing: false };

  function newState(p) {
    return {
      v: VERSION, created: Date.now(), updated: Date.now(),
      player: p,
      day: 1, minute: H(9), loc: "home", pos: { room: "home", x: 6, y: 5 },
      needs: { energy: 90, hunger: 70, fun: 80, social: 70, inspiration: 75, hygiene: 85 },
      xp: { drawing: 0, acting: 0, writing: 0, lore: 0, driving: 0 },
      money: 40, grades: 85,
      rel: { mom: 60, priya: 30, theo: 20, jas: 25 },
      items: [], unread: 2,
      daily: {},
      theatre: { club: false, role: null, rehearsals: 0, performed: false, stars: 0 },
      comic: { sketches: 0, hero: null, script: 0, pages: 0, published: false, copies: 0, cons: 0, fans: 0 },
      drive: { lessons: 0, permit: false, permitDay: null, dayMin: 0, nightMin: 0, tries: 0 },
      log: [],
    };
  }

  function saveLocal() {
    if (!S) return;
    S.updated = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ }
  }
  function loadLocal() {
    try { const raw = localStorage.getItem(SAVE_KEY); return raw ? migrate(JSON.parse(raw)) : null; } catch (e) { return null; }
  }
  function migrate(s) {
    if (!s || !s.player) return null;
    const base = newState(s.player);
    // fill any fields added in later versions
    for (const k of Object.keys(base)) if (s[k] === undefined) s[k] = base[k];
    for (const k of ["needs", "xp", "rel", "theatre", "comic", "drive"]) s[k] = Object.assign({}, base[k], s[k]);
    return s;
  }
  function getCloud() { try { return JSON.parse(localStorage.getItem(CLOUD_KEY) || "null"); } catch (e) { return null; } }
  function setCloud(c) { try { c ? localStorage.setItem(CLOUD_KEY, JSON.stringify(c)) : localStorage.removeItem(CLOUD_KEY); } catch (e) {} }

  // ---------------------------------------------------------------- mechanics
  const hasTrait = (t) => S.player.traits.includes(t);
  const owns = (id) => S.items.includes(id);
  function mood() { return Math.round(NEEDS.reduce((a, n) => a + S.needs[n.id], 0) / NEEDS.length); }
  function moodInfo(m = mood()) {
    if (m >= 75) return { label: "Very happy", color: "#35c46a" };
    if (m >= 55) return { label: "Feeling fine", color: "#1fb5a6" };
    if (m >= 35) return { label: "Uncomfortable", color: "#ffb020" };
    return { label: "Miserable", color: "#ff5a5f" };
  }
  function level(xp) { let L = 0; while (L < 10 && xp >= 50 * (L + 1) * (L + 2)) L++; return L; }
  function lvl(id) { return level(S.xp[id]); }
  function levelProgress(xp) {
    const L = level(xp); if (L >= 10) return 1;
    const lo = 50 * L * (L + 1), hi = 50 * (L + 1) * (L + 2);
    return (xp - lo) / (hi - lo);
  }
  function need(id, d) {
    if (id === "social" && d > 0 && hasTrait("social")) d *= 1.3;
    S.needs[id] = clamp(S.needs[id] + d, 0, 100);
  }
  function rel(id, d) { if (hasTrait("social") && d > 0) d *= 1.3; S.rel[id] = clamp(Math.round(S.rel[id] + d), 0, 100); }
  function gainXp(id, hours, base = 40) {
    const moodMult = 0.6 + (mood() / 100) * 0.7;
    let mult = 1;
    if (id === "drawing" && hasTrait("creative")) mult += 0.2;
    if (id === "writing" && (hasTrait("creative") || hasTrait("bookworm"))) mult += 0.2;
    if (id === "acting" && hasTrait("dramatic")) mult += 0.25;
    if (id === "lore" && hasTrait("superfan")) mult += 0.3;
    if (ITEM_BOOST[id] && owns(ITEM_BOOST[id])) mult += 0.25;
    const before = lvl(id);
    S.xp[id] += Math.round(base * hours * moodMult * mult);
    const after = lvl(id);
    if (after > before) {
      const sk = SKILLS.find((x) => x.id === id);
      toast(`${sk.em} ${sk.label} level ${after}!`, "star");
      log(`Reached ${sk.label} level ${after}.`);
    }
  }
  function log(msg) { S.log.unshift({ d: S.day, t: S.minute, msg }); S.log = S.log.slice(0, 40); }

  function decay(hours, sleeping) {
    for (const n of NEEDS) {
      let r = n.decay;
      if (n.id === "energy") { if (sleeping) continue; if (hasTrait("nightowl")) r *= 0.8; }
      if (n.id === "inspiration" && hasTrait("creative")) r *= 0.7;
      if (sleeping && n.id !== "energy") r *= n.id === "hunger" ? 0.35 : 0.2;
      need(n.id, -r * hours);
    }
    if (sleeping) need("energy", 13 * hours);
  }

  function advance(mins, sleeping = false) {
    let left = mins;
    while (left > 0) {
      const step = Math.min(left, H(24) - S.minute);
      decay(step / 60, sleeping);
      S.minute += step; left -= step;
      if (S.minute >= H(24)) { S.minute -= H(24); newDay(); }
    }
  }

  function newDay() {
    const wasWeekday = isWeekday(S);
    if (wasWeekday && !S.daily.school) {
      S.grades = clamp(S.grades - 4, 0, 100);
      log("Skipped school. Grades dipped.");
    }
    if (wasWeekday && S.daily.school && !S.daily.homework) S.grades = clamp(S.grades - 1, 0, 100);
    S.day += 1;
    S.daily = {};
    if (dowOf(S) === "Sat") { S.money += 20; log("Weekly allowance from Mom: +$20."); }
  }

  function wakeTime() { return isWeekday(S) ? H(6, 45) : H(9); }

  function goToSleep() {
    let mins;
    if (S.minute < H(5)) mins = wakeTime() - S.minute; // already after midnight
    else {
      // wake tomorrow: figure out tomorrow's weekday
      const tomorrowWeekday = !["Fri", "Sat"].includes(dowOf(S)); // Fri->Sat, Sat->Sun are weekends
      mins = H(24) - S.minute + (tomorrowWeekday ? H(6, 45) : H(9));
    }
    advance(mins, true);
    S.loc = "home"; S.pos = { room: "home", x: 3, y: 2 }; P = null;
    if (owns("lights")) { need("fun", 10); need("inspiration", 10); }
    const m = pick(MORNING);
    log(`Woke up. ${m}`);
    toast(`Day ${S.day} · ${dowOf(S)} — ${m}`);
    if (isWeekday(S)) setTimeout(() => toast("🎒 School starts at 8 — head to Willow Bay High."), 700);
    if (dowOf(S) === "Sat") setTimeout(() => toast("💸 Allowance day! +$20"), 1200);
    if (dowOf(S) === "Wed") setTimeout(() => toast("🦸 It's New Comic Day at Panel & Page!"), 1200);
  }

  // ---------------------------------------------------------------- places
  const LOCS = [
    { id: "home", name: "Home", em: "🏡", grad: "linear-gradient(135deg,#7b5cff,#b388ff)", sub: "Your room, your rules." },
    { id: "school", name: "Willow Bay High", em: "🏫", grad: "linear-gradient(135deg,#1fb5a6,#66d1c1)", sub: "Classes 8–3 · Clubs after school" },
    { id: "main", name: "Main Street", em: "☕", grad: "linear-gradient(135deg,#ff6f61,#ffa48f)", sub: "Panel & Page Comics · Bean There Café · Copy & Print" },
    { id: "park", name: "Park & Library", em: "🌳", grad: "linear-gradient(135deg,#35c46a,#8fe3a6)", sub: "Fresh air, big trees, quiet books." },
    { id: "playhouse", name: "Lantern Playhouse", em: "🎭", grad: "linear-gradient(135deg,#c2185b,#ff6f9a)", sub: `Now casting: ${MUSICAL}` },
    { id: "dmv", name: "License Office", em: "🪪", grad: "linear-gradient(135deg,#3a6df0,#7aa2ff)", sub: "Driver license office at the Tax Collector" },
    { id: "con", name: "Convention Hall", em: "🎪", grad: "linear-gradient(135deg,#2a2140,#5b47a8)", sub: "Willow Bay Comic Con — Saturdays" },
  ];
  function locOpen(id) {
    const m = S.minute, wd = isWeekday(S), dow = dowOf(S);
    switch (id) {
      case "home": return true;
      case "school": return wd && m >= H(7) && m < H(17, 30) ? true : "School is open weekdays 7 AM–5:30 PM";
      case "main": return m >= H(9) && m < H(21) ? true : "Main Street is open 9 AM–9 PM";
      case "park": return m >= H(7) && m < H(21) ? true : "The park is open 7 AM–9 PM";
      case "playhouse": return (wd ? m >= H(15) : m >= H(10)) && m < H(22) ? true : "Open weekdays 3–10 PM, weekends 10 AM–10 PM";
      case "dmv": return wd && m >= H(8) && m < H(16, 30) ? true : "Open weekdays 8 AM–4:30 PM";
      case "con": return dow === "Sat" && m >= H(10) && m < H(17) ? true : "Comic Con runs Saturdays 10 AM–5 PM";
    }
    return true;
  }

  // ---------------------------------------------------------------- actions
  // avail(): true or a short reason string. run(): applies effects after time passes; returns a message.
  const A = [
    // HOME
    { id: "sleep", loc: "home", em: "💤", t: "Go to sleep", mins: 0,
      avail: () => S.minute >= H(20) || S.minute < H(5) || S.needs.energy < 30 || "Not sleepy yet (after 8 PM)",
      custom: () => { goToSleep(); return null; } },
    { id: "nap", loc: "home", em: "😴", t: "Take a nap", mins: 60, avail: () => S.needs.energy < 70 || "Not tired",
      run: () => { need("energy", 22); return "Power nap complete."; } },
    { id: "breakfast", loc: "home", em: "🥞", t: "Eat breakfast", mins: 30,
      avail: () => (S.minute >= H(6) && S.minute < H(11)) ? (!S.daily.breakfast || "Already had breakfast") : "Breakfast is 6–11 AM",
      run: () => { S.daily.breakfast = 1; need("hunger", 40); need("energy", 5); return "Most important meal of the day. ✅"; } },
    { id: "snack", loc: "home", em: "🍎", t: "Grab a snack", mins: 15, run: () => { need("hunger", 20); return "Snack acquired."; } },
    { id: "dinner", loc: "home", em: "🍝", t: "Family dinner", mins: 60,
      avail: () => (S.minute >= H(17) && S.minute < H(20, 30)) ? (!S.daily.dinner || "Already ate dinner") : "Dinner is 5–8:30 PM",
      run: () => { S.daily.dinner = 1; need("hunger", 60); need("social", 15); need("fun", 5); rel("mom", 4); return "Dinner with family. Mom wants the full report on your day."; } },
    { id: "shower", loc: "home", em: "🚿", t: "Shower", mins: 30, run: () => { S.needs.hygiene = 100; need("fun", 3); return "Squeaky clean. Shower concert: 10/10."; } },
    { id: "sketch", loc: "home", em: "✏️", t: "Sketch at your desk", mins: 60,
      avail: () => S.needs.inspiration >= 12 || "Out of inspiration — read comics or go outside",
      run: () => { gainXp("drawing", 1); need("fun", 8); need("inspiration", -10); S.comic.sketches++; return `Sketchbook page #${S.comic.sketches} done.`; } },
    { id: "journal", loc: "home", em: "📓", t: "Write in your journal", mins: 60,
      avail: () => S.needs.inspiration >= 10 || "Out of inspiration",
      run: () => { gainXp("writing", 1); need("fun", 5); need("inspiration", -8); return "Three pages of plot twists and feelings."; } },
    { id: "comics", loc: "home", em: "📚", t: "Read comics", mins: 60,
      run: () => {
        const fresh = S.unread > 0; if (fresh) S.unread--;
        gainXp("lore", 1, fresh ? 50 : 30);
        need("fun", (fresh ? 22 : 12) + (owns("beanbag") ? 10 : 0) + (hasTrait("superfan") || hasTrait("bookworm") ? 6 : 0));
        need("inspiration", fresh ? 28 : 16);
        return fresh ? "Read a brand-new issue. That cliffhanger!!" : "Re-read a favorite run. Still holds up.";
      } },
    { id: "lines", loc: "home", em: "🪞", t: "Practice monologues", mins: 60,
      run: () => { gainXp("acting", 1); need("fun", hasTrait("dramatic") ? 12 : 5); return "Delivered a monologue to your mirror. The mirror wept."; } },
    { id: "homework", loc: "home", em: "📝", t: "Do homework", mins: 60,
      avail: () => !isWeekday(S) ? "No homework on weekends" : S.daily.homework ? "Already done today" : S.minute < H(15) ? "After school" : true,
      run: () => { S.daily.homework = 1; S.grades = clamp(S.grades + 2, 0, 100); need("fun", -8); return "Homework done. Algebra 2 Honors: defeated."; } },
    { id: "text", loc: "home", em: "📱", t: "Text friends", mins: 30,
      run: () => { const f = pick(FRIENDS.filter((x) => x.id !== "mom")); rel(f.id, 3); need("social", 15); return `Group chat with ${f.name} got unhinged (complimentary).`; } },
    { id: "babysit", loc: "home", em: "👶", t: "Babysit next door (+$30)", mins: 180,
      avail: () => (S.minute >= H(16) && S.minute < H(20)) ? (S.needs.energy >= 25 || "Too tired") : "Neighbors need you 4–8 PM",
      run: () => { S.money += 30; need("energy", -15); need("fun", -5); return "Babysat the twins. They now think you're a superhero. +$30"; } },
    { id: "drivered", loc: "home", em: "💻", t: "Driver Ed lesson (online)", mins: 60,
      avail: () => S.drive.permit ? "Course complete" : S.drive.lessons >= 6 ? "Course complete — take the exam!" : true,
      run: () => {
        S.drive.lessons++; gainXp("driving", 1, 20); need("fun", -6);
        if (S.drive.lessons === 6) { log("Finished the Driver Education Traffic Safety course."); return "🎓 Driver Ed course complete! Take the Class E exam at the License Office (weekdays)."; }
        return `Driver Ed lesson ${S.drive.lessons} of 6 done.`;
      } },
    { id: "handbook", loc: "home", em: "📖", t: "Study the driver handbook", mins: 45,
      avail: () => S.drive.permit ? "Already licensed to learn" : S.drive.lessons > 0 || "Start Driver Ed first",
      run: () => { gainXp("driving", 0.75, 20); return "Tip: " + pick(HANDBOOK_TIPS); } },
    { id: "drive", loc: "home", em: "🚙", t: "Practice driving with Mom", mins: 60,
      avail: () => {
        if (!S.drive.permit) return "Need a learner's license first";
        if (S.needs.energy < 20) return "Too tired to drive safely";
        const early = S.day - S.drive.permitDay < 12;
        if (S.minute < H(7)) return "Too early";
        if (early && S.minute >= H(18)) return "First 3 months: daylight only";
        if (S.minute >= H(22)) return "Learners can drive until 10 PM";
        return true;
      },
      run: () => {
        const night = S.minute >= H(18) + 60 || S.minute < H(7) + 60; // run() fires after the hour passes
        if (night) S.drive.nightMin += 60; else S.drive.dayMin += 60;
        gainXp("driving", 1, 45); rel("mom", 3); need("fun", 6);
        const lines = ["Mom only grabbed the door handle twice.", "Nailed a three-point turn!", "Parallel parking: 2 attempts. Growth!", "Mom: “Signal… SIGNAL… thank you.”", "You merged like a pro.", "Drove past the beach with the windows down."];
        const total = (S.drive.dayMin + S.drive.nightMin) / 60;
        if (total === 50) log("Logged 50 supervised hours!");
        return `${night ? "🌙 Night drive. " : ""}${pick(lines)} (${total} of 50 hrs)`;
      } },
    { id: "hero", loc: "home", em: "🦸", t: "Design your own superhero", mins: 0,
      avail: () => S.comic.sketches >= 5 || `Fill 5 sketchbook pages first (${S.comic.sketches}/5)`,
      custom: () => { openHeroDesigner(); return null; } },
    { id: "script", loc: "home", em: "✍️", t: "Write comic script", mins: 60,
      avail: () => !S.comic.hero ? "Design your hero first" : lvl("writing") < 2 ? "Needs Writing level 2" : S.comic.script >= 8 ? "Script finished!" : S.needs.inspiration >= 10 || "Out of inspiration",
      run: () => { gainXp("writing", 1, 45); need("inspiration", -8); S.comic.script = Math.min(8, S.comic.script + (lvl("writing") >= 4 ? 2 : 1));
        return S.comic.script >= 8 ? `📜 Script for ${S.comic.hero.name} #1 is DONE!` : `Script page ${S.comic.script} of 8.`; } },
    { id: "pages", loc: "home", em: "🖌️", t: "Draw comic pages", mins: 90,
      avail: () => S.comic.script < 8 ? "Finish the script first" : lvl("drawing") < 3 ? "Needs Drawing level 3" : S.comic.pages >= 8 ? "All pages drawn!" : S.needs.inspiration >= 12 || "Out of inspiration",
      run: () => { gainXp("drawing", 1.5, 45); need("inspiration", -10); S.comic.pages++; return S.comic.pages >= 8 ? "🖌️ All 8 pages inked! Time to print at Copy & Print." : `Comic page ${S.comic.pages} of 8 inked.`; } },
    { id: "shop", loc: "home", em: "🛍️", t: "Shop for your room", mins: 0, custom: () => { openShop(); return null; } },

    // SCHOOL
    { id: "class", loc: "school", em: "🎒", t: "Go to class (until 3 PM)", mins: () => H(15) - S.minute,
      avail: () => S.daily.school ? "Already went today" : (S.minute <= H(9, 30) || "Too late — class started at 8"),
      run: () => {
        S.daily.school = 1; need("hunger", 30); need("social", 20); need("fun", -8);
        S.grades = clamp(S.grades + 1, 0, 100); gainXp("writing", 1, 15); gainXp("drawing", 1, 10);
        return pick(["Survived a pop quiz.", "English class discussed plot twists. You had OPINIONS.", "Art elective: teacher held your sketch up as an example.", "Lunch table debate: who'd win in a fight. You won the argument."]);
      } },
    { id: "drama", loc: "school", em: "🎭", t: "Drama Club", mins: 120,
      avail: () => S.minute >= H(15) && S.minute < H(17, 30) || "After school, 3–5:30 PM",
      run: () => {
        const first = !S.theatre.club; S.theatre.club = true;
        gainXp("acting", 2); need("social", 18); need("fun", 15); rel("priya", 5);
        if (first) { log("Joined Drama Club!"); return "🎭 You joined Drama Club! Priya is ecstatic."; }
        return pick(["Improv games got loud.", "Practiced stage combat (safely).", "Learned a new vocal warm-up.", "Priya taught everyone a dance break."]);
      } },
    { id: "art", loc: "school", em: "🎨", t: "Art Club", mins: 120,
      avail: () => S.minute >= H(15) && S.minute < H(17, 30) || "After school, 3–5:30 PM",
      run: () => { gainXp("drawing", 2); need("inspiration", 18); need("social", 12); rel("jas", 5); S.comic.sketches++; return "Art Club! Jas lent you her best gel pen (huge)."; } },

    // MAIN STREET
    { id: "buycomic", loc: "main", em: "🛒", t: "Buy a new comic ($5)", mins: 15,
      avail: () => S.money >= 5 || "Need $5",
      run: () => { S.money -= 5; S.unread++; rel("theo", 2); gainXp("lore", 0.25); const ncd = dowOf(S) === "Wed"; if (ncd) need("fun", 10);
        return ncd ? "New Comic Day haul! Theo set one aside for you." : "Grabbed a new issue. It's on your nightstand."; } },
    { id: "theo", loc: "main", em: "💬", t: "Debate hero lore with Theo", mins: 60,
      run: () => { gainXp("lore", 1.2); need("social", 15); need("fun", 10); rel("theo", 5);
        return pick(["Theo says time travel ruins everything. You disagree, loudly.", "You explained a 40-year-old retcon from memory. Theo bowed.", "Debated who has the best team origin story. Undefeated.", "Ranked every alternate-universe version of a hero. 2 hours gone."]); } },
    { id: "cafe", loc: "main", em: "🥪", t: "Eat at Bean There Café ($8)", mins: 45,
      avail: () => S.money >= 8 || "Need $8",
      run: () => { S.money -= 8; need("hunger", 50); need("social", 6); need("fun", 5); return "Grilled cheese and tomato soup. Elite."; } },
    { id: "cafewrite", loc: "main", em: "☕", t: "Write at the café ($4 cocoa)", mins: 90,
      avail: () => S.money >= 4 || "Need $4",
      run: () => { S.money -= 4; gainXp("writing", 1.5, 48); need("inspiration", 10); need("hunger", 10); return "Wrote 1,200 words and people-watched for character ideas."; } },
    { id: "commission", loc: "main", em: "🖼️", t: "Sell an art commission", mins: 90,
      avail: () => lvl("drawing") < 2 ? "Needs Drawing level 2" : S.daily.sold ? "One commission a day" : true,
      run: () => { S.daily.sold = 1; const pay = 10 + lvl("drawing") * 6; S.money += pay; gainXp("drawing", 1); return `Drew someone's dog as a superhero. +$${pay}`; } },
    { id: "print", loc: "main", em: "🖨️", t: "Print Issue #1 ($30)", mins: 30,
      avail: () => S.comic.pages < 8 ? "Finish your comic pages first" : S.comic.published ? "Already printed!" : S.money >= 30 || "Need $30",
      run: () => { S.money -= 30; S.comic.published = true; S.comic.copies = 25; log(`Printed ${S.comic.hero.name} #1!`);
        return `📰 25 copies of ${S.comic.hero.name} #1, hot off the press! Comic Con is Saturday.`; } },

    // PARK & LIBRARY
    { id: "sketchout", loc: "park", em: "🌳", t: "Sketch in the park", mins: 60,
      run: () => { gainXp("drawing", 1); need("inspiration", 20); need("fun", 10); S.comic.sketches++; return "Sketched a very dramatic squirrel."; } },
    { id: "hangout", loc: "park", em: "🧺", t: "Hang out with friends", mins: 120,
      run: () => { need("social", 30); need("fun", 20); ["priya", "theo", "jas"].forEach((f) => rel(f, 2)); return "Picnic with Priya, Theo & Jas. Inside jokes: +3."; } },
    { id: "library", loc: "park", em: "📖", t: "Read at the library", mins: 60,
      avail: () => S.minute < H(20) || "Library closes at 8 PM",
      run: () => { gainXp("writing", 1, 30); gainXp("lore", 0.5); need("inspiration", 15); need("fun", hasTrait("bookworm") ? 14 : 8); return "Found a graphic novel you'd never heard of. Instant favorite."; } },
    { id: "walk", loc: "park", em: "🚶‍♀️", t: "Take a walk", mins: 30, run: () => { need("fun", 8); need("inspiration", 8); return "Walked the trail. Got three story ideas."; } },

    // PLAYHOUSE
    { id: "audition", loc: "playhouse", em: "🎤", t: `Audition for ${MUSICAL}`, mins: 60,
      avail: () => S.theatre.role ? `Cast as ${S.theatre.role}!` : !S.theatre.club ? "Join Drama Club first" : lvl("acting") < 2 ? "Needs Acting level 2" : true,
      run: () => {
        const score = lvl("acting") * 10 + mood() / 5 + rand(20);
        const role = score >= 60 ? "Comet Girl (the LEAD)" : score >= 42 ? "Captain Nova (supporting)" : "Ensemble Star #3";
        S.theatre.role = role; log(`Cast in ${MUSICAL} as ${role}.`);
        modal(`<div class="big">📜</div><h2>The cast list is up!</h2><p>You've been cast as <b>${esc(role)}</b> in <i>${MUSICAL}</i>.</p><p class="muted small">Rehearse 6 times at the Playhouse, then perform on Opening Night (a Friday or Saturday, 6–7:30 PM).</p><div class="btn-row"><button class="btn" data-close>Break a leg!</button></div>`);
        return null;
      } },
    { id: "rehearse", loc: "playhouse", em: "🎶", t: "Rehearse the musical", mins: 120,
      avail: () => !S.theatre.role ? "Get cast first" : S.theatre.rehearsals >= 6 ? "Show-ready!" : S.needs.energy >= 20 || "Too tired",
      run: () => { S.theatre.rehearsals++; gainXp("acting", 2, 45); need("social", 10); need("fun", 10); need("energy", -8); rel("priya", 3);
        return S.theatre.rehearsals >= 6 ? "🎶 Final dress rehearsal done. Opening Night awaits (Fri/Sat 6–7:30 PM)!" : `Rehearsal ${S.theatre.rehearsals} of 6. The big number is coming together.`; } },
    { id: "perform", loc: "playhouse", em: "🌟", t: "Opening Night!", mins: 180,
      avail: () => S.theatre.rehearsals < 6 ? "Finish rehearsals first" : S.theatre.performed ? "Show's over — what a night" : !["Fri", "Sat"].includes(dowOf(S)) ? "Opening Night is Friday or Saturday" : (S.minute >= H(18) && S.minute <= H(19, 30)) || "Curtain is 6–7:30 PM",
      run: () => {
        const lead = S.theatre.role.includes("LEAD") ? 6 : S.theatre.role.includes("supporting") ? 3 : 0;
        const score = lvl("acting") * 7 + mood() / 4 + lead + rand(15);
        const stars = clamp(Math.round(score / 15), 1, 5);
        S.theatre.performed = true; S.theatre.stars = stars; need("fun", 40); need("social", 25); rel("mom", 5); rel("priya", 6);
        log(`Opening Night: ${stars}-star performance!`);
        modal(`<div class="big">🌟</div><h2>Opening Night</h2><div class="stars">${"★".repeat(stars)}${"☆".repeat(5 - stars)}</div><p>${stars >= 4 ? "Standing ovation! Mom was the loudest person in the building." : stars >= 3 ? "Big applause — and you nailed the high note." : "A few wobbles, but the crowd loved you anyway."}</p><p class="muted small">Mom brought flowers. Priya cried (happy).</p><div class="btn-row"><button class="btn" data-close>Take a bow</button></div>`);
        return null;
      } },

    // LICENSE OFFICE
    { id: "exam", loc: "dmv", em: "📝", t: "Take the Class E Knowledge Exam", mins: 60,
      avail: () => S.drive.permit ? "You have your learner's license!" : S.drive.lessons < 6 ? `Finish Driver Ed first (${S.drive.lessons}/6)` : S.daily.exam ? "Try again tomorrow" : true,
      custom: () => { openExam(); return null; } },

    // CONVENTION HALL
    { id: "comiccon", loc: "con", em: "🎪", t: "Run a table at Comic Con", mins: 300,
      avail: () => !S.comic.published ? "Publish your comic first" : S.comic.copies <= 0 ? "Sold out! (reprints coming soon)" : S.daily.con ? "One con per Saturday" : true,
      run: () => {
        S.daily.con = 1;
        const sold = Math.min(S.comic.copies, 6 + lvl("drawing") + lvl("writing") + lvl("lore") * 2 + rand(5));
        S.comic.copies -= sold; S.comic.cons++; S.comic.fans += sold; S.money += sold * 4;
        need("fun", 35); need("social", 30); need("energy", -15); rel("theo", 4); rel("jas", 4);
        log(`Comic Con: sold ${sold} copies of ${S.comic.hero.name} #1.`);
        modal(`<div class="big">🎪</div><h2>Comic Con!</h2><p>You sold <b>${sold}</b> copies of <i>${esc(S.comic.hero.name)} #1</i> and made <b>$${sold * 4}</b>.</p><p class="muted small">Someone cosplayed as your hero. You may never recover.</p><div class="btn-row"><button class="btn" data-close>Amazing</button></div>`);
        return null;
      } },
  ];

  function actionState(a) {
    const open = locOpen(a.loc);
    if (open !== true) return open;
    if (a.avail) { const r = a.avail(); if (r !== true) return r || "Not now"; }
    return true;
  }
  function actionMins(a) { return typeof a.mins === "function" ? a.mins() : a.mins; }

  function doAction(id) {
    const a = A.find((x) => x.id === id); if (!a) return;
    const ok = actionState(a);
    if (ok !== true) { toast(ok, "bad"); return; }
    if (S.loc !== a.loc) { advance(15); S.loc = a.loc; }
    let msg;
    if (a.custom) msg = a.custom();
    else { advance(actionMins(a)); msg = a.run(); }
    if (msg) { toast(msg); log(msg); }
    afterAction();
  }

  function afterAction() {
    if (S.needs.energy <= 0) {
      toast("😵 You passed out from exhaustion!", "bad");
      log("Passed out from exhaustion.");
      S.loc = "home"; goToSleep(); S.needs.energy = Math.min(S.needs.energy, 60);
    }
    if (S.needs.hunger <= 10 && !S.daily.hungryWarn) { S.daily.hungryWarn = 1; toast("🍽️ Your stomach is growling — eat something!", "bad"); }
    if (S.needs.hygiene <= 10 && !S.daily.hygWarn) { S.daily.hygWarn = 1; toast("🚿 Time for a shower…", "bad"); }
    saveLocal();
    render();
  }

  // ---------------------------------------------------------------- world (walkable top-down 2D)
  const TILE = 48;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const NPC_LOOKS = {
    mom: { skin: "#f8cfae", hair: "#8a5a33", hairStyle: "bob", outfit: "hoodie", outfitColor: "#ff8fa3", traits: [] },
    priya: { skin: "#c98e62", hair: "#1f1a17", hairStyle: "long", outfit: "blacks", outfitColor: "#2a2140", traits: [] },
    theo: { skin: "#e8b48f", hair: "#b5482b", hairStyle: "pixie", outfit: "hoodie", outfitColor: "#35c46a", traits: [] },
    jas: { skin: "#6b4128", hair: "#1f1a17", hairStyle: "curly", outfit: "overalls", outfitColor: "#ffd166", traits: [] },
    fan1: { skin: "#ffe0c7", hair: "#8e6bd6", hairStyle: "pony", outfit: "tee", outfitColor: "#ff6f61", traits: [] },
    fan2: { skin: "#9a6340", hair: "#4a2f1f", hairStyle: "bun", outfit: "hoodie", outfitColor: "#3a6df0", traits: [] },
  };
  const toTown = (x, y) => [{ x: 6, y: 9, to: "town", at: [x, y] }];
  const ROOMS = {
    home: { name: "Home", em: "🏡", w: 14, h: 10, walls: true, floor: "#f3ecff", floor2: "#ece2fb", wall: "#8f74ff",
      hint: "Your room! Walk to your desk, bed, laptop or comic shelf.", exits: toTown(2, 5),
      objs: [
        { id: "bed", x: 1, y: 1, w: 2, h: 3, em: "🛏️", label: "Bed", color: "#d9c8ff", acts: ["sleep", "nap"] },
        { id: "desk", x: 4, y: 1, w: 3, h: 1, em: "✏️", label: "Desk", color: "#ffdcb0", acts: ["sketch", "journal", "homework", "hero", "script", "pages"] },
        { id: "laptop", x: 8, y: 1, w: 2, h: 1, em: "💻", label: "Laptop", color: "#d4eaff", acts: ["drivered", "handbook", "text", "shop"] },
        { id: "shelf", x: 11, y: 1, w: 2, h: 1, em: "📚", label: "Comic shelf", color: "#ffd0e3", acts: ["comics"] },
        { id: "mirror", x: 12, y: 4, w: 1, h: 1, em: "🪞", label: "Mirror", color: "#e3f6ff", acts: ["lines"] },
        { id: "shower", x: 12, y: 7, w: 1, h: 1, em: "🚿", label: "Shower", color: "#d8efff", acts: ["shower"] },
        { id: "fridge", x: 1, y: 7, w: 1, h: 1, em: "🧊", label: "Fridge", color: "#eef2f7", acts: ["breakfast", "snack"] },
        { id: "table", x: 3, y: 6, w: 2, h: 2, em: "🍝", label: "Kitchen table", color: "#f7d6b0", acts: ["dinner"] },
        { id: "mom", npc: "mom", x: 7, y: 7, label: "Mom", acts: ["drive", "babysit", "dinner"] },
      ] },
    town: { name: "Willow Bay", em: "🗺️", w: 18, h: 14, walls: false, outdoor: true, floor: "#bfe8b4", floor2: "#b5e2aa", path: "#f1e4c8",
      hint: "Walk to a doormat to go inside.",
      paths: (() => { const p = []; for (let x = 0; x < 18; x++) p.push([x, 5], [x, 6], [x, 12]); for (let y = 7; y < 12; y++) p.push([6, y], [11, y]); return p; })(),
      exits: [
        { x: 2, y: 4, to: "home", at: [6, 8] }, { x: 9, y: 4, to: "school", at: [6, 8] }, { x: 14, y: 4, to: "playhouse", at: [6, 8] },
        { x: 3, y: 11, to: "main", at: [6, 8] }, { x: 8, y: 11, to: "park", at: [6, 8] }, { x: 13, y: 11, to: "dmv", at: [6, 8] }, { x: 16, y: 11, to: "con", at: [6, 8] },
      ],
      objs: [
        { id: "b-home", building: "home", x: 1, y: 1, w: 4, h: 3, em: "🏡", label: "Home", color: "#a98bff" },
        { id: "b-school", building: "school", x: 7, y: 1, w: 5, h: 3, em: "🏫", label: "Willow Bay High", color: "#4cc3b4" },
        { id: "b-play", building: "playhouse", x: 13, y: 1, w: 4, h: 3, em: "🎭", label: "Playhouse", color: "#ef5a8c" },
        { id: "b-main", building: "main", x: 1, y: 8, w: 5, h: 3, em: "☕", label: "Main Street", color: "#ff8f79" },
        { id: "b-park", building: "park", x: 7, y: 8, w: 4, h: 3, em: "🌳", label: "Park & Library", color: "#4fbf72" },
        { id: "b-dmv", building: "dmv", x: 12, y: 8, w: 3, h: 3, em: "🪪", label: "License Office", color: "#5f8cf5" },
        { id: "b-con", building: "con", x: 15, y: 8, w: 3, h: 3, em: "🎪", label: "Comic Con", color: "#6a55bd" },
        { id: "t1", x: 5, y: 2, em: "🌳", deco: true }, { id: "t2", x: 12, y: 2, em: "🌳", deco: true }, { id: "t3", x: 17, y: 2, em: "🌴", deco: true },
        { id: "t4", x: 0, y: 13, em: "🌴", deco: true }, { id: "t5", x: 9, y: 13, em: "🌳", deco: true }, { id: "t6", x: 17, y: 13, em: "🌳", deco: true },
        { id: "f1", x: 4, y: 7, em: "🌷", deco: true, walk: true }, { id: "f2", x: 15, y: 7, em: "🌼", deco: true, walk: true },
      ] },
    school: { name: "Willow Bay High", em: "🏫", w: 14, h: 10, walls: true, floor: "#eaf7f5", floor2: "#e0f2ef", wall: "#4cc3b4",
      hint: "Classes 8–3 on weekdays. Clubs meet after school.", exits: toTown(9, 5),
      objs: [
        { id: "classroom", x: 1, y: 1, w: 4, h: 2, em: "📚", label: "Classroom", color: "#d4eaff", acts: ["class"] },
        { id: "lockers", x: 6, y: 1, w: 1, h: 1, em: "🗄️", deco: true, color: "#c9d6e3" },
        { id: "stage", x: 8, y: 1, w: 5, h: 2, em: "🎭", label: "Drama room", color: "#ffd0e3", acts: ["drama"] },
        { id: "priya", npc: "priya", x: 10, y: 4, label: "Priya", acts: ["drama"] },
        { id: "arttable", x: 2, y: 5, w: 3, h: 2, em: "🎨", label: "Art room", color: "#ffe9b0", acts: ["art"] },
        { id: "jas", npc: "jas", x: 5, y: 6, label: "Jas", acts: ["art"] },
      ] },
    main: { name: "Main Street", em: "☕", w: 14, h: 10, walls: true, floor: "#fbefe1", floor2: "#f6e6d4", wall: "#ff8f79",
      hint: "Panel & Page Comics, Bean There Café, and Copy & Print.", exits: toTown(3, 12),
      objs: [
        { id: "comics", x: 1, y: 1, w: 3, h: 1, em: "🦸", label: "Panel & Page Comics", color: "#d4eaff", acts: ["buycomic", "theo"] },
        { id: "theo", npc: "theo", x: 4, y: 2, label: "Theo", acts: ["theo", "buycomic"] },
        { id: "cafe", x: 6, y: 1, w: 3, h: 1, em: "🥪", label: "Bean There Café", color: "#ffdcb0", acts: ["cafe", "cafewrite"] },
        { id: "cafetable", x: 6, y: 4, w: 2, h: 1, em: "☕", label: "Café table", color: "#f3d2b5", acts: ["cafewrite", "cafe"] },
        { id: "print", x: 10, y: 1, w: 3, h: 1, em: "🖨️", label: "Copy & Print", color: "#e6e6ef", acts: ["print"] },
        { id: "board", x: 11, y: 5, w: 2, h: 1, em: "🖼️", label: "Commission board", color: "#ffe9b0", acts: ["commission"] },
      ] },
    park: { name: "Park & Library", em: "🌳", w: 14, h: 10, walls: false, outdoor: true, floor: "#c4ecbb", floor2: "#b9e6af",
      hint: "Fresh air, big trees, and a quiet library.", exits: [{ x: 6, y: 9, to: "town", at: [8, 12] }],
      objs: [
        { id: "library", x: 10, y: 1, w: 3, h: 2, em: "📖", label: "Library", color: "#f4d9a8", acts: ["library"] },
        { id: "bench", x: 2, y: 2, w: 2, h: 1, em: "✏️", label: "Sketching bench", color: "#d9b38c", acts: ["sketchout"] },
        { id: "picnic", x: 6, y: 3, w: 3, h: 2, em: "🧺", label: "Picnic blanket", color: "#ff9fb2", acts: ["hangout"] },
        { id: "p-priya", npc: "priya", x: 5, y: 4, label: "Priya", acts: ["hangout"] },
        { id: "p-jas", npc: "jas", x: 9, y: 3, label: "Jas", acts: ["hangout"] },
        { id: "trail", x: 2, y: 7, em: "🚶‍♀️", label: "Walking trail", color: "#e8dcc0", acts: ["walk"] },
        { id: "pond", x: 10, y: 6, w: 2, h: 2, em: "🦆", deco: true, color: "#9fd3ff" },
        { id: "pt1", x: 0, y: 0, em: "🌳", deco: true }, { id: "pt2", x: 13, y: 0, em: "🌳", deco: true }, { id: "pt3", x: 0, y: 9, em: "🌲", deco: true }, { id: "pt4", x: 13, y: 9, em: "🌲", deco: true },
      ] },
    playhouse: { name: "Lantern Playhouse", em: "🎭", w: 14, h: 10, walls: true, floor: "#4a3560", floor2: "#433057", wall: "#ef5a8c", dark: true,
      hint: `Now casting: ${MUSICAL}`, exits: toTown(14, 5),
      objs: [
        { id: "stage", x: 2, y: 1, w: 10, h: 2, em: "🌟", label: "The stage", color: "#b8743f", acts: ["rehearse", "perform"] },
        { id: "audition", x: 5, y: 5, w: 3, h: 1, em: "🎤", label: "Audition table", color: "#e9dcff", acts: ["audition"] },
        { id: "ph-priya", npc: "priya", x: 10, y: 4, label: "Priya", acts: ["rehearse"] },
        { id: "seats1", x: 1, y: 7, w: 3, h: 1, em: "💺", deco: true, color: "#c2185b" }, { id: "seats2", x: 10, y: 7, w: 3, h: 1, em: "💺", deco: true, color: "#c2185b" },
      ] },
    dmv: { name: "License Office", em: "🪪", w: 14, h: 10, walls: true, floor: "#eef1f6", floor2: "#e6eaf1", wall: "#5f8cf5",
      hint: "Driver license office at the Tax Collector. Open weekdays.", exits: toTown(13, 12),
      objs: [
        { id: "counter", x: 3, y: 1, w: 8, h: 1, em: "📝", label: "Exam counter", color: "#d4e2ff", acts: ["exam"] },
        { id: "chairs1", x: 2, y: 5, w: 3, h: 1, em: "💺", deco: true, color: "#c9d6e3" }, { id: "chairs2", x: 9, y: 5, w: 3, h: 1, em: "💺", deco: true, color: "#c9d6e3" },
      ] },
    con: { name: "Convention Hall", em: "🎪", w: 14, h: 10, walls: true, floor: "#eee8ff", floor2: "#e5ddfb", wall: "#6a55bd",
      hint: "Willow Bay Comic Con — Saturdays 10 to 5.", exits: toTown(16, 12),
      objs: [
        { id: "yourtable", x: 5, y: 4, w: 4, h: 1, em: "📰", label: "Your table", color: "#ffe9b0", acts: ["comiccon"] },
        { id: "booth1", x: 1, y: 1, w: 3, h: 1, em: "🦸", deco: true, color: "#ffd0e3" }, { id: "booth2", x: 10, y: 1, w: 3, h: 1, em: "🎲", deco: true, color: "#d4eaff" },
        { id: "booth3", x: 1, y: 6, w: 2, h: 1, em: "🧸", deco: true, color: "#d6f5dd" },
        { id: "fan1", npc: "fan1", x: 7, y: 6, deco: true }, { id: "fan2", npc: "fan2", x: 11, y: 5, deco: true },
      ] },
  };
  // room upgrades bought from the shop show up in her room
  const HOME_DECOR = [
    { id: "d-type", item: "typewriter", x: 3, y: 1, em: "⌨️", label: "Typewriter", color: "#ffe9b0", acts: ["journal", "script"] },
    { id: "d-easel", item: "easel", x: 7, y: 1, em: "🖼️", label: "Art easel", color: "#ffe9b0", acts: ["sketch", "pages"] },
    { id: "d-longbox", item: "longbox", x: 10, y: 1, em: "📦", label: "Comic longbox", color: "#e9dcff", acts: ["comics"] },
    { id: "d-beanbag", item: "beanbag", x: 10, y: 4, em: "🛋️", label: "Beanbag", color: "#ffc4d6", acts: ["comics"] },
    { id: "d-lights", item: "lights", x: 5, y: 0, em: "✨", deco: true, walk: true }, { id: "d-lights2", item: "lights", x: 9, y: 0, em: "✨", deco: true, walk: true },
  ];

  let P = null; // the walking player (runtime only; tile position is saved in S.pos)
  let heldDir = null;
  function syncPlayer(force) {
    if (!S) return;
    if (!S.pos || !ROOMS[S.pos.room]) S.pos = { room: "home", x: 3, y: 2 };
    if (force || !P || P.S !== S || P.room !== S.pos.room) {
      P = { S, room: S.pos.room, x: S.pos.x, y: S.pos.y, rx: S.pos.x, ry: S.pos.y, path: [], dir: 1, t: 0, target: null, focus: null };
    }
  }
  function objsOf(room) {
    const list = ROOMS[room].objs.slice();
    if (room === "home") for (const d of HOME_DECOR) if (owns(d.item)) list.push(d);
    return list;
  }
  const inObj = (o, x, y) => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1);
  function objAt(room, x, y) { return objsOf(room).find((o) => inObj(o, x, y)); }
  function exitAt(room, x, y) { return (ROOMS[room].exits || []).find((e) => e.x === x && e.y === y); }
  function blocked(room, x, y) {
    const R = ROOMS[room];
    if (x < 0 || y < 0 || x >= R.w || y >= R.h) return true;
    if (exitAt(room, x, y)) return false;
    if (R.walls && (x === 0 || y === 0 || x === R.w - 1 || y === R.h - 1)) return true;
    const o = objAt(room, x, y);
    return !!(o && !o.walk);
  }
  function findPath(room, sx, sy, goals) {
    const key = (x, y) => x + "," + y, start = key(sx, sy);
    const prev = new Map([[start, null]]); const q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift(); const k0 = key(x, y);
      if (goals.has(k0)) { const path = []; let k = k0; while (k !== start) { path.unshift(k.split(",").map(Number)); k = prev.get(k); } return path; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k) || blocked(room, nx, ny)) continue;
        if (exitAt(room, nx, ny) && !goals.has(k)) continue; // only walk through a door on purpose
        prev.set(k, k0); q.push([nx, ny]);
      }
    }
    return null;
  }
  function nearObjs() {
    if (!P) return [];
    return objsOf(P.room).filter((o) => o.acts && !o.deco && P.x >= o.x - 1 && P.x <= o.x + (o.w || 1) && P.y >= o.y - 1 && P.y <= o.y + (o.h || 1));
  }
  function currentObj() { const n = nearObjs(); return n.length ? (n.includes(P.focus) ? P.focus : n[0]) : null; }

  function tapTile(tx, ty) {
    if (!P) return;
    const o = objAt(P.room, tx, ty);
    const goals = new Set();
    if (o && o.acts && !o.deco) {
      for (let x = o.x - 1; x <= o.x + (o.w || 1); x++) for (let y = o.y - 1; y <= o.y + (o.h || 1); y++)
        if (!blocked(P.room, x, y) && !exitAt(P.room, x, y)) goals.add(x + "," + y);
      P.target = o;
    } else if (o && o.building) {
      const ex = (ROOMS[P.room].exits || []).find((e) => e.to === o.building);
      if (ex) goals.add(ex.x + "," + ex.y);
      P.target = null;
    } else {
      if (blocked(P.room, tx, ty)) return;
      goals.add(tx + "," + ty); P.target = null;
    }
    const path = findPath(P.room, P.x, P.y, goals);
    if (!path) return;
    heldDir = null;
    P.path = path; P.dest = path.length ? path[path.length - 1] : null;
    if (!path.length && P.target) { P.focus = P.target; P.target = null; renderPanel(); }
  }

  function tick(dt) {
    if (!P) return;
    const dx = P.x - P.rx, dy = P.y - P.ry, dist = Math.hypot(dx, dy);
    if (dist > 0.001) {
      const m = Math.min(dist, 5.5 * dt);
      P.rx += (dx / dist) * m; P.ry += (dy / dist) * m; P.t += dt;
      if (Math.hypot(P.x - P.rx, P.y - P.ry) < 0.001) { P.rx = P.x; P.ry = P.y; arrived(); }
      return;
    }
    let next = P.path.length ? P.path[0] : null;
    if (!next && heldDir) {
      const nx = P.x + heldDir[0], ny = P.y + heldDir[1];
      if (heldDir[0]) P.dir = heldDir[0];
      if (!blocked(P.room, nx, ny)) next = [nx, ny];
    }
    if (!next) return;
    const ex = exitAt(P.room, next[0], next[1]);
    if (ex && ex.to !== "town") {
      const open = locOpen(ex.to);
      if (open !== true) { toast("🔒 " + open, "bad"); P.path = []; heldDir = null; P.dest = null; return; }
    }
    if (P.path.length) P.path.shift();
    if (next[0] !== P.x) P.dir = next[0] > P.x ? 1 : -1;
    P.x = next[0]; P.y = next[1];
  }
  let lastPanelKey = "";
  function arrived() {
    S.pos = { room: P.room, x: P.x, y: P.y };
    const ex = exitAt(P.room, P.x, P.y);
    if (ex) { useExit(ex); return; }
    if (!P.path.length) { P.dest = null; if (P.target) { P.focus = P.target; P.target = null; } }
    const o = currentObj(), k = P.room + ":" + (o ? o.id : "");
    if (k !== lastPanelKey) renderPanel();
  }
  function useExit(ex) {
    if (ex.to !== "town") { advance(15); S.loc = ex.to; }
    S.pos = { room: ex.to, x: ex.at[0], y: ex.at[1] };
    heldDir = null; syncPlayer(true);
    saveLocal(); render();
  }

  // ---- drawing
  const spriteCache = new Map();
  function sprite(look, opts) {
    const key = JSON.stringify([look.skin, look.hair, look.hairStyle, look.outfit, look.outfitColor, opts && opts.mood != null && opts.mood < 35]);
    let im = spriteCache.get(key);
    if (!im) {
      im = new Image();
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(avatarSVG(look, opts || {}).replace("<svg ", '<svg width="120" height="150" '));
      spriteCache.set(key, im);
    }
    return im;
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function emoji(ctx, em, cx, cy, size) {
    ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(em, cx, cy);
  }
  function camera(R, VW, VH) {
    return [clamp(P.rx - (VW - 1) / 2, 0, R.w - VW), clamp(P.ry - (VH - 1) / 2, 0, R.h - VH)];
  }
  function drawWorld() {
    const cv = document.getElementById("world");
    if (!cv || !P) return;
    const R = ROOMS[P.room], ctx = cv.getContext("2d"), T = TILE;
    const VW = +cv.dataset.vw, VH = +cv.dataset.vh;
    const [camX, camY] = camera(R, VW, VH);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = R.wall || R.floor; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(DPR, 0, 0, DPR, -camX * T * DPR, -camY * T * DPR);
    const pathSet = new Set((R.paths || []).map(([x, y]) => x + "," + y));
    // floor
    for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) {
      const wall = R.walls && (x === 0 || y === 0 || x === R.w - 1 || y === R.h - 1) && !exitAt(P.room, x, y);
      if (wall) { ctx.fillStyle = R.wall; ctx.fillRect(x * T, y * T, T, T); if (y === 0) { ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(x * T, y * T + T * 0.7, T, T * 0.3); } continue; }
      ctx.fillStyle = pathSet.has(x + "," + y) ? R.path : (x + y) % 2 ? R.floor2 : R.floor;
      ctx.fillRect(x * T, y * T, T, T);
    }
    // doors / doormats
    for (const ex of R.exits || []) {
      if (R.outdoor && P.room === "town") { ctx.fillStyle = "#c98f5a"; rr(ctx, ex.x * T + 6, ex.y * T + 10, T - 12, T - 20, 6); ctx.fill(); }
      else { ctx.fillStyle = "#8a5a33"; rr(ctx, ex.x * T + 4, ex.y * T + 2, T - 8, T - 4, 6); ctx.fill(); ctx.fillStyle = "#ffcf5a"; ctx.beginPath(); ctx.arc(ex.x * T + T - 14, ex.y * T + T / 2, 3, 0, 7); ctx.fill(); }
    }
    // destination marker
    if (P.dest) { ctx.strokeStyle = "rgba(123,92,255,.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(P.dest[0] * T + T / 2, P.dest[1] * T + T * 0.75, T * 0.28, T * 0.12, 0, 0, 7); ctx.stroke(); }
    const focus = currentObj();
    const sprites = [];
    for (const o of objsOf(P.room)) {
      if (o.npc) { sprites.push({ y: o.y, look: NPC_LOOKS[o.npc], x: o.x, ry: o.y, dir: o.x > P.x ? -1 : 1, o }); continue; }
      const w = (o.w || 1) * T, h = (o.h || 1) * T, x = o.x * T, y = o.y * T;
      if (o.building) {
        const closed = locOpen(o.building) !== true;
        ctx.fillStyle = "rgba(0,0,0,.12)"; rr(ctx, x + 4, y + 10, w - 4, h - 6, 10); ctx.fill();
        ctx.fillStyle = o.color; rr(ctx, x + 2, y + 6, w - 4, h - 8, 10); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,.16)"; rr(ctx, x + 2, y + 6, w - 4, T * 0.55, 10); ctx.fill();
        const ex = (R.exits || []).find((e) => e.to === o.building);
        if (ex) { ctx.fillStyle = closed ? "#5a5270" : "#fff7e6"; rr(ctx, ex.x * T + 12, y + h - T * 0.7, T - 24, T * 0.7 - 2, 5); ctx.fill(); }
        emoji(ctx, o.em, x + w / 2, y + h * 0.42, T * 0.75);
        ctx.font = `800 ${Math.round(T * 0.26)}px Nunito, system-ui, sans-serif`; ctx.fillStyle = "#fff";
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.label, x + w / 2, y + T * 0.36);
        if (closed) { ctx.fillStyle = "rgba(42,33,64,.35)"; rr(ctx, x + 2, y + 6, w - 4, h - 8, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(T * 0.24)}px Nunito, sans-serif`; ctx.fillText("CLOSED", x + w / 2, y + h * 0.75); }
        continue;
      }
      if (o.color) {
        ctx.fillStyle = "rgba(0,0,0,.10)"; rr(ctx, x + 4, y + 7, w - 6, h - 6, 10); ctx.fill();
        ctx.fillStyle = o.color; rr(ctx, x + 3, y + 3, w - 6, h - 7, 10); ctx.fill();
      }
      emoji(ctx, o.em, x + w / 2, y + h / 2, Math.min(w, h) * (o.color ? 0.58 : 0.8));
      if (o === focus) { ctx.strokeStyle = "#7b5cff"; ctx.lineWidth = 3; rr(ctx, x + 1, y + 1, w - 2, h - 3, 12); ctx.stroke(); }
    }
    const bob = Math.hypot(P.x - P.rx, P.y - P.ry) > 0.01 ? Math.abs(Math.sin(P.t * 14)) * 3 : 0;
    sprites.push({ y: P.ry, look: S.player, x: P.rx, ry: P.ry, dir: P.dir, me: true, bob });
    sprites.sort((a, b) => a.y - b.y);
    for (const sp of sprites) {
      const w = T * 1.2, h = w * 1.25, cx = sp.x * T + T / 2, feet = sp.ry * T + T * 0.92;
      ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(cx, feet, T * 0.3, T * 0.1, 0, 0, 7); ctx.fill();
      const im = sprite(sp.look, sp.me ? { mood: mood() } : {});
      if (im.complete && im.naturalWidth) {
        ctx.save(); ctx.translate(cx, 0); if (sp.dir < 0) ctx.scale(-1, 1);
        ctx.drawImage(im, -w / 2, feet - h + 4 - (sp.bob || 0), w, h); ctx.restore();
      }
      if (sp.o && sp.o === focus) {
        ctx.font = `800 ${Math.round(T * 0.26)}px Nunito, sans-serif`; const tw = ctx.measureText(sp.o.label).width + 14;
        ctx.fillStyle = "#7b5cff"; rr(ctx, cx - tw / 2, feet - h - 16, tw, 22, 11); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(sp.o.label, cx, feet - h - 5);
      }
    }
    // evening light
    const m = S.minute;
    const night = m >= H(19) || m < H(6, 30), dusk = m >= H(17, 30) && m < H(19);
    if (night || dusk) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = night ? (R.outdoor ? "rgba(25,22,80,.38)" : "rgba(25,22,80,.12)") : (R.outdoor ? "rgba(255,120,60,.12)" : "rgba(0,0,0,0)");
      ctx.fillRect(0, 0, cv.width, cv.height);
    }
  }
  function panelHTML() {
    syncPlayer();
    const o = currentObj(), R = ROOMS[P.room];
    lastPanelKey = P.room + ":" + (o ? o.id : "");
    if (!o) return `<div class="panel-hint">${esc(R.hint)}<br><span class="small muted">Tap anywhere to walk · arrow keys or WASD on a laptop</span></div>`;
    const acts = o.acts.map((id) => A.find((a) => a.id === id)).filter(Boolean);
    return `<div class="panel-title">${o.npc ? "💬" : o.em} ${esc(o.label)}</div><div class="actions">${acts.map(actionCard).join("")}</div>`;
  }
  function renderPanel() {
    const el = document.getElementById("panel"); if (!el) return;
    el.innerHTML = panelHTML();
    el.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => doAction(b.dataset.act)));
  }
  function bindWorld() {
    const cv = document.getElementById("world"); if (!cv) return;
    cv.addEventListener("pointerdown", (e) => {
      const r = cv.getBoundingClientRect(), R = ROOMS[P.room];
      const VW = +cv.dataset.vw, VH = +cv.dataset.vh, [camX, camY] = camera(R, VW, VH);
      tapTile(Math.floor(((e.clientX - r.left) / r.width) * VW + camX), Math.floor(((e.clientY - r.top) / r.height) * VH + camY));
    });
  }
  const KEYS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  window.addEventListener("keydown", (e) => {
    if (!S || !P || ui.tab !== "life" || ui.editing || $("#modal-root").innerHTML) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) return;
    const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) { heldDir = d; P.path = []; P.target = null; P.dest = null; e.preventDefault(); }
  });
  window.addEventListener("keyup", (e) => { const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d && heldDir === d) heldDir = null; });
  window.addEventListener("blur", () => { heldDir = null; });
  let lastFrame = 0;
  function loop(t) {
    const dt = Math.min(0.05, Math.max(0, (t - lastFrame) / 1000)); lastFrame = t;
    if (S && ui.tab === "life" && !ui.editing && document.getElementById("world")) { syncPlayer(); tick(dt); drawWorld(); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------------------------------------------------------------- avatar
  function hairBack(p) {
    const c = p.hair;
    switch (p.hairStyle) {
      case "long": return `<path d="M35 40 Q35 13 60 13 Q85 13 85 40 L87 84 Q60 92 33 84 Z" fill="${c}"/>`;
      case "pony": return `<ellipse cx="86" cy="50" rx="8" ry="20" fill="${c}" transform="rotate(-12 86 50)"/>`;
      case "bun": return `<circle cx="60" cy="15" r="11" fill="${c}"/>`;
      case "bob": return `<path d="M34 40 Q34 13 60 13 Q86 13 86 40 L86 63 Q60 70 34 63 Z" fill="${c}"/>`;
      case "curly": return [[38, 28], [46, 18], [60, 14], [74, 18], [82, 28], [86, 42], [84, 56], [36, 56], [34, 42], [40, 66], [80, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}"/>`).join("");
      default: return "";
    }
  }
  function hairFront(p) {
    const c = p.hair;
    if (p.hairStyle === "curly") return `<path d="M39 36 Q44 20 60 20 Q76 20 81 36 Q72 28 60 29 Q48 28 39 36Z" fill="${c}"/>`;
    if (p.hairStyle === "pixie") return `<path d="M37 42 Q35 16 60 17 Q86 16 83 40 Q76 27 62 29 Q50 26 44 33 Q40 36 37 42Z" fill="${c}"/>`;
    return `<path d="M37 40 Q39 16 60 17 Q81 16 83 40 Q75 27 63 29 Q61 24 57 29 Q46 29 37 40Z" fill="${c}"/>`;
  }
  function emblemSVG(kind, cx, cy, s, fill) {
    const t = (pts) => pts.map(([x, y]) => `${cx + x * s},${cy + y * s}`).join(" ");
    switch (kind) {
      case "bolt": return `<polygon points="${t([[1, -6], [-4, 1], [0, 1], [-1, 6], [4, -1], [0, -1]])}" fill="${fill}"/>`;
      case "comet": return `<circle cx="${cx + 2 * s}" cy="${cy - 1 * s}" r="${3 * s}" fill="${fill}"/><polygon points="${t([[-6, 4], [0, -3], [2, 1]])}" fill="${fill}" opacity=".7"/>`;
      case "heart": return `<path d="M${cx} ${cy + 5 * s} L${cx - 5 * s} ${cy} A${2.6 * s} ${2.6 * s} 0 1 1 ${cx} ${cy - 3 * s} A${2.6 * s} ${2.6 * s} 0 1 1 ${cx + 5 * s} ${cy} Z" fill="${fill}"/>`;
      case "diamond": return `<polygon points="${t([[0, -6], [5, 0], [0, 6], [-5, 0]])}" fill="${fill}"/>`;
      default: { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return `<polygon points="${t(pts)}" fill="${fill}"/>`; }
    }
  }
  function avatarSVG(p, opts = {}) {
    const hero = opts.hero, skin = p.skin;
    const sad = opts.mood != null && opts.mood < 35;
    let top, armC, legC, shoe = "#2a2140", extra = "", back = "";
    const denim = "#4a6fa5";
    if (hero) {
      top = hero.c1; armC = hero.c1; legC = hero.c1; shoe = hero.c2;
      if (hero.cape) back = `<path d="M40 70 L22 142 Q60 150 98 142 L80 70 Z" fill="${hero.c2}"/>`;
      extra = `<rect x="38" y="98" width="44" height="6" fill="${hero.c2}"/>` + emblemSVG(hero.emblem, 60, 84, 1.4, hero.c2) +
        `<rect x="26" y="96" width="12" height="10" rx="4" fill="${hero.c2}"/><rect x="82" y="96" width="12" height="10" rx="4" fill="${hero.c2}"/>`;
    } else {
      const oc = p.outfitColor;
      switch (p.outfit) {
        case "hoodie": top = oc; armC = oc; legC = "#3d5a80";
          extra = `<path d="M46 66 Q60 78 74 66" stroke="rgba(0,0,0,.15)" stroke-width="3" fill="none"/><rect x="48" y="90" width="24" height="10" rx="4" fill="rgba(0,0,0,.08)"/>`; break;
        case "tee": top = oc; armC = skin; legC = "#3d5a80";
          extra = `<rect x="26" y="70" width="12" height="12" rx="5" fill="${oc}"/><rect x="82" y="70" width="12" height="12" rx="5" fill="${oc}"/>` + emblemSVG("star", 60, 84, 1.3, "#ffffff"); break;
        case "blacks": top = "#26222e"; armC = "#26222e"; legC = "#1d1a24"; break;
        default: top = oc; armC = skin; legC = denim;
          extra = `<rect x="26" y="70" width="12" height="12" rx="5" fill="${oc}"/><rect x="82" y="70" width="12" height="12" rx="5" fill="${oc}"/>` +
            `<rect x="44" y="80" width="32" height="26" rx="4" fill="${denim}"/><rect x="38" y="97" width="44" height="12" rx="4" fill="${denim}"/>` +
            `<rect x="44" y="66" width="5" height="16" fill="${denim}"/><rect x="71" y="66" width="5" height="16" fill="${denim}"/>` +
            `<circle cx="47" cy="84" r="2.2" fill="#ffcf5a"/><circle cx="73" cy="84" r="2.2" fill="#ffcf5a"/><rect x="54" y="88" width="12" height="8" rx="2" fill="rgba(255,255,255,.18)"/>`;
      }
    }
    const mask = hero && hero.mask ? `<path d="M40 38 Q60 32 80 38 L80 48 Q60 44 40 48 Z" fill="${hero.c2}"/>` : "";
    const eyeY = 44;
    const eyes = hero && hero.mask
      ? `<ellipse cx="52" cy="${eyeY}" rx="3.4" ry="2.4" fill="#fff"/><ellipse cx="68" cy="${eyeY}" rx="3.4" ry="2.4" fill="#fff"/>`
      : `<ellipse cx="52" cy="${eyeY}" rx="2.4" ry="3" fill="#2a2140"/><ellipse cx="68" cy="${eyeY}" rx="2.4" ry="3" fill="#2a2140"/><circle cx="53" cy="43" r=".8" fill="#fff"/><circle cx="69" cy="43" r=".8" fill="#fff"/>`;
    const mouth = sad ? `<path d="M54 55 Q60 51 66 55" stroke="#8a4b3a" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<path d="M53 52 Q60 58 67 52" stroke="#8a4b3a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    const vb = opts.head ? "28 8 64 64" : "0 0 120 150";
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${back}
      ${hairBack(p)}
      <rect x="42" y="104" width="16" height="38" rx="6" fill="${legC}"/><rect x="62" y="104" width="16" height="38" rx="6" fill="${legC}"/>
      <ellipse cx="49" cy="143" rx="11" ry="5" fill="${shoe}"/><ellipse cx="71" cy="143" rx="11" ry="5" fill="${shoe}"/>
      <rect x="26" y="70" width="12" height="36" rx="6" fill="${armC}"/><rect x="82" y="70" width="12" height="36" rx="6" fill="${armC}"/>
      <circle cx="32" cy="108" r="6" fill="${skin}"/><circle cx="88" cy="108" r="6" fill="${skin}"/>
      <rect x="54" y="58" width="12" height="10" fill="${skin}"/>
      <rect x="38" y="66" width="44" height="42" rx="12" fill="${top}"/>
      ${extra}
      <circle cx="60" cy="42" r="22" fill="${skin}"/>
      ${mask}
      ${eyes}
      <circle cx="47" cy="51" r="3.5" fill="#ff8fa3" opacity=".35"/><circle cx="73" cy="51" r="3.5" fill="#ff8fa3" opacity=".35"/>
      ${mouth}
      ${hairFront(p)}
    </svg>`;
  }

  // ---------------------------------------------------------------- UI helpers
  function toast(msg, kind = "") {
    const el = document.createElement("div");
    el.className = "toast " + kind; el.textContent = msg;
    const box = $("#toasts");
    box.appendChild(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(() => el.remove(), 300); }, 3200);
  }
  function modal(html, onMount) {
    const root = $("#modal-root");
    root.innerHTML = `<div class="modal-back"><div class="modal">${html}</div></div>`;
    const back = $(".modal-back", root);
    back.addEventListener("click", (e) => { if (e.target === back || e.target.closest("[data-close]")) closeModal(); });
    if (onMount) onMount($(".modal", root));
  }
  function closeModal() { $("#modal-root").innerHTML = ""; render(); }

  // ---------------------------------------------------------------- create-a-sim
  function defaultDraft() {
    return { name: "Margaux", skin: SKIN[0], hair: HAIR[0], hairStyle: "long", outfit: "overalls", outfitColor: OUTFIT_COLORS[0], traits: ["creative", "dramatic"] };
  }
  function renderCreate() {
    const d = ui.draft || (ui.draft = defaultDraft());
    const sw = (list, key) => `<div class="swatches">${list.map((c) => `<button class="swatch ${d[key] === c ? "sel" : ""}" style="background:${c}" data-set="${key}" data-val="${c}" aria-label="${c}"></button>`).join("")}</div>`;
    const ch = (list, key) => `<div class="choices">${list.map((o) => `<button class="choice ${d[key] === o.id ? "sel" : ""}" data-set="${key}" data-val="${o.id}">${o.label}</button>`).join("")}</div>`;
    const editing = ui.editing;
    $("#app").innerHTML = `
      <div class="title-hero"><h1>Plot Twist</h1><p>${editing ? "Change up your look" : `a life sim · welcome to ${TOWN}`}</p></div>
      <div class="cas">
        <div class="card preview"><div class="avatar-stage" id="cas-preview">${avatarSVG(d)}</div>
          <div class="mood-line display" id="cas-name" style="font-size:22px;margin-top:10px">${esc(d.name || "?")}</div>
        </div>
        <div class="card">
          <label class="field"><span>Name</span><input type="text" id="cas-name-input" maxlength="20" value="${esc(d.name)}" /></label>
          <div class="field"><span>Skin tone</span>${sw(SKIN, "skin")}</div>
          <div class="field"><span>Hair color</span>${sw(HAIR, "hair")}</div>
          <div class="field"><span>Hairstyle</span>${ch(HAIR_STYLES, "hairStyle")}</div>
          <div class="field"><span>Outfit</span>${ch(OUTFITS, "outfit")}</div>
          <div class="field"><span>Outfit color</span>${sw(OUTFIT_COLORS, "outfitColor")}</div>
          <div class="field"><span>Traits — pick 2</span><div class="choices">${TRAITS.map((t) => `<button class="choice ${d.traits.includes(t.id) ? "sel" : ""}" data-trait="${t.id}" title="${esc(t.desc)}">${t.label}</button>`).join("")}</div>
            <p class="small muted" style="margin:8px 0 0">${d.traits.map((id) => { const t = TRAITS.find((x) => x.id === id); return `<b>${t.label}:</b> ${t.desc}`; }).join("<br>")}</p></div>
          <div class="btn-row">
            <button class="btn" id="cas-go" ${d.traits.length !== 2 || !d.name.trim() ? "disabled" : ""}>${editing ? "Save look" : "Start my story ✨"}</button>
            ${editing ? `<button class="btn ghost" id="cas-cancel">Cancel</button>` : ""}
          </div>
        </div>
      </div>
      ${editing ? "" : `<div class="card" style="margin-top:14px"><h3>Playing on another device?</h3><p class="small muted" style="margin:0 0 6px">Load your cloud save with your player name and PIN.</p>
        <div class="btn-row" style="margin-top:6px"><button class="btn secondary" id="cas-cloud">Load cloud save</button><button class="btn ghost" id="cas-import">Import save file</button></div></div>`}`;

    const inp = $("#cas-name-input");
    inp.addEventListener("input", () => { d.name = inp.value; $("#cas-name").textContent = d.name || "?"; $("#cas-go").disabled = d.traits.length !== 2 || !d.name.trim(); });
    $("#app").querySelectorAll("[data-set]").forEach((b) => b.addEventListener("click", () => { d[b.dataset.set] = b.dataset.val; renderCreate(); }));
    $("#app").querySelectorAll("[data-trait]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.trait;
      if (d.traits.includes(id)) d.traits = d.traits.filter((x) => x !== id);
      else { d.traits.push(id); if (d.traits.length > 2) d.traits.shift(); }
      renderCreate();
    }));
    $("#cas-go").addEventListener("click", () => {
      const p = { ...d, name: d.name.trim().slice(0, 20) };
      if (editing) { S.player = p; ui.editing = false; ui.draft = null; saveLocal(); render(); toast("Looking good! ✨"); return; }
      S = newState(p); ui.draft = null; ui.tab = "life"; ui.view = "home";
      log(`Turned 15! Welcome to ${TOWN}.`);
      saveLocal(); render(); window.scrollTo({ top: 0 }); birthdayModal();
    });
    if (editing) $("#cas-cancel").addEventListener("click", () => { ui.editing = false; ui.draft = null; render(); });
    else {
      $("#cas-cloud").addEventListener("click", () => openCloud("load"));
      $("#cas-import").addEventListener("click", importFile);
    }
  }

  function birthdayModal() {
    modal(`<div class="big">🎂</div><h2>Happy 15th Birthday, ${esc(S.player.name)}!</h2>
      <p>It's Saturday in ${TOWN}, and today you're officially 15 — old enough for a <b>Florida learner's license</b>.</p>
      <p>Your story is yours to write: star in a musical, publish a comic about a hero you invent, or get behind the wheel. (Or all three.)</p>
      <p class="small muted">A note from Mom: “Happy birthday, my favorite plot twist. Love you to the moon. — Mom”</p>
      <div class="btn-row"><button class="btn" data-close>Let's go!</button></div>`);
  }

  // ---------------------------------------------------------------- main render
  function render() {
    if (!S || ui.editing) return renderCreate();
    const m = mood(), mi = moodInfo(m);
    const tabs = [["life", "🏡", "Life"], ["goals", "⭐", "Goals"], ["skills", "📈", "Skills"], ["friends", "💬", "Friends"], ["me", "💾", "Me"]];
    $("#app").innerHTML = `
      <div class="topbar">
        <div class="who"><div class="mini-avatar">${avatarSVG(S.player, { head: true, mood: m })}</div>
          <div style="min-width:0"><div class="name">${esc(S.player.name)}</div><div class="sub">Day ${S.day} · ${dowOf(S)} · ${fmtTime(S.minute)}</div></div></div>
        <span class="pill" title="${mi.label}"><i class="gem" style="background:${mi.color}"></i>${m}</span>
        <span class="pill money">$${S.money}</span>
      </div>
      <div class="layout">
        <div class="side ${ui.tab !== "life" ? "hide-mobile" : ""}">
          <div class="card avatar-card desk-only">
            <div class="avatar-stage">${avatarSVG(S.player, { mood: m })}</div>
            <div class="mood-line" style="color:${mi.color}">${mi.label}</div>
            <div class="traits">${S.player.traits.map((t) => `<span class="trait">${TRAITS.find((x) => x.id === t).label}</span>`).join("")}</div>
            <p class="small muted" style="margin:8px 0 0">📍 ${esc((ROOMS[(S.pos || {}).room] || ROOMS.home).name)}</p>
          </div>
          <div class="card"><div class="needs">${NEEDS.map((n) => {
            const v = Math.round(S.needs[n.id]);
            return `<div class="need"><div class="label"><span>${n.label}</span><span>${v}</span></div><div class="bar"><i style="width:${v}%;background:${v < 20 ? "var(--red)" : n.color}"></i></div></div>`;
          }).join("")}</div></div>
        </div>
        <div class="main">${{ life: renderLife, goals: renderGoals, skills: renderSkills, friends: renderFriends, me: renderMe }[ui.tab]()}</div>
      </div>
      <nav class="bottomnav">${tabs.map(([id, em, label]) => `<button class="${ui.tab === id ? "active" : ""}" data-tab="${id}"><span>${em}</span>${label}</button>`).join("")}</nav>`;
    bindMain();
  }

  function actionCard(a) {
    const st = actionState(a); const mins = st === true ? actionMins(a) : 0;
    const meta = a.custom ? (a.id === "exam" ? "1 hr · 20 questions" : "") : mins >= 60 ? `${+(mins / 60).toFixed(1)} hr` : `${mins} min`;
    return `<button class="action" data-act="${a.id}" ${st === true ? "" : "disabled"}>
      <span class="em">${a.em}</span><span class="t">${esc(a.t)}</span>
      ${st === true ? `<span class="meta">${meta}</span>` : `<span class="why">${esc(st)}</span>`}</button>`;
  }
  function renderLife() {
    syncPlayer();
    const R = ROOMS[P.room];
    const narrow = window.innerWidth < 560;
    const VW = Math.min(R.w, narrow ? 10 : 14), VH = Math.min(R.h, 10);
    return `
      <div class="card world-card">
        <div class="world-head"><b class="display">${R.em} ${esc(R.name)}</b><span class="small muted">${P.room === "town" ? "Walk to a doormat to go inside" : "Walk out the door to go back to town"}</span></div>
        <canvas id="world" data-vw="${VW}" data-vh="${VH}" width="${VW * TILE * DPR}" height="${VH * TILE * DPR}" style="aspect-ratio:${VW}/${VH}"></canvas>
        <div id="panel">${panelHTML()}</div>
      </div>
      <div class="card"><h3>Story so far</h3><ul class="log">${S.log.slice(0, 12).map((e) => `<li><b>D${e.d} ${fmtTime(e.t)}</b>${esc(e.msg)}</li>`).join("")}</ul></div>`;
  }

  function steps(list) {
    let nowSet = false;
    return `<ul class="steps">${list.map(([label, done]) => {
      let cls = done ? "done" : !nowSet ? "now" : "locked"; if (!done && !nowSet) nowSet = true;
      return `<li class="${cls}"><span class="ck">${done ? "✓" : ""}</span><span>${label}</span></li>`;
    }).join("")}</ul>`;
  }
  function renderGoals() {
    const t = S.theatre, c = S.comic, d = S.drive;
    const hrs = (d.dayMin + d.nightMin) / 60, night = d.nightMin / 60;
    const early = d.permit && S.day - d.permitDay < 12;
    return `<div class="card"><h2>Goals</h2>
      <div class="goal"><div class="goal-head"><span class="em">🎭</span><div><h3>Star of the Stage</h3><div class="small muted">${MUSICAL} at the Lantern Playhouse</div></div></div>
        ${steps([["Join Drama Club (school, 3–5:30 PM)", t.club], [`Reach Acting level 2 (now ${lvl("acting")})`, lvl("acting") >= 2 || !!t.role], ["Audition at the Lantern Playhouse", !!t.role], [`Rehearse (${t.rehearsals}/6)`, t.rehearsals >= 6], [`Opening Night — Fri or Sat, 6–7:30 PM${t.performed ? ` · ${"★".repeat(t.stars)}` : ""}`, t.performed]])}
        ${t.role ? `<p class="small" style="margin:6px 0 0">Role: <b>${esc(t.role)}</b></p>` : ""}</div>
      <div class="goal"><div class="goal-head"><span class="em">🦸</span><div><h3>Published Comic Artist</h3><div class="small muted">Invent a hero. Make a comic. Sell it at Comic Con.</div></div></div>
        ${steps([[`Fill sketchbook pages (${Math.min(c.sketches, 5)}/5)`, c.sketches >= 5], ["Design your own superhero (at home)", !!c.hero], [`Write the script — needs Writing 2 (${c.script}/8)`, c.script >= 8], [`Draw the pages — needs Drawing 3 (${c.pages}/8)`, c.pages >= 8], ["Print Issue #1 at Copy & Print ($30)", c.published], ["Run a table at Comic Con (Saturday)", c.cons > 0]])}
        ${c.hero ? heroCard() : ""}</div>
      <div class="goal"><div class="goal-head"><span class="em">🚗</span><div><h3>Learner's License</h3><div class="small muted">Florida rules, ${TOWN} speed</div></div></div>
        ${steps([["Turn 15 🎂", true], [`Driver Ed course, online at home (${d.lessons}/6)`, d.lessons >= 6], ["Pass the Class E Knowledge Exam (80%)", d.permit], [`Practice with Mom: ${hrs}/50 hrs, ${night}/10 at night`, hrs >= 50 && night >= 10], ["Road test at 16 — coming in a future update", false]])}
        ${d.permit ? `<p class="small muted" style="margin:6px 0 0">${early ? `First 3 months: daylight only. (In ${TOWN}, months fly by — night driving unlocks on Day ${d.permitDay + 12}.)` : "Night driving unlocked — learners can drive until 10 PM."}</p>` : ""}</div>
    </div>`;
  }
  function heroCard() {
    const h = S.comic.hero;
    return `<div class="hero-card">${avatarSVG(S.player, { hero: h })}<div><div class="hn">${esc(h.name)}</div><div class="hp">${esc(h.power)}</div>${S.comic.published ? `<div class="hp">📰 ${S.comic.fans} fans · ${S.comic.copies} copies left</div>` : ""}</div></div>`;
  }
  function renderSkills() {
    return `<div class="card"><h2>Skills</h2>${SKILLS.map((s) => {
      const L = lvl(s.id), pr = levelProgress(S.xp[s.id]);
      return `<div class="skill"><span class="em">${s.em}</span><div><b>${s.label}</b><div class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < L ? "on" : ""}" ${i === L ? `style="background:linear-gradient(90deg,var(--accent) ${pr * 100}%,#f0ecf8 ${pr * 100}%)"` : ""}></i>`).join("")}</div></div><span class="lvl">${L}</span></div>`;
    }).join("")}</div>
    <div class="card"><h3>School</h3><div class="need"><div class="label"><span>Grades</span><span>${S.grades}%</span></div><div class="bar"><i style="width:${S.grades}%;background:var(--teal)"></i></div></div>
      <p class="small muted">Go to class on weekdays and do your homework to keep grades up. UF is watching. 🐊</p></div>`;
  }
  function renderFriends() {
    return `<div class="card"><h2>Friends & Family</h2>${FRIENDS.map((f) => {
      const v = S.rel[f.id];
      const tag = v >= 80 ? "Best friends" : v >= 55 ? "Good friends" : v >= 30 ? "Friends" : "Acquaintance";
      return `<div class="friend"><div class="face" style="background:${f.bg}">${f.face}</div><div style="flex:1"><b>${f.name}</b> <span class="small muted">· ${f.id === "mom" ? (v >= 80 ? "Super close" : "Family") : tag}</span>
        <div class="small muted">${f.blurb}</div><div class="bar" style="margin-top:6px"><i style="width:${v}%;background:var(--coral)"></i></div></div></div>`;
    }).join("")}</div>`;
  }
  function renderMe() {
    const cloud = getCloud();
    return `<div class="card avatar-card">
        <div class="avatar-stage">${avatarSVG(S.player, { mood: mood() })}</div>
        <div class="mood-line display" style="font-size:22px">${esc(S.player.name)}</div>
        <div class="traits">${S.player.traits.map((t) => `<span class="trait">${TRAITS.find((x) => x.id === t).label}</span>`).join("")}</div>
        <div class="btn-row" style="justify-content:center"><button class="btn secondary" id="edit-look">Change look</button></div>
      </div>
      <div class="card"><h2>Saving</h2>
        <p class="cloud-status"><span class="dot on"></span> Auto-saved on this device</p>
        <p class="cloud-status"><span class="dot ${cloud ? "on" : "off"}"></span> ${cloud ? `Cloud save on as <b>${esc(cloud.name)}</b>` : "Cloud save is off"}</p>
        <p class="small muted">${cloud ? "Your game backs up to the cloud every time you sleep, so you can pick up on your phone or laptop." : "Turn on cloud save to play on your phone and laptop with the same game."}</p>
        <div class="btn-row">
          ${cloud ? `<button class="btn" id="cloud-save">Save to cloud now</button><button class="btn secondary" id="cloud-load">Load from cloud</button><button class="btn ghost" id="cloud-off">Sign out</button>` : `<button class="btn" id="cloud-on">Turn on cloud save</button><button class="btn secondary" id="cloud-load">Load from cloud</button>`}
        </div>
        <div class="btn-row"><button class="btn ghost" id="export">Download save file</button><button class="btn ghost" id="import">Import save file</button></div>
      </div>
      <div class="card"><h3>Start over</h3><p class="small muted">Erases this device's game (your cloud save stays unless you overwrite it).</p><button class="btn coral" id="reset">New game</button></div>`;
  }

  function bindMain() {
    const app = $("#app");
    app.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { ui.tab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); }));
    app.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => { ui.view = b.dataset.view; render(); }));
    app.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => doAction(b.dataset.act)));
    bindWorld();
    const on = (id, fn) => { const el = $("#" + id); if (el) el.addEventListener("click", fn); };
    on("edit-look", () => { ui.editing = true; ui.draft = { ...S.player, traits: S.player.traits.slice() }; render(); });
    on("cloud-on", () => openCloud("save"));
    on("cloud-save", () => cloudSave(true));
    on("cloud-load", () => openCloud("load"));
    on("cloud-off", () => { setCloud(null); render(); toast("Signed out of cloud save."); });
    on("export", exportFile);
    on("import", importFile);
    on("reset", () => modal(`<h2>Start a new game?</h2><p>This erases the game on this device.</p><div class="btn-row"><button class="btn coral" id="really-reset">Yes, start over</button><button class="btn ghost" data-close>Cancel</button></div>`,
      (m) => $("#really-reset", m).addEventListener("click", () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} S = null; $("#modal-root").innerHTML = ""; render(); })));
  }

  // ---------------------------------------------------------------- shop
  function openShop() {
    const draw = () => modal(`<h2>🛍️ Room upgrades</h2><p class="small muted">You have <b>$${S.money}</b>. Earn more babysitting, selling art, or from Saturday allowance.</p>
      ${SHOP.map((it) => `<div class="shop-item"><span class="em">${it.em}</span><div class="info"><b>${it.name}</b><span class="small muted">${it.desc}</span></div>
        ${owns(it.id) ? `<span class="pill money">Owned</span>` : `<button class="btn ${S.money >= it.price ? "" : "secondary"}" data-buy="${it.id}" ${S.money >= it.price ? "" : "disabled"}>$${it.price}</button>`}</div>`).join("")}
      <div class="btn-row"><button class="btn ghost" data-close>Done</button></div>`,
      (m) => m.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => {
        const it = SHOP.find((x) => x.id === b.dataset.buy);
        if (S.money < it.price || owns(it.id)) return;
        S.money -= it.price; S.items.push(it.id); log(`Bought: ${it.name}.`); saveLocal(); toast(`${it.em} ${it.name} delivered to your room!`, "good"); draw();
      })));
    draw();
  }

  // ---------------------------------------------------------------- hero designer
  function openHeroDesigner() {
    const h = S.comic.hero ? { ...S.comic.hero } : { name: "", power: POWERS[0], c1: "#7b5cff", c2: "#ffb020", emblem: "comet", cape: true, mask: true };
    const COLS = ["#7b5cff", "#ff6f61", "#1fb5a6", "#2a2140", "#ffb020", "#3a6df0", "#c2185b", "#35c46a", "#ffffff", "#9aa0a6"];
    const draw = () => modal(`<h2>🦸 Design your hero</h2><p class="small muted">An original hero, all yours. This is who your comic is about.</p>
      <div class="avatar-stage" style="background:linear-gradient(180deg,#2a2140,#4b3a8a);border-radius:14px"><div style="width:150px;margin:0 auto">${avatarSVG(S.player, { hero: h })}</div></div>
      <label class="field"><span>Hero name</span><input type="text" id="hn" maxlength="24" placeholder="e.g. Inkstorm" value="${esc(h.name)}"/></label>
      <div class="field"><span>Power</span><div class="choices">${POWERS.map((p) => `<button class="choice ${h.power === p ? "sel" : ""}" data-h="power" data-v="${esc(p)}">${esc(p)}</button>`).join("")}</div></div>
      <div class="field"><span>Suit color</span><div class="swatches">${COLS.map((c) => `<button class="swatch ${h.c1 === c ? "sel" : ""}" style="background:${c}" data-h="c1" data-v="${c}"></button>`).join("")}</div></div>
      <div class="field"><span>Accent color</span><div class="swatches">${COLS.map((c) => `<button class="swatch ${h.c2 === c ? "sel" : ""}" style="background:${c}" data-h="c2" data-v="${c}"></button>`).join("")}</div></div>
      <div class="field"><span>Emblem</span><div class="choices">${EMBLEMS.map((e) => `<button class="choice ${h.emblem === e ? "sel" : ""}" data-h="emblem" data-v="${e}">${e}</button>`).join("")}</div></div>
      <div class="field"><span>Extras</span><div class="choices"><button class="choice ${h.cape ? "sel" : ""}" data-t="cape">Cape</button><button class="choice ${h.mask ? "sel" : ""}" data-t="mask">Mask</button></div></div>
      <div class="btn-row"><button class="btn" id="hero-save">Save hero</button><button class="btn ghost" data-close>Cancel</button></div>`,
      (m) => {
        const hn = $("#hn", m); hn.addEventListener("input", () => { h.name = hn.value; });
        m.querySelectorAll("[data-h]").forEach((b) => b.addEventListener("click", () => { h[b.dataset.h] = b.dataset.v; draw(); }));
        m.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { h[b.dataset.t] = !h[b.dataset.t]; draw(); }));
        $("#hero-save", m).addEventListener("click", () => {
          h.name = h.name.trim(); if (!h.name) { toast("Your hero needs a name!", "bad"); return; }
          const first = !S.comic.hero;
          if (S.loc !== "home") { advance(15); S.loc = "home"; }
          if (first) { advance(60); gainXp("drawing", 1); need("inspiration", 15); need("fun", 15); }
          S.comic.hero = h; log(first ? `Created an original hero: ${h.name}!` : `Redesigned ${h.name}.`);
          $("#modal-root").innerHTML = ""; afterAction(); toast(`🦸 ${h.name} is born!`, "star");
        });
      });
    draw();
  }

  // ---------------------------------------------------------------- exam
  function openExam() {
    const qs = shuffle(QUIZ).slice(0, 20).map((q) => { const order = shuffle(q.a.map((_, i) => i)); return { q: q.q, a: order.map((i) => q.a[i]), c: order.indexOf(q.c) }; });
    let i = 0, right = 0, answered = false;
    if (S.loc !== "dmv") { advance(15); S.loc = "dmv"; }
    const draw = () => {
      if (i >= qs.length) return finish();
      const q = qs[i];
      modal(`<h2>Class E Knowledge Exam</h2><div class="progress-dots">${qs.map((_, k) => `<i class="${k < i ? "on" : ""}"></i>`).join("")}</div>
        <p class="small muted">Question ${i + 1} of ${qs.length} · ${right} correct</p><p style="font-weight:800;font-size:17px">${esc(q.q)}</p>
        ${q.a.map((a, k) => `<button class="quiz-opt" data-k="${k}">${esc(a)}</button>`).join("")}
        <div class="btn-row" id="next-row" style="display:none"><button class="btn" id="next">Next →</button></div>`,
        (m) => {
          m.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
            if (answered) return; answered = true;
            const k = +b.dataset.k;
            if (k === q.c) { right++; b.classList.add("right"); } else { b.classList.add("wrong"); m.querySelector(`[data-k="${q.c}"]`).classList.add("right"); }
            $("#next-row", m).style.display = "flex";
          }));
          $("#next", m).addEventListener("click", () => { i++; answered = false; draw(); });
        });
    };
    const finish = () => {
      advance(60); S.daily.exam = 1; S.drive.tries++;
      const pass = right >= 16;
      if (pass) {
        S.drive.permit = true; S.drive.permitDay = S.day; gainXp("driving", 1, 60); rel("mom", 5); need("fun", 30);
        log(`Passed the Class E exam (${right}/20) — learner's license!`);
        modal(`<div class="big">🪪</div><h2>You got your learner's license!</h2><p>${right}/20 correct. Mom is already reaching for the passenger seat (and the grab handle).</p>
          <p class="small muted">Practice driving with Mom from home. A licensed driver 21+ rides up front, it's daylight only at first, and you're logging 50 hours (10 at night).</p><div class="btn-row"><button class="btn" data-close>Vroom!</button></div>`);
      } else {
        need("fun", -10); log(`Class E exam: ${right}/20. Not quite — try again tomorrow.`);
        modal(`<div class="big">📚</div><h2>So close!</h2><p>${right}/20 — you need 16 (80%). Study the driver handbook at home and try again tomorrow.</p><div class="btn-row"><button class="btn" data-close>OK</button></div>`);
      }
      saveLocal();
    };
    draw();
  }

  // ---------------------------------------------------------------- cloud saves
  async function api(action, name, pin, data) {
    let res;
    try {
      res = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, name, pin, data }) });
    } catch (e) { throw new Error("Can't reach the save server. Check your internet."); }
    let body = {};
    try { body = await res.json(); } catch (e) { /* not json */ }
    if (!res.ok) throw new Error(body.error || (res.status === 404 ? "Cloud saves only work on the live website." : `Save server error (${res.status}).`));
    return body;
  }

  function openCloud(mode) {
    const cur = getCloud();
    modal(`<h2>${mode === "save" ? "☁️ Turn on cloud save" : "☁️ Load cloud save"}</h2>
      <p class="small muted">${mode === "save" ? "Pick a player name and a 4-digit PIN. Use the same ones on your other devices to load your game." : "Enter the player name and PIN you used to save."}</p>
      <label class="field"><span>Player name</span><input type="text" id="cn" maxlength="20" autocapitalize="none" autocomplete="username" value="${esc(cur ? cur.name : "")}" placeholder="e.g. margaux"/></label>
      <label class="field"><span>PIN (4–6 digits)</span><input type="tel" id="cp" maxlength="6" inputmode="numeric" autocomplete="current-password" placeholder="••••"/></label>
      <p class="small" id="cmsg" style="color:var(--coral);font-weight:800;min-height:1em"></p>
      <div class="btn-row"><button class="btn" id="cgo">${mode === "save" ? "Save my game" : "Load game"}</button><button class="btn ghost" data-close>Cancel</button></div>`,
      (m) => {
        $("#cgo", m).addEventListener("click", async () => {
          const name = $("#cn", m).value.trim().toLowerCase(), pin = $("#cp", m).value.trim();
          const msg = $("#cmsg", m);
          if (!/^[a-z0-9_-]{2,20}$/.test(name)) { msg.textContent = "Name: 2–20 letters, numbers, - or _ (no spaces)."; return; }
          if (!/^\d{4,6}$/.test(pin)) { msg.textContent = "PIN must be 4–6 digits."; return; }
          msg.style.color = "var(--muted)"; msg.textContent = mode === "save" ? "Saving…" : "Loading…";
          try {
            if (mode === "save") {
              saveLocal();
              await api("save", name, pin, S);
              setCloud({ name, pin }); $("#modal-root").innerHTML = ""; render(); toast("☁️ Cloud save is on!", "good");
            } else {
              const r = await api("load", name, pin);
              if (!r.data) { msg.style.color = "var(--coral)"; msg.textContent = "No save found for that name."; return; }
              const incoming = migrate(r.data);
              if (!incoming) throw new Error("That save file looks broken.");
              setCloud({ name, pin });
              const apply = () => { S = incoming; ui.editing = false; ui.draft = null; ui.tab = "life"; ui.view = S.loc; saveLocal(); $("#modal-root").innerHTML = ""; render(); toast(`☁️ Welcome back, ${S.player.name}! Day ${S.day}.`, "good"); };
              if (S && S.created !== incoming.created) {
                modal(`<h2>Replace this device's game?</h2><p>The cloud save is <b>${esc(incoming.player.name)}, Day ${incoming.day}</b>. This device has <b>${esc(S.player.name)}, Day ${S.day}</b>.</p><div class="btn-row"><button class="btn" id="yes">Load cloud save</button><button class="btn ghost" data-close>Keep this one</button></div>`,
                  (m2) => $("#yes", m2).addEventListener("click", apply));
              } else apply();
            }
          } catch (e) { msg.style.color = "var(--coral)"; msg.textContent = e.message; }
        });
      });
  }

  let cloudBusy = false;
  async function cloudSave(manual) {
    const c = getCloud(); if (!c || !S || cloudBusy) return;
    cloudBusy = true;
    try { await api("save", c.name, c.pin, S); if (manual) toast("☁️ Saved to the cloud!", "good"); }
    catch (e) { if (manual) toast(e.message, "bad"); }
    finally { cloudBusy = false; }
  }
  // back up to the cloud whenever a new day starts (i.e. after sleeping)
  let lastCloudDay = null;
  function maybeCloud() { if (S && getCloud() && S.day !== lastCloudDay) { lastCloudDay = S.day; cloudSave(false); } }

  function exportFile() {
    const blob = new Blob([JSON.stringify(S)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `plot-twist-${S.player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-day${S.day}.json`;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function importFile() {
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "application/json,.json";
    inp.addEventListener("change", () => {
      const f = inp.files[0]; if (!f) return;
      f.text().then((txt) => {
        const s = migrate(JSON.parse(txt)); if (!s) throw new Error();
        S = s; ui.editing = false; ui.draft = null; ui.tab = "life"; ui.view = S.loc; saveLocal(); render(); toast(`Loaded ${S.player.name}, Day ${S.day}!`, "good");
      }).catch(() => toast("That doesn't look like a Plot Twist save file.", "bad"));
    });
    inp.click();
  }

  // ---------------------------------------------------------------- boot
  const _render = render;
  render = function () { _render(); maybeCloud(); }; // eslint-disable-line no-func-assign
  S = loadLocal();
  if (S) { ui.view = S.loc; lastCloudDay = S.day; }
  render();
  window.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveLocal(); });
})();
