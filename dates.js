/* Next Move countdown: holiday dates + prep reminders. All math is local, works offline.
   Lunar calendars come from the browser's built-in calendars (Hebrew, Islamic Umm al-Qura, Chinese).
   Diwali has no built-in calendar, so it's a table. */
(() => {
const pad = (n) => String(n).padStart(2, "0");
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const isoD = (dt) => iso(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
const addD = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return isoD(d); };
// nth weekday of month (wd 0=Sun). n = -1 for last.
function nth(y, m, wd, n) {
  if (n > 0) { const f = new Date(y, m - 1, 1).getDay(); return iso(y, m, 1 + ((wd - f + 7) % 7) + (n - 1) * 7); }
  const last = new Date(y, m, 0), ld = last.getDate(), lw = last.getDay(); return iso(y, m, ld - ((lw - wd + 7) % 7));
}
function easter(y) { // Western (Gregorian) computus
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(y, mo, da);
}
function orthoEaster(y) { // Julian computus, shifted to Gregorian
  const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, mo = Math.floor((d + e + 114) / 31), da = ((d + e + 114) % 31) + 1;
  return addD(iso(y, mo, da), 13);
}
// Scan a Gregorian year with a built-in calendar and return dates matching (month, day).
const CAL = {};
function calYear(cal, y) {
  const k = cal + y; if (CAL[k]) return CAL[k];
  const out = []; let f;
  try { f = new Intl.DateTimeFormat("en-u-ca-" + cal, { month: cal === "hebrew" ? "long" : "numeric", day: "numeric", timeZone: "UTC" }); } catch (e) { return (CAL[k] = out); }
  if (f.resolvedOptions().calendar !== cal) return (CAL[k] = out);
  for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 864e5) {
    const p = f.formatToParts(new Date(t)); const mo = p.find((x) => x.type === "month")?.value, da = +p.find((x) => x.type === "day")?.value;
    const d = new Date(t); out.push([iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()), mo, da]);
  }
  return (CAL[k] = out);
}
const findCal = (cal, y, mo, da) => calYear(cal, y).filter((r) => String(r[1]) === String(mo) && r[2] === da).map((r) => r[0]);
const LNY = { 2026: "02-17", 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03", 2031: "01-23", 2032: "02-11", 2033: "01-31", 2034: "02-19", 2035: "02-08" };
const HOLI = { 2026: "03-04", 2027: "03-22", 2028: "03-11", 2029: "03-01", 2030: "03-20" };
const DIWALI = { 2025: "10-20", 2026: "11-08", 2027: "10-29", 2028: "10-17", 2029: "11-05", 2030: "10-26", 2031: "11-14", 2032: "11-02", 2033: "10-22", 2034: "11-10", 2035: "10-30" };

/* Prep reminders: d = days before (negative = after). g = guide id. */
const P = (d, t, g) => ({ d, t, g });
const HAL_PREP = [P(60, "Pick a costume idea and sketch it", "halcos"), P(45, "Start building the costume. Order supplies", "halcraft"), P(30, "Plan the party or porch: date, guests, invites", "halparty"),
  P(21, "Set up decorations and the yard haunt", "halhaunt"), P(10, "Patch-test makeup, glue, and fake blood", "halfx"), P(7, "Dress rehearsal: full costume for 30 minutes", "halcool"),
  P(3, "Buy candy, non-food treats, and party food", "haltot"), P(1, "Charge lights, test fog, lay out the costume", "halplan"), P(-1, "Recovery day. Nothing scheduled", "holafter")];
const H = [
  // [key, name, cat, dateFn(y), note, days(length), prep]
  ["newyear", "New Year's Day", "us", (y) => iso(y, 1, 1), "", 1, []],
  ["mlk", "Martin Luther King Jr. Day", "us", (y) => nth(y, 1, 1, 3), "Federal holiday. Third Monday of January.", 1, []],
  ["lunar", "Lunar New Year", "rel", (y) => LNY[y] && `${y}-${LNY[y]}`, "Celebrations often run about two weeks.", 1, [P(7, "Plan the family meal or visit", "hol1")]],
  ["valentine", "Valentine's Day", "us", (y) => iso(y, 2, 14), "", 1, [P(10, "Plan something or order a card", null), P(2, "Get the card or gift", "holgift")]],
  ["presidents", "Presidents' Day", "us", (y) => nth(y, 2, 1, 3), "Federal holiday (Washington's Birthday). Third Monday of February.", 1, []],
  ["ramadan", "Ramadan begins", "rel", (y) => findCal("islamic-umalqura", y, 9, 1), "Begins at sundown the evening before. May shift a day with the moon sighting.", 30, []],
  ["eidfitr", "Eid al-Fitr", "rel", (y) => findCal("islamic-umalqura", y, 10, 1), "May shift a day with the moon sighting.", 1, [P(7, "Plan visits and gifts", "holgift")]],
  ["ashwed", "Ash Wednesday", "rel", (y) => addD(easter(y), -46), "Lent begins.", 1, []],
  ["stpat", "St. Patrick's Day", "us", (y) => iso(y, 3, 17), "", 1, []],
  ["holi", "Holi", "rel", (y) => HOLI[y] && `${y}-${HOLI[y]}`, "Date by the Hindu lunar calendar.", 1, []],
  ["passover", "Passover", "rel", (y) => addD(findCal("hebrew", y, "Nisan", 15)[0], 0), "Begins at sundown the evening before. Lasts 7 to 8 days.", 8, [P(14, "Plan the seder: host or guest, food", "hol1")]],
  ["goodfri", "Good Friday", "rel", (y) => addD(easter(y), -2), "", 1, []],
  ["easter", "Easter", "rel", (y) => easter(y), "", 1, [P(14, "Plan the meal or visit", "hol1"), P(5, "Eggs, baskets, and the grocery run", null)]],
  ["orthoeaster", "Orthodox Easter", "rel", (y) => orthoEaster(y), "", 1, []],
  ["eidadha", "Eid al-Adha", "rel", (y) => findCal("islamic-umalqura", y, 12, 10), "May shift a day with the moon sighting.", 1, []],
  ["cinco", "Cinco de Mayo", "us", (y) => iso(y, 5, 5), "", 1, []],
  ["mothers", "Mother's Day", "us", (y) => nth(y, 5, 0, 2), "Second Sunday of May.", 1, [P(10, "Order a card or gift so it arrives", "holgift"), P(2, "Plan the call or visit", null)]],
  ["memorial", "Memorial Day", "us", (y) => nth(y, 5, 1, -1), "Federal holiday. Last Monday of May.", 1, []],
  ["fathers", "Father's Day", "us", (y) => nth(y, 6, 0, 3), "Third Sunday of June.", 1, [P(10, "Order a card or gift so it arrives", "holgift"), P(2, "Plan the call or visit", null)]],
  ["juneteenth", "Juneteenth", "us", (y) => iso(y, 6, 19), "Federal holiday.", 1, []],
  ["july4", "Independence Day", "us", (y) => iso(y, 7, 4), "Fireworks are loud. Plan for noise if that's hard for you or your pets.", 1, [P(3, "Plan for fireworks: earplugs, quiet room, pets inside", "holoverload")]],
  ["labor", "Labor Day", "us", (y) => nth(y, 9, 1, 1), "Federal holiday. First Monday of September.", 1, []],
  ["roshhash", "Rosh Hashanah", "rel", (y) => findCal("hebrew", y, "Tishri", 1)[0], "Jewish New Year. Begins at sundown the evening before.", 2, []],
  ["yomkippur", "Yom Kippur", "rel", (y) => findCal("hebrew", y, "Tishri", 10)[0], "Begins at sundown the evening before.", 1, []],
  ["indig", "Indigenous Peoples' Day / Columbus Day", "us", (y) => nth(y, 10, 1, 2), "Federal holiday. Second Monday of October.", 1, []],
  ["halloween", "Halloween", "us", (y) => iso(y, 10, 31), "Costumes, candy, and the best decorations of the year.", 1, HAL_PREP],
  ["diwali", "Diwali", "rel", (y) => DIWALI[y] && `${y}-${DIWALI[y]}`, "Main day (Lakshmi Puja), India date. US date can differ by a day. Five-day festival.", 5, [P(14, "Plan visits, sweets, and lights", "hol1")]],
  ["muertos", "Día de los Muertos", "rel", (y) => iso(y, 11, 2), "Observed November 1 and 2.", 1, [P(7, "Gather photos and items for the ofrenda", null)]],
  ["election", "Election Day", "us", (y) => y % 2 === 0 ? addD(nth(y, 11, 1, 1), 1) : null, "First Tuesday after the first Monday in November. Check your registration early.", 1, [P(30, "Check your voter registration and polling place", null), P(7, "Plan how and when you'll vote", null)]],
  ["veterans", "Veterans Day", "us", (y) => iso(y, 11, 11), "Federal holiday.", 1, []],
  ["thanks", "Thanksgiving", "us", (y) => nth(y, 11, 4, 4), "Fourth Thursday of November.", 1, [P(21, "Decide where you're going and your exit plan", "hol1"), P(10, "Plan a dish you can safely eat", "holhost"), P(3, "Pack the pocket kit and set your leave time", "hol1"), P(-1, "Recovery day. Nothing scheduled", "holafter")]],
  ["hanukkah", "Hanukkah", "rel", (y) => findCal("hebrew", y, "Kislev", 25)[0], "First candle at sundown the evening before. Lasts 8 nights.", 8, [P(14, "Plan gifts for the nights", "holgift")]],
  ["xmaseve", "Christmas Eve", "us", (y) => iso(y, 12, 24), "", 1, []],
  ["christmas", "Christmas", "us", (y) => iso(y, 12, 25), "Federal holiday.", 1, [P(45, "Start the gift list and budget", "holgift"), P(21, "Lock in travel or hosting plans", "holhost"), P(10, "Last day to order gifts to arrive", "holgift"), P(5, "Holiday battle plan: schedule, exits, rest", "hol1"), P(-1, "Recovery day. Nothing scheduled", "holafter")]],
  ["kwanzaa", "Kwanzaa", "rel", (y) => iso(y, 12, 26), "Dec 26 to Jan 1.", 7, []],
  ["nye", "New Year's Eve", "us", (y) => iso(y, 12, 31), "", 1, [P(3, "Plan your ride home and your exit time", "exit")]]
];
const MINE_PREP = { birthday: [14, 2], anniv: [14, 3], trip: [7, 1], event: [3, 1], other: [1] };
const MINE_TXT = { birthday: { 14: "Get a card or gift for %", 2: "Plan the call or message for %", 1: "%: tomorrow" }, anniv: { 14: "Plan something for %", 3: "Book or buy for %", 1: "%: tomorrow" },
  trip: { 7: "Start the packing list for %", 3: "Refill meds and pack for %", 1: "Pack meds and charge everything for %" }, event: { 7: "Plan ahead for %", 3: "Prep for %: clothes, ride, exit time", 1: "Lay out what you need for %" }, other: { 14: "Two weeks to %", 7: "One week to %", 3: "Three days to %", 2: "Two days to %", 1: "%: tomorrow" } };
const MINE_G = { trip: "hol1", event: "hol1", birthday: "holgift", anniv: "holgift" };

window.NM_DATES = {
  iso, addD, isoD, MINE_PREP, MINE_TXT, HOLIDAYS: H.map(([k, n, c]) => ({ key: k, name: n, cat: c })),
  // All holiday occurrences in [from, to] (ISO strings)
  holidays(from, to) {
    const y0 = +from.slice(0, 4) - 1, y1 = +to.slice(0, 4), out = [];
    for (let y = y0; y <= y1; y++) for (const [key, name, cat, fn, note, days, prep] of H) {
      let ds = []; try { ds = [].concat(fn(y)).filter(Boolean); } catch (e) { ds = []; }
      for (const d of ds) {
        const end = addD(d, (days || 1) - 1);
        if (end >= from && d <= to) out.push({ id: key + ":" + d, key, name, cat, date: d, end, note, days: days || 1, prep });
      }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  },
  // Next occurrence of a personal date. Yearly dates roll forward.
  nextMine(e, today) {
    if (!e.yearly) return e.date;
    const md = e.date.slice(5); let y = +today.slice(0, 4);
    const fix = (yy) => (md === "02-29" && !(yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0)) ? `${yy}-02-28` : `${yy}-${md}`);
    let d = fix(y); if (d < today) d = fix(y + 1); return d;
  },
  minePrep(e) {
    const days = e.prep || MINE_PREP[e.kind] || [1], T = MINE_TXT[e.kind] || MINE_TXT.other;
    return days.map((d) => ({ d, t: (T[d] || MINE_TXT.other[d] || `${d} days to %`).replace("%", e.name), g: MINE_G[e.kind] || null }));
  }
};
})();
