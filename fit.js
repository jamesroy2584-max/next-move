/* Next Move: Move. Exercise library by category, with set and rep tracking, a rep pacer, hold timer, and rest timer.
   Everything stays on the device. Uses helpers from app.js at runtime. Not medical advice. */
window.NMFit = function (H) {
"use strict";
const { $, $$, esc, uid, isoOff, save, render, toast } = H;

const FCAT = [
  ["seat", "Seated & adaptive", "Chair, bed, or wheelchair. Good for bad days and low energy."],
  ["bal", "Balance", "Fewer falls. Always next to a counter, with a chair behind you."],
  ["body", "Bodyweight", "No gear. Wall and counter versions first."],
  ["kb", "Kettlebell", "Start lighter than you think. Form first, weight later."],
  ["band", "Bands", "Light, cheap, and kind to joints. Most work sitting down."],
  ["yoga", "Yoga & stretch", "Slow holds. Stretch to mild pull, never pain."],
  ["cardio", "Easy cardio", "Get the heart going without the heat. Short bouts count."],
  ["pt", "Lying down (PT-style)", "Common physical therapy home moves. All lying down, and a firm bed works. If your PT gave you a sheet, their numbers win."],
];
const POS = { seat: "Seated", stand: "Standing", bed: "Bed or floor", floor: "Floor" };
// [id, cat, name, type, sets, amount, position, steps, easier, watch]
// type: r = reps, rs = reps each side, h = hold seconds, hs = hold seconds each side
const EX = [
  ["smarch", "seat", "Seated march", "r", 2, 20, "seat", "Sit tall near the front of the chair. Lift one knee, then the other. Count each lift.", "Smaller lifts, or hold the seat.", ""],
  ["slegext", "seat", "Seated leg lift", "rs", 2, 10, "seat", "Sit tall. Straighten one knee until the leg is level, hold a second, lower slowly.", "Lift partway.", ""],
  ["sarm", "seat", "Overhead arm raise", "r", 2, 10, "seat", "Feet flat. Raise both arms out front and up over your head, then lower slowly.", "Raise to shoulder height only.", "Stop short of any shoulder pinch."],
  ["spunch", "seat", "Seated punches", "r", 2, 20, "seat", "Sit tall, fists at your chest. Punch forward, alternating arms. Count each punch.", "Slow it down.", ""],
  ["scatcow", "seat", "Seated cat-cow", "r", 2, 8, "seat", "Hands on knees. Breathe in and arch, chest forward. Breathe out and round your back.", "Smaller range.", ""],
  ["sankle", "seat", "Ankle circles", "rs", 1, 10, "seat", "Lift one foot a little. Draw slow circles with your toes, then switch direction halfway.", "Rest your heel on the floor.", ""],
  ["shand", "seat", "Hand squeeze", "rs", 2, 12, "seat", "Squeeze a soft ball or rolled towel for 2 seconds, then open your hand wide.", "Use a softer ball.", ""],
  ["sroll", "seat", "Shoulder rolls", "r", 2, 10, "seat", "Lift shoulders toward your ears, roll them back and down. Slow.", "", ""],
  ["slean", "seat", "Seated lean-back", "h", 3, 10, "seat", "Sit near the front, arms crossed. Lean back a few inches with a straight back and hold.", "Lean back less, or keep hands on the seat.", ""],
  ["sdip", "seat", "Chair push-up", "r", 2, 5, "seat", "Hands on sturdy armrests. Press down to lift your weight a little, then lower slowly.", "Take only some of your weight.", "Skip if your shoulders or wrists hurt."],
  ["shover", "seat", "Seated hover", "r", 2, 5, "seat", "Scoot to the front of the chair, feet back a little. Lean forward and lift your seat an inch, hold a second, sit softly.", "Just lean forward and press your feet down.", "Chair against a wall so it can't slide."],
  ["stoe", "seat", "Toe raise", "r", 2, 10, "seat", "Heels on the floor. Lift your toes and the front of your feet as high as you can, lower slowly.", "One foot at a time.", ""],
  ["sheel", "seat", "Seated heel raise", "r", 2, 10, "seat", "Feet flat. Press through the balls of your feet to lift your heels, lower slowly. Hands on knees adds weight.", "", ""],
  ["spalm", "seat", "Palm press", "h", 2, 10, "seat", "Palms together at chest height, elbows out. Press hard and keep breathing.", "Press lighter.", "Don't hold your breath."],
  ["sknee", "seat", "Knee squeeze", "h", 2, 10, "seat", "Pillow or folded towel between your knees. Squeeze and hold, then relax.", "Squeeze lighter.", ""],
  ["sblade", "seat", "Shoulder blade squeeze", "r", 2, 8, "seat", "Sit tall, arms bent at your sides. Pull your elbows back and squeeze your shoulder blades together for 2 seconds.", "", ""],
  ["spress", "seat", "Seated arm press", "r", 2, 8, "seat", "Hands at shoulders, holding water bottles or nothing. Press straight up, lower slowly.", "No bottles, or press to the front.", "Stop short of any shoulder pinch."],
  ["heelslide", "seat", "Heel slides", "rs", 2, 10, "bed", "Lie on your back. Slide one heel toward your seat, then slide it back out.", "Shorter slides.", ""],
  ["bstand", "bal", "Feet-together stand", "h", 3, 20, "stand", "Hands on the counter. Feet together, stand tall. Lighten your grip if you're steady.", "Feet a little apart.", "Counter in front, chair behind. Cane or a person nearby."],
  ["bone", "bal", "One-foot stand", "hs", 2, 10, "stand", "Hold the counter. Lift one foot a few inches and hold.", "Toe touch the floor.", "Counter in front, chair behind."],
  ["bheel", "bal", "Heel-to-toe walk", "r", 2, 10, "stand", "Along the counter, step so your heel touches the toes of the other foot. Count steps.", "Small gap between feet.", "One hand on the counter the whole way."],
  ["bside", "bal", "Side leg raise", "rs", 2, 10, "stand", "Hold a chair back. Lift one leg out to the side, toes forward. Lower slowly.", "Lift lower.", "Keep your trunk upright."],
  ["bback", "bal", "Back leg raise", "rs", 2, 10, "stand", "Hold a chair back. Lift one leg straight back without bending the knee or leaning forward.", "Lift lower.", ""],
  ["bshift", "bal", "Weight shifts", "r", 2, 10, "stand", "Feet hip-width, hands on the counter. Shift your weight to one foot, pause, then the other.", "", ""],
  ["btandem", "bal", "Tandem stand", "hs", 2, 15, "stand", "Hold the counter. One foot right in front of the other, heel to toe. Hold, then switch.", "Stagger the feet a little.", "Counter in front, chair behind."],
  ["wallpush", "body", "Wall push-up", "r", 2, 10, "stand", "Hands on the wall at shoulder height. Bend your elbows to lean in, then push back.", "Stand closer to the wall.", ""],
  ["cpush", "body", "Counter push-up", "r", 3, 8, "stand", "Hands on a sturdy counter. Body straight, lower your chest toward it, push back.", "Wall push-up.", ""],
  ["pushup", "body", "Push-up", "r", 3, 8, "floor", "Hands under shoulders, body straight. Lower until your chest is close, push up.", "Knees down, or counter push-up.", ""],
  ["sit2stand", "body", "Sit-to-stand", "r", 3, 10, "stand", "Sit on a sturdy chair. Lean forward, stand up, then sit back down slowly.", "Push off the armrests.", "Chair against a wall so it can't slide."],
  ["squat", "body", "Squat", "r", 3, 10, "stand", "Hold the counter. Sit your hips back and down like there's a chair, then stand.", "Sit-to-stand.", ""],
  ["split", "body", "Split squat", "rs", 2, 8, "stand", "Hold a chair back. One foot forward, one back. Lower your back knee a little, then rise.", "Shorter range.", ""],
  ["bridge", "body", "Glute bridge", "r", 3, 10, "bed", "On your back, knees bent, feet flat. Squeeze your seat and lift your hips. Lower slowly.", "Lift partway.", "Works on a firm bed."],
  ["calf", "body", "Calf raise", "r", 2, 12, "stand", "Hold the counter. Rise up onto your toes, pause, lower slowly.", "Seated: lift heels from a chair.", ""],
  ["stepup", "body", "Step-up", "rs", 2, 8, "stand", "Bottom stair, hand on the rail. Step up with one foot, bring the other up, step down.", "Lower step.", "Hold the rail every time."],
  ["plank", "body", "Plank", "h", 3, 20, "floor", "Forearms down, body straight from head to heels. Breathe and hold.", "Knees down, or hands on a counter.", ""],
  ["deadbug", "body", "Dead bug", "rs", 2, 6, "bed", "On your back, arms up, knees bent in the air. Slowly lower the opposite arm and leg, return.", "Move legs only.", "Keep your low back down."],
  ["kbdead", "kb", "Kettlebell deadlift", "r", 3, 8, "stand", "Bell between your feet. Push hips back with a flat back, grab it, stand by driving hips forward.", "Set the bell on a step so you bend less.", "If your back rounds, it's too heavy."],
  ["kbgob", "kb", "Goblet squat", "r", 3, 8, "stand", "Hold the bell by the horns at your chest. Sit down between your heels, then stand.", "Squat to a chair.", ""],
  ["kbswing", "kb", "Two-hand swing", "r", 3, 10, "stand", "Hike the bell back between your legs, then snap your hips forward to float it to chest height.", "Deadlifts until the hinge feels easy.", "It's a hip move, not an arm lift. Clear space around you."],
  ["kbrow", "kb", "One-arm row", "rs", 3, 8, "stand", "One hand on a chair or bench, flat back. Pull the bell to your hip, lower slowly.", "Lighter bell.", ""],
  ["kbpress", "kb", "Overhead press", "rs", 3, 6, "stand", "Bell at your shoulder, wrist straight. Press straight up, lower with control.", "Seated press.", "Skip if overhead hurts."],
  ["kbspress", "kb", "Seated press", "rs", 3, 8, "seat", "Sit tall with the bell at your shoulder. Press up, lower slowly.", "Press partway.", ""],
  ["kbcurl", "kb", "Kettlebell curl", "r", 3, 10, "seat", "Hold the bell by the horns, elbows at your sides. Curl up, lower slowly.", "Lighter bell.", ""],
  ["kbhold", "kb", "Suitcase hold", "hs", 3, 30, "stand", "Hold the bell at your side like a suitcase. Stand tall without leaning. Walk only if steady.", "Lighter bell, standing still.", "Keep your cane hand free if you need it."],
  ["kbhalo", "kb", "Halo", "r", 2, 6, "seat", "Hold the bell upside down by the horns. Circle it slowly around your head. Alternate directions.", "Lighter bell.", ""],
  ["bdrow", "band", "Band row", "r", 3, 12, "seat", "Band around your feet or a closed door. Pull handles to your ribs, squeeze shoulder blades.", "Lighter band.", ""],
  ["bdpull", "band", "Pull-apart", "r", 3, 12, "seat", "Arms out front, band in both hands. Pull it apart to your chest, return slowly.", "Hands farther apart.", ""],
  ["bdpress", "band", "Band chest press", "r", 3, 10, "seat", "Band behind your back, ends in each hand. Press forward, return slowly.", "Lighter band.", ""],
  ["bdcurl", "band", "Band curl", "r", 3, 12, "seat", "Stand or sit on the band. Curl your hands to your shoulders, lower slowly.", "", ""],
  ["bdleg", "band", "Band leg press", "rs", 2, 10, "seat", "Band around one foot, ends in your hands. Bend the knee in, then push the foot out.", "", ""],
  ["bdside", "band", "Band side step", "r", 2, 10, "stand", "Loop around your legs above the knees. Small steps sideways along the counter.", "No band.", "Hold the counter."],
  ["catcow", "yoga", "Cat-cow", "r", 2, 8, "floor", "On hands and knees. Breathe in and drop your belly. Breathe out and round your back.", "Seated cat-cow.", ""],
  ["child", "yoga", "Child's pose", "h", 1, 30, "floor", "Knees wide, sit back toward your heels, arms forward. Breathe.", "Pillow under your hips or chest.", ""],
  ["downdog", "yoga", "Down dog", "h", 3, 20, "floor", "From hands and knees, lift your hips up and back. Knees can stay bent.", "Hands on a counter instead.", ""],
  ["mountain", "yoga", "Mountain pose", "h", 1, 30, "stand", "Feet hip-width, weight even, arms by your sides. Stand tall and breathe.", "Hand on the counter.", ""],
  ["warrior", "yoga", "Warrior two", "hs", 2, 20, "stand", "Wide stance, front knee bent over the ankle, arms out long. Hold, then switch.", "Hand on a chair back.", ""],
  ["cobra", "yoga", "Low cobra", "h", 3, 15, "floor", "Lie face down, hands by your ribs. Lift your chest a little using your back.", "Forearms down.", ""],
  ["ham", "yoga", "Hamstring stretch", "hs", 1, 30, "seat", "Sit on the chair edge, one leg straight, heel down. Lean forward with a straight back.", "Lean less.", ""],
  ["fig4", "yoga", "Figure-four stretch", "hs", 1, 30, "seat", "Sit tall, ankle on the other knee. Lean forward gently until you feel the hip.", "Ankle lower on the shin.", ""],
  ["chest", "yoga", "Doorway chest stretch", "h", 2, 20, "stand", "Forearms on the door frame, elbows at shoulder height. Step forward until the chest opens.", "One arm at a time.", ""],
  ["neck", "yoga", "Neck side stretch", "hs", 1, 20, "seat", "Sit tall. Tip your ear toward your shoulder. Don't lift the shoulder.", "", "Gentle. Never roll the neck hard."],
  ["sfold", "yoga", "Seated forward fold", "h", 1, 20, "seat", "Sit on the chair edge, feet flat. Breathe out and fold forward from your hips, hands sliding down your shins.", "Hands on your knees.", "Come up slowly. Sit a moment if you feel dizzy."],
  ["sbend", "yoga", "Seated side bend", "hs", 1, 15, "seat", "Sit tall. Reach one arm up and over, leaning gently to the other side. Breathe.", "Hand on your head instead of reaching.", ""],
  ["twist", "yoga", "Seated twist", "hs", 1, 20, "seat", "Sit tall. Turn from your waist, hand on the chair back. Hips stay still.", "Smaller turn.", ""],
  ["cmarch", "cardio", "March in place", "h", 3, 60, "stand", "Hold the counter and march, lifting knees to a comfy height. Swing your free arm.", "Seated march.", "Fan on, cold water close."],
  ["cside", "cardio", "Side steps", "h", 2, 60, "stand", "Step side to side along the counter, arms swinging.", "Smaller steps.", ""],
  ["cbox", "cardio", "Seated boxing", "h", 3, 45, "seat", "Quick punches forward, up, and across. Keep moving the whole time.", "Slower punches.", ""],
  ["carms", "cardio", "Arm circles", "h", 2, 30, "seat", "Arms out to the sides. Small circles forward, then backward.", "Smaller circles.", ""],
  // v187: common PT home-program moves. Slow, small, controlled. Bed is fine.
  ["pbreath", "pt", "Belly breathing", "h", 1, 180, "bed", "On your back, knees bent. One hand on your chest, one on your belly. Breathe in slowly and let your belly and lower ribs rise. Breathe out slowly. Chest hand stays still.", "Prop your head and knees on pillows, or do it sitting.", "Slow and easy. Stop if you get lightheaded."],
  ["clam", "pt", "Clamshell", "rs", 3, 10, "bed", "Lie on your side, hips and knees a little bent, feet together. Squeeze your seat to lift your top knee, pause, lower slowly.", "Lift the knee only partway.", "Hips stay stacked. Don't roll backward."],
  ["sideer", "pt", "Side-lying hip rotation", "rs", 3, 10, "bed", "Lie on your side, bottom leg bent to waist height. Keep that knee bent and thigh down, squeeze your seat, and lift the foot toward the ceiling. Pause, lower slowly.", "Smaller lift.", "Thigh stays on the bed. Move slowly."],
  ["sideab", "pt", "Side-lying leg lift", "rs", 2, 8, "bed", "Lie on your side, bottom knee bent for balance, top leg straight. Lift the top leg a little, toes pointing forward, then lower slowly.", "Lift only a few inches.", "Don't roll back or let the toes turn up."],
  ["pretract", "pt", "Face-down shoulder blade squeeze", "r", 3, 10, "bed", "Lie face down, forehead on a towel roll, arms by your sides, palms down. Squeeze your shoulder blades toward your spine, pause, relax.", "Shorter squeeze.", "Arms stay resting down. No shrugging."],
  ["proneY", "pt", "Face-down Y raise", "r", 3, 10, "bed", "Face down, forehead on a towel roll, arms angled overhead in a Y, thumbs up. Keep elbows straight and lift your arms a few inches. Pause, lower slowly.", "Bend the elbows a little, or lift one arm.", "Lead with the shoulder blades. Neck relaxed."],
  ["proneT", "pt", "Face-down T raise", "r", 3, 10, "bed", "Face down, forehead on a towel roll, arms straight out at shoulder height, palms down. Lift your arms a few inches. Pause, lower slowly.", "Bend the elbows a little, or lift one arm.", "Lead with the shoulder blades. Neck relaxed."],
  ["proneI", "pt", "Face-down I raise", "r", 2, 8, "bed", "Face down, forehead on a towel roll, arms by your sides, palms up. Draw your shoulder blades down and lift your hands a few inches. Pause, lower slowly.", "Smaller lift.", "No shrugging."],
  ["cwalk", "cardio", "Easy walk", "h", 1, 600, "stand", "Walk at a pace where you can still talk. Inside or somewhere cool counts.", "Shorter walk.", "Cane if you use one. Turn back before you're tired."],
  ["curlup", "body", "Curl-up", "r", 3, 10, "bed", "On your back, knees bent, feet flat. Hands on your thighs. Breathe out and curl your head and shoulders up until your hands reach your knees, then lower slowly.", "Smaller curl, hands stay on your thighs.", "Chin off your chest. Stop if your neck or low back complains."],
  ["lunge", "body", "Reverse lunge", "rs", 2, 8, "stand", "Stand tall. Step one foot back and bend both knees until the back knee is a few inches off the floor. Push through the front heel to stand. Switch sides.", "Shallower, or hold a counter (that's the split squat).", "Front knee tracks over your toes. Skip if your knees hurt."],
  ["sideplank", "body", "Side plank", "hs", 2, 15, "floor", "Lie on your side, elbow under your shoulder, knees bent or legs straight. Lift your hips so you're in a straight line and hold. Switch sides.", "Knees bent and on the floor.", "Stop if your shoulder hurts."],
  ["brisk", "cardio", "Brisk walk", "h", 1, 600, "stand", "Walk fast enough that talking takes effort but you can still do it. Swing your arms.", "Easy walk instead.", "Somewhere cool and flat. Turn back before you're tired."],
  ["runwalk", "cardio", "Walk-run intervals", "h", 6, 45, "stand", "Jog easy for the timer, then walk during the rest. A jog is barely faster than a walk; that's fine. Each set is one round.", "Shorter jogs, longer walks. Or brisk walk only.", "Good shoes, flat ground, somewhere cool. Stop for chest pain or dizziness."],
].map(([id, cat, name, type, sets, amt, pos, how, easy, watch]) => ({ id, cat, name, type, sets, amt, pos, how, easy, watch }));
const exBy = (id) => EX.find((e) => e.id === id);
const sided = (e) => e.type === "rs" || e.type === "hs";
const isHold = (e) => e.type === "h" || e.type === "hs";
const PACES = [[0, "Tap each rep"], [2, "2 sec"], [3, "3 sec"], [4, "4 sec"], [5, "5 sec"]];
const RESTS = [30, 60, 90, 120];
const SRCS = [["National Institute on Aging: types of exercise", "https://www.nia.nih.gov/health/exercise-and-physical-activity/three-types-exercise-can-improve-your-health-and-physical"],
  ["CDC: physical activity for people with disability", "https://www.cdc.gov/disability-and-health/articles-documents/physical-activity-for-people-with-disability.html"],
  ["National MS Society: exercise", "https://www.nationalmssociety.org/managing-ms/living-with-ms/diet-exercise-and-healthy-behaviors/exercise"],
  ["Can Do MS: guide to exercise for MS", "https://cando-ms.org/resource/your-guide-to-exercise-for-ms/"],
  ["VA: diaphragmatic breathing", "https://www.veteranshealthlibrary.va.gov/142,82451_VA"],
  ["Merck Manual: clamshell", "https://www.merckmanuals.com/professional/multimedia/video/side-lying-hip-external-rotation-clamshell-exercise"],
  ["Allina Health: prone T and Y", "https://www.allinahealth.org/-/media/files/ortho/shoulder/00-therapeutic-exercise-handouts--compressed-pics.pdf"],
  ["Side-lying hip exercise study (PMC)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3418110/"]];

// 4-week beginner progression. Counts sessions, not calendar days, so a missed day never puts you behind.
// Move: [exercise id, week-1 amount, step]. Weeks: 1 = 2 x base, 2 = 2 x (base+step), 3 = 3 x (base+step), 4 = 3 x (base+2 steps).
const PROG = {
  sstr: { name: "Seated strength", desc: "Legs, arms, and core from a sturdy chair. A pillow and two water bottles are optional.", setup: "Use a sturdy chair without wheels, back against a wall. Feet flat. Stop if anything hurts sharply or your legs go heavy.", A: [["shover", 4, 2], ["slegext", 6, 2], ["sdip", 3, 1], ["spalm", 10, 5], ["stoe", 8, 2]], B: [["sheel", 8, 2], ["sknee", 10, 5], ["sblade", 6, 2], ["spress", 6, 2], ["slean", 5, 5]] },
  seat: { name: "Seated gentle", desc: "All in a chair. Best for bad days, low energy, or if standing is iffy.", A: [["smarch", 10, 4], ["slegext", 5, 2], ["sarm", 5, 2], ["shand", 8, 2], ["scatcow", 4, 2]], B: [["spunch", 10, 4], ["sroll", 6, 2], ["slean", 5, 5], ["sankle", 6, 2], ["ham", 15, 5]] },
  bal: { name: "Balance", desc: "All standing balance work. Counter in front, chair right behind you.", setup: "Set up first: counter or sturdy table in front, a solid chair right behind you, cane within reach. Hold on as much as you need. Stop and sit if you feel unsteady, dizzy, or your legs go heavy.", A: [["bstand", 10, 5], ["bshift", 6, 2], ["bside", 5, 2], ["bheel", 5, 2], ["calf", 6, 2]], B: [["btandem", 5, 5], ["bone", 5, 3], ["bback", 5, 2], ["mountain", 20, 5], ["sit2stand", 4, 2]] },
  stand: { name: "Standing strength", desc: "Legs, arms, and a little balance at the counter. Bridges on the bed.", A: [["sit2stand", 5, 2], ["wallpush", 6, 2], ["calf", 6, 2], ["bstand", 10, 5], ["bside", 5, 2]], B: [["bridge", 6, 2], ["bshift", 6, 2], ["bback", 5, 2], ["cmarch", 30, 15], ["mountain", 20, 5]] },
  yoga: { name: "Stretch & yoga", desc: "Slow holds in a chair and at the counter. Nothing on the floor.", A: [["mountain", 20, 5], ["scatcow", 4, 2], ["neck", 15, 5], ["ham", 15, 5], ["twist", 15, 5]], B: [["chest", 15, 5], ["sbend", 15, 5], ["fig4", 15, 5], ["warrior", 10, 5], ["sfold", 15, 5]] },
  pt: { name: "Lying down (PT-style)", desc: "Hips and upper back, all lying down. A firm bed works. Builds to the usual home-program 3 × 10.", setup: "A firm bed is fine. You don't need to get down on the floor. Have a rolled towel for your forehead on the face-down moves. Slow and small. Stop if anything hurts sharply. If a PT gave you a program, follow their numbers.", A: [["pbreath", 120, 30, 1], ["clam", 6, 2], ["sideer", 6, 2], ["sideab", 5, 2], ["bridge", 6, 2]], B: [["pbreath", 120, 30, 1], ["pretract", 6, 2], ["proneY", 6, 2], ["proneT", 6, 2], ["proneI", 5, 2]] },
  body: { name: "Bodyweight strength", desc: "Squats, push-ups, lunges, and core on the floor. No gear. For a solid base.", setup: "Clear a little floor space, a mat or rug helps. Counter nearby for balance. Good form beats more reps.", A: [["squat", 12, 3], ["pushup", 6, 2], ["lunge", 6, 2], ["curlup", 10, 3], ["plank", 20, 10]], B: [["split", 8, 2], ["pushup", 6, 2], ["bridge", 12, 3], ["sideplank", 15, 5], ["calf", 15, 3]] },
  run: { name: "Walk-run", desc: "Brisk walking with short jogs that grow each week. About 30 minutes.", setup: "Good shoes, flat ground, somewhere cool. Talk-test pace: if you can't speak a sentence, slow down. Rest timer is your walk break; set it to 90 seconds.", A: [["brisk", 300, 0, 1], ["runwalk", 45, 15], ["calf", 12, 3], ["ham", 20, 5, 1]], B: [["brisk", 300, 0, 1], ["runwalk", 45, 15], ["lunge", 6, 2], ["ham", 20, 5, 1]] },
  kb: { name: "Kettlebell", desc: "One light bell, a chair, and the floor or bed for bridges. No swings yet.", A: [["kbdead", 5, 1], ["kbgob", 5, 1], ["kbrow", 5, 1], ["kbhold", 15, 5], ["bridge", 6, 2]], B: [["kbdead", 5, 1], ["kbspress", 5, 1], ["kbcurl", 6, 2], ["sit2stand", 5, 2], ["calf", 6, 2]] },
};
const P_N = 12; // 4 weeks x 3 sessions
const pWeek = (n) => Math.min(3, Math.floor(n / 3)); // 0-based
const pDay = (n) => n % 3;
const pKey = (n) => (n % 2 ? "B" : "A");
function pMoves(track, n) {
  const T = PROG[track], w = pWeek(n);
  return T[pKey(n)].map(([id, base, step, fx]) => ({ id, sets: fx || (w < 2 ? 2 : 3), amt: base + step * (w === 0 ? 0 : w === 3 ? 2 : 1) }));
}
const prog = () => fit().prog || null;
const daily = (t) => t === "yoga" || t === "pt"; // light enough to do every day
let fSess = null; // {id, sets, amt} when an exercise is opened from the plan

const fit = () => { const s = H.S(); s.fit ||= {}; const f = s.fit; f.log ||= []; f.fav ||= []; f.set ||= {}; f.rest ??= 60; f.snd ??= true; f.buzz ??= true; return f; };
let fCat = "", fNoFloor = false, fSeat = false, fEx = null, fAll = false; // v157: fAll = "Browse all moves" folded open
const secs = (n) => n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}` : `${n} sec`;
const amtLbl = (e, a) => isHold(e) ? (a >= 60 ? `${secs(a)} min` : `${a} sec`) : `${a}`;
const plan = (e) => { const p = fit().set[e.id] || {}; return { sets: p.sets || e.sets, amt: p.amt || e.amt, wt: p.wt || "", pace: p.pace ?? (isHold(e) ? 0 : 3) }; };
const planLbl = (e, p = plan(e)) => `${p.sets} × ${amtLbl(e, p.amt)}${sided(e) ? " each side" : ""}`;
const logLbl = (l, e) => (l.secs != null ? amtLbl(e, l.secs) : `${l.reps} reps`) + (l.wt ? ` at ${l.wt} lb` : "");
const today = () => isoOff(0);
const dayLbl = (d) => d === today() ? "Today" : d === isoOff(-1) ? "Yesterday" : new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

// Sound and buzz
let ac = null;
function beep(f, len = 0.09, vol = 0.35) {
  if (!fit().snd) return;
  try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); } if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02); } catch (_) {}
}
const buzz = (ms) => { if (fit().buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (_) {} };
let lock = null;
async function wake(on) { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener?.("release", () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (_) { lock = null; } }

// Run state: phase idle | count | work | switch | rest | ready | done | paused
let R = null, tick = null;
function newRun(e) { const p = { ...plan(e), ...(fSess && fSess.id === e.id ? { sets: fSess.sets, amt: fSess.amt } : {}) }; return { ex: e.id, set: 1, sets: p.sets, amt: p.amt, wt: p.wt, pace: isHold(e) ? 0 : p.pace, side: 0, phase: "idle", n: 0, left: 0, prev: null }; }
function stopTick() { if (tick) { clearInterval(tick); tick = null; } }
function logSet(e, n) {
  if (n <= 0) return;
  H.moved?.(); fit().log.push({ id: uid(), ex: e.id, d: today(), t: Date.now(), set: R.set, ...(isHold(e) ? { secs: n } : { reps: n }), ...(R.wt ? { wt: +R.wt } : {}) });
  save();
}
function afterWork(e) {
  stopTick();
  if (sided(e) && R.side === 0) { R.side = 1; R.phase = "switch"; R.left = 5; beep(660, 0.15); buzz(120); startTick(e); return paint(); }
  const n = isHold(e) ? R.amt : R.n;
  logSet(e, n); beep(990, 0.25, 0.4); buzz([80, 60, 80]);
  if (R.set >= R.sets) { R.phase = "done"; wake(false); pMark(e.id); if (H.linkDone("ex:" + e.id)) toast(`All ${R.sets} sets done. Checked off your list too.`); return paint(); }
  R.phase = "rest"; R.left = fit().rest; startTick(e); paint();
}
function startTick(e) {
  stopTick();
  const step = R.phase === "work" && R.pace ? R.pace * 1000 : 1000;
  tick = setInterval(() => {
    if (!R) return stopTick();
    if (R.phase === "count") { R.left--; if (R.left > 0) { beep(520); paintRun(); return; } beep(880, 0.12); R.phase = "work"; R.n = 0; R.left = isHold(e) ? R.amt : 0; startTick(e); paintRun(); return; }
    if (R.phase === "work") {
      if (isHold(e)) { R.left--; R.n++; if (R.left <= 3 && R.left > 0) beep(600); if (R.left <= 0) return afterWork(e); paintRun(); return; }
      R.n++; const last = R.n >= R.amt; beep(last ? 880 : 440, 0.08); buzz(30); paintRun(); if (last) setTimeout(() => R && R.phase === "work" && afterWork(e), 350); return;
    }
    if (R.phase === "switch") { R.left--; if (R.left > 0) { paintRun(); return; } R.phase = "count"; R.left = 3; beep(520); startTick(e); paintRun(); return; }
    if (R.phase === "rest") { R.left--; if (R.left <= 3 && R.left > 0) beep(600); if (R.left > 0) { paintRun(); return; } stopTick(); R.set++; R.side = 0; R.n = 0; R.phase = "ready"; beep(880, 0.3, 0.4); buzz([150, 80, 150]); paint(); }
  }, step);
}
function begin(e) { // start (or restart) a set
  R.side = 0; R.n = 0;
  if (!R.pace && !isHold(e)) { R.phase = "work"; paint(); return; } // tap mode: no count-in
  R.phase = "count"; R.left = 3; beep(520); wake(true); startTick(e); paint();
}

// Views
function vFit() { return fChk ? vCheck() : fEx ? vEx(exBy(fEx)) : vHome(); }
function weekDays() { const L = fit().log, s = new Set(); for (let i = 0; i < 7; i++) { const d = isoOff(-i); if (L.some((l) => l.d === d)) s.add(d); } return s.size; }
function vHome() {
  const f = fit(), L = f.log, tN = L.filter((l) => l.d === today()).length;
  const list = EX.filter((e) => (!fCat || e.cat === fCat) && (!fNoFloor || e.pos !== "floor") && (!fSeat || e.pos === "seat" || e.pos === "bed"));
  const favs = list.filter((e) => f.fav.includes(e.id));
  const row = (e) => { const last = [...L].reverse().find((l) => l.ex === e.id); return `<li><button class="fx-row fx-hasth" data-fx="${e.id}">${window.NMFig ? `<span class="fx-th" aria-hidden="true">${NMFig.thumb(e.id)}</span>` : ""}<span class="fx-n">${esc(e.name)}</span><span class="fx-m">${esc(planLbl(e))} · ${POS[e.pos]}${last ? ` · last ${esc(dayLbl(last.d).toLowerCase())}` : ""}</span></button><button class="fx-fav" data-fxfav="${e.id}" aria-pressed="${f.fav.includes(e.id)}" aria-label="${f.fav.includes(e.id) ? "Remove from" : "Add to"} favorites: ${esc(e.name)}">${f.fav.includes(e.id) ? "★" : "☆"}</button></li>`; };
  const groups = FCAT.filter(([k]) => !fCat || k === fCat).map(([k, h, d]) => { const G = list.filter((e) => e.cat === k); return G.length ? `<section class="fx-sec"><h2>${h}</h2><p class="muted sm">${d}</p><ul class="fx-list">${G.map(row).join("")}</ul></section>` : ""; }).join("");
  const days = [...new Set([...L].reverse().map((l) => l.d))].slice(0, 7);
  const hist = days.length ? `<details class="fx-hist"><summary>Recent workouts</summary>${days.map((d) => { const D = L.filter((l) => l.d === d), by = {}; D.forEach((l) => (by[l.ex] ||= []).push(l)); return `<h3>${esc(dayLbl(d))}</h3><ul>${Object.entries(by).map(([id, A]) => { const e = exBy(id); return e ? `<li><b>${esc(e.name)}</b> ${A.length} set${A.length === 1 ? "" : "s"}: ${A.map((l) => esc(logLbl(l, e))).join(", ")}</li>` : ""; }).join("")}</ul>`; }).join("")}</details>` : "";
  const CATS = `<div class="chips fx-cats" role="radiogroup" aria-label="Category"><button role="radio" aria-checked="${!fCat}" data-fxcat="">All</button>${FCAT.map(([k, h]) => `<button role="radio" aria-checked="${fCat === k}" data-fxcat="${k}">${h}</button>`).join("")}</div>
    <div class="chips fx-flt" aria-label="Filters"><button aria-pressed="${fNoFloor}" data-fxf="floor">No getting on the floor</button><button aria-pressed="${fSeat}" data-fxf="seat">Sitting or lying only</button></div>`;
  return `<section class="fx">
    <p class="eyebrow">Move</p><h1>Exercise</h1>
    <p class="muted">Pick a move, log sets and reps, and let the timer pace you. ${tN ? `<b class="fx-today">${tN} set${tN === 1 ? "" : "s"} today.</b>` : ""} ${weekDays() ? `Active ${weekDays()} of the last 7 days.` : ""}</p>
    ${H.pain && H.pain() ? `<p class="fx-safe sm pn-fit">${H.pain()}</p>` : ""}
    ${H.heat && H.heat() ? `<p class="fx-safe sm hx-heatl"><b>Heat today.</b> ${esc(H.heat())} Move early or late, in a cool room, fan on.</p>` : ""}
    <details class="fx-safe sm"${fit().log.length ? "" : " open"}><summary><b>Go easy.</b> Stop for chest pain, dizziness, or new numbness.</summary><p>Mild effort is the goal. Heat-sensitive? Fan on, cold water, cool room. If symptoms flare from heat, stop and cool down. Not medical advice; your doctor or PT can tailor it.</p></details>
    ${wkOnly && checks().length ? wkForm() : dueCard()}
    ${todayMove()}
    ${prog() ? vProg() : ""}
    ${L.length || prog()?.hist?.length ? calH() : ""}
    ${bodyBox()}
    ${favs.length ? `<section class="fx-sec"><h2>Favorites</h2><ul class="fx-list">${favs.map(row).join("")}</ul></section>` : ""}
    <details class="fx-all fold" id="fx-all"${fAll || fCat || fNoFloor || fSeat ? " open" : ""}><summary><b>Browse all moves</b> <span class="muted sm">${EX.length} moves, filters${prog() ? "" : ", starter plans"}, fitness check</span></summary>
    ${CATS}
    ${checkLine()}
    ${prog() ? "" : vProg()}
    ${groups || `<p class="muted">Nothing matches those filters.</p>`}
    ${hist}
    </details>
    <p class="muted fine fx-src">Based on ${SRCS.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(", ")}.</p>
  </section>`;
}
function runPanel(e) {
  const p = R, side = sided(e) ? (p.side ? "Second side" : "First side") : "";
  const big = p.phase === "count" ? p.left : p.phase === "switch" ? p.left : p.phase === "rest" ? secs(p.left) : p.phase === "work" ? (isHold(e) ? secs(p.left) : p.n) : p.phase === "done" ? "✓" : "";
  const sub = { idle: `Set 1 of ${p.sets}`, ready: `Rest's over. Set ${p.set} of ${p.sets}`, count: "Get ready", switch: "Switch sides", rest: `Rest. Set ${p.set + 1} of ${p.sets} is next`, done: `All ${p.sets} sets done`, paused: "Paused" }[p.phase] || `Set ${p.set} of ${p.sets}${side ? ` · ${side}` : ""}`;
  const unit = p.phase === "work" && !isHold(e) ? `of ${p.amt} reps` : p.phase === "work" ? "left" : "";
  const tap = p.phase === "work" && !p.pace && !isHold(e);
  let ctl = "";
  if (p.phase === "idle" || p.phase === "ready") ctl = `<button class="btn primary lg" id="fx-go">Start set ${p.set}</button>`;
  else if (tap) ctl = `${sided(e) && !p.side ? `<button class="btn ghost lg" id="fx-side">Next side</button>` : ""}<button class="btn primary lg" id="fx-end">Set done${p.n ? ` (${p.n})` : ""}</button>`;
  else if (["count", "work", "switch"].includes(p.phase)) ctl = `<button class="btn ghost lg" id="fx-pause">Pause</button><button class="btn ghost lg" id="fx-end">End set now</button>`;
  else if (p.phase === "paused") ctl = `<button class="btn primary lg" id="fx-resume">Resume</button><button class="btn ghost lg" id="fx-end">End set now</button><button class="btn ghost lg" id="fx-toss">Toss this set</button>`;
  else if (p.phase === "rest") ctl = `<button class="btn ghost lg" id="fx-more15">+15 sec</button><button class="btn primary lg" id="fx-skip">Skip rest</button>`;
  else if (p.phase === "done") ctl = `<button class="btn ghost lg" id="fx-again">Do another set</button><button class="btn primary lg" id="fx-fin">${fSess && fSess.id === e.id ? "Back to the plan" : "Back to the list"}</button>`;
  return `<div class="fx-run ph-${p.phase}" aria-live="polite">
    <p class="fx-sub" id="fx-sub">${esc(sub)}</p>
    ${tap ? `<button class="fx-tap" id="fx-tap" aria-label="Count a rep"><b id="fx-big">${big}</b><span>tap each rep</span></button>` : `<p class="fx-big"><b id="fx-big">${big}</b><span id="fx-unit">${unit}</span></p>`}
    ${p.phase === "work" && p.pace ? `<div class="fx-beat" style="--pace:${p.pace}s" aria-hidden="true"><i></i></div>` : ""}
    <div class="cta-row fx-ctl">${ctl}</div>
    ${p.phase === "rest" ? `<a class="fx-pop" href="#wrap" data-clk="wrap">Pop some bubble wrap while you rest</a>` : ""}
  </div>`;
}
function vEx(e) {
  if (!e) { fEx = null; return vHome(); }
  if (!R || R.ex !== e.id) R = newRun(e);
  const p = plan(e), f = fit(), tl = f.log.filter((l) => l.ex === e.id && l.d === today());
  const prev = [...f.log].reverse().find((l) => l.ex === e.id && l.d !== today());
  const busy = !["idle", "done", "ready"].includes(R.phase);
  const num = (id, lbl, v, min, max, step = 1) => `<label class="fx-num"><span>${lbl}</span><span class="fx-step"><button type="button" data-fxstep="${id}" data-d="-${step}" aria-label="Less">−</button><input id="fx-${id}" inputmode="numeric" value="${v}" data-min="${min}" data-max="${max}" ${busy ? "disabled" : ""}><button type="button" data-fxstep="${id}" data-d="${step}" aria-label="More">+</button></span></label>`;
  return `<section class="fx fx-ex">
    <div class="g-toprow"><button class="btn ghost sm" id="fx-list">← ${fSess && fSess.id === e.id ? "Starter plan" : "Exercise"}</button><span class="fx-tr">${H.hasLinked("ex:" + e.id) ? `<span class="muted sm">On your list</span>` : `<button class="btn ghost sm" data-fxlist="ex:${e.id}">Add to my list</button>`}<button class="btn ghost sm fx-fav2" data-fxfav="${e.id}" aria-pressed="${f.fav.includes(e.id)}">${f.fav.includes(e.id) ? "★ Favorite" : "☆ Favorite"}</button></span></div>
    <p class="eyebrow">${esc(FCAT.find(([k]) => k === e.cat)[1])} · ${POS[e.pos]}</p><h1>${esc(e.name)}</h1>
    ${window.NMFig ? NMFig.html(e.id, "How to do " + e.name) : ""}
    <p class="fx-how">${esc(e.how)}</p>
    ${e.easy ? `<p class="sm"><b>Easier:</b> ${esc(e.easy)}</p>` : ""}${e.watch ? `<p class="sm fx-watch"><b>Watch:</b> ${esc(e.watch)}</p>` : ""}
    ${fSess && fSess.id === e.id ? `<p class="fx-pb sm"><b>Starter plan, week ${pWeek(prog().n) + 1}:</b> ${fSess.sets} × ${esc(amtLbl(e, fSess.amt))}${sided(e) ? " each side" : ""}. Finish all sets to check it off.</p>` : ""}
    ${prev ? `<p class="muted sm">Last time (${esc(dayLbl(prev.d).toLowerCase())}): ${esc(logLbl(prev, e))}</p>` : ""}
    ${runPanel(e)}
    <div class="fx-set">
      ${num("sets", "Sets", R.sets, 1, 10)}${num("amt", isHold(e) ? "Seconds" : sided(e) ? "Reps each side" : "Reps", R.amt, 1, isHold(e) ? 1800 : 100, isHold(e) ? 5 : 1)}${e.cat === "kb" ? num("wt", "Weight (lb)", R.wt || 0, 0, 200, 5) : ""}
    </div>
    ${isHold(e) ? "" : `<div class="fld"><span>Rep timer: one rep every</span><div class="chips" role="radiogroup" aria-label="Rep timer">${PACES.map(([v, l]) => `<button role="radio" aria-checked="${R.pace === v}" data-fxpace="${v}" ${busy ? "disabled" : ""}>${l}</button>`).join("")}</div></div>`}
    <div class="fld"><span>Rest between sets</span><div class="chips" role="radiogroup" aria-label="Rest">${RESTS.map((v) => `<button role="radio" aria-checked="${f.rest === v}" data-fxrest="${v}">${v < 60 ? v + " sec" : (v / 60) + " min"}</button>`).join("")}</div></div>
    <div class="chips fx-flt"><button aria-pressed="${f.snd}" data-fxsnd>Beeps</button><button aria-pressed="${f.buzz}" data-fxbuzz>Vibrate</button></div>
    <section class="fx-log"><h2>Today</h2>${tl.length ? `<ul>${tl.map((l, i) => `<li><span>Set ${i + 1}: ${esc(logLbl(l, e))}</span><button class="btn ghost sm" data-fxdel="${l.id}" aria-label="Delete set ${i + 1}">Delete</button></li>`).join("")}</ul>` : `<p class="muted sm">No sets yet today.</p>`}</section>
  </section>`;
}
// Light repaint of just the running numbers, so the timer doesn't rebuild the page every second
function paintRun() {
  const e = exBy(R?.ex); if (!e || !$("#fx-big")) return;
  if (R.phase === "work" && !isHold(e) && !R.pace) return paint();
  const box = document.querySelector(".fx-run"); if (!box) return;
  const tmp = document.createElement("div"); tmp.innerHTML = runPanel(e); const nb = tmp.firstElementChild;
  if (box.className !== nb.className || box.querySelector(".fx-ctl").innerHTML !== nb.querySelector(".fx-ctl").innerHTML || !!box.querySelector(".fx-beat") !== !!nb.querySelector(".fx-beat")) return paint();
  $("#fx-big").textContent = nb.querySelector("#fx-big").textContent; $("#fx-sub").textContent = nb.querySelector("#fx-sub").textContent;
  const u = $("#fx-unit"), nu = nb.querySelector("#fx-unit"); if (u && nu) u.textContent = nu.textContent;
  const bt = box.querySelector(".fx-beat i"); if (bt) { bt.style.animation = "none"; void bt.offsetWidth; bt.style.animation = ""; }
}
function paint() { if (document.body.dataset.view === "fit") { const y = scrollY; render(); scrollTo(0, y); } }
function setPlan(e, k, v) { const f = fit(); f.set[e.id] ||= {}; f.set[e.id][k] = v; save(); }

function pMark(id) { const P = prog(); if (!P || !fSess || fSess.id !== id || P.n >= P_N) return; if (!P.done.includes(id)) { P.done.push(id); save(); } }
function pFinish(fromTask) {
  const P = prog(); if (!P || P.n >= P_N) return; const was = JSON.stringify(P); if (!fromTask) H.moved?.();
  P.hist.push({ n: P.n, d: today(), moves: P.done.length }); P.n++; P.done = []; P.ask = P.n < P_N; save();
  if (fromTask) return; // the list's own "Done" toast takes over
  const linked = H.linkDone("plan");
  render(); $(".fx-plan")?.scrollIntoView({ block: "start" });
  const msg = P.n >= P_N ? "That's all 4 weeks. Seriously, nice work." : pDay(P.n) === 0 ? `Week ${pWeek(P.n - 1) + 1} done. Week ${pWeek(P.n) + 1} adds a little.` : (daily(P.track) ? (P.track === "pt" ? "Session done. These are light enough for daily, unless your PT said otherwise." : "Session done. Stretching daily is fine if it feels good.") : "Session done. Rest a day before the next one.");
  toast(msg + (linked ? " Checked off your list too." : ""), () => { fit().prog = JSON.parse(was); save(); render(); });
}
function vProg() {
  const P = prog();
  if (!P) return `<section class="fx-plan fx-sec"><p class="eyebrow">New here?</p><h2>4-week starter plan</h2><p class="muted sm">Three short sessions a week, about 15 minutes each. It adds a few reps each week, then a third set. It counts sessions, not dates, so a missed day just waits for you. Pick one:</p>
    <div class="fx-tracks">${Object.entries(PROG).map(([k, T]) => `<button class="fx-track" data-ptrack="${k}"><b>${esc(T.name)}</b><span>${esc(T.desc)}</span></button>`).join("")}</div></section>`;
  const T = PROG[P.track];
  if (P.n >= P_N) return `<section class="fx-plan fx-sec done"><p class="eyebrow">Starter plan · ${esc(T.name)}</p><h2>All 4 weeks done</h2><p class="muted sm">${P.hist.length} sessions logged. Keep going with week 4 on repeat, try another track, or build your own from the list below.</p><div class="cta-row"><button class="btn primary" data-fxcheck>Recheck my fitness</button><button class="btn ghost" id="fx-pagain">Repeat week 4</button><button class="btn ghost" id="fx-pquit">Pick a different track</button></div></section>`;
  const w = pWeek(P.n), d = pDay(P.n), M = pMoves(P.track, P.n), all = M.every((x) => P.done.includes(x.id));
  const last = P.hist[P.hist.length - 1], gap = last && last.d === today();
  const ask = P.ask && last ? `<div class="fx-feel"><p class="sm"><b>How did the last session feel?</b> The plan adjusts.</p><div class="chips"><button data-pfeel="easy">Too easy</button><button data-pfeel="ok">About right</button><button data-pfeel="hard">Too much</button></div></div>` : "";
  const bar = Array.from({ length: P_N }, (_, i) => `<i class="${i < P.n ? "on" : i === P.n ? "now" : ""}"></i>`).join("");
  return `<section class="fx-plan fx-sec"><p class="eyebrow">Starter plan · ${esc(T.name)}</p><h2>Week ${w + 1}, session ${d + 1} of 3</h2>
    <div class="fx-pbar" aria-label="${P.n} of ${P_N} sessions done">${bar}</div>
    ${ask}
    ${T.setup ? `<p class="fx-setup sm">${esc(T.setup)}</p>` : ""}
    <p class="muted sm">${["Week 1: easy on purpose. Learn the moves.", "Week 2: a couple more reps.", "Week 3: a third set.", "Week 4: a few more reps. Last week."][w]}${gap && !daily(P.track) ? " You already did one today. Resting a day between sessions is fine too." : ""} Tap a move to start its timer. Bad day? Do one move. It counts.</p>
    <ul class="fx-list fx-pl">${M.map((x) => { const e = exBy(x.id), ok = P.done.includes(x.id); return `<li class="${ok ? "ok" : ""}"><button class="fx-row" data-pmv="${x.id}"><span class="fx-n">${esc(e.name)}</span><span class="fx-m">${x.sets} × ${esc(amtLbl(e, x.amt))}${sided(e) ? " each side" : ""} · ${POS[e.pos]}</span></button><button class="fx-fav fx-chk" data-pchk="${x.id}" aria-pressed="${ok}" aria-label="${ok ? "Uncheck" : "Check off"} ${esc(e.name)}">${ok ? "✓" : ""}</button></li>`; }).join("")}</ul>
    <div class="cta-row">${H.hasLinked("plan") ? "" : `<button class="btn ghost" data-fxlist="plan">Add sessions to my list</button>`}<button class="btn ${all ? "primary" : "ghost"}" id="fx-pfin">${all ? "Finish session" : P.done.length ? `Finish with ${P.done.length} of ${M.length}` : "Mark session done"}</button></div>
    <details class="fx-pmore"><summary>Too hard, or need a change?</summary><p class="muted sm">If a week felt rough, repeat it. Moving up only when it feels OK is the whole trick.</p><div class="cta-row"><button class="btn ghost sm" id="fx-prep">Repeat ${d === 0 && P.n > 0 ? "last" : "this"} week</button><button class="btn ghost sm" id="fx-pquit">Stop the plan</button></div></details>
  </section>`;
}
function bFit(m) {
  if (fChk) return bCheck(m);
  $$("[data-fxcheck]", m).forEach((b) => b.onclick = () => { fChk = { i: -1, a: {} }; render(); scrollTo(0, 0); });
  bWeek(m);
  $$("[data-fxevery]", m).forEach((b) => b.onclick = () => { fit().every = +b.dataset.fxevery; save(); paint(); toast(`Full check every ${fit().every} week${fit().every === 1 ? "" : "s"}. Weekly check-ins in between.`); });
  $("#fx-back", m) && ($("#fx-back", m).onclick = () => { leave(); H.back(); });
  const all = $("#fx-all", m); if (all) all.ontoggle = () => { fAll = all.open; };
  $$("[data-fxci]", m).forEach((b) => b.onclick = () => { leave(); H.checkin?.(); });
  $$("[data-fxcat]", m).forEach((b) => b.onclick = () => { fCat = b.dataset.fxcat; render(); });
  $$("[data-fxf]", m).forEach((b) => b.onclick = () => { if (b.dataset.fxf === "floor") fNoFloor = !fNoFloor; else fSeat = !fSeat; render(); });
  $$("[data-fxfav]", m).forEach((b) => b.onclick = () => { const f = fit(), id = b.dataset.fxfav, i = f.fav.indexOf(id); i < 0 ? f.fav.push(id) : f.fav.splice(i, 1); save(); paint(); });
  $$("[data-fx]", m).forEach((b) => b.onclick = () => { fEx = b.dataset.fx; fSess = null; R = null; render(); scrollTo(0, 0); });
  $$("[data-pmv]", m).forEach((b) => b.onclick = () => { const P = prog(), mv = pMoves(P.track, P.n).find((x) => x.id === b.dataset.pmv); fSess = mv; fEx = mv.id; R = null; render(); scrollTo(0, 0); });
  $$("[data-ptrack]", m).forEach((b) => b.onclick = () => { fit().prog = { track: b.dataset.ptrack, n: 0, done: [], hist: [], start: today() }; save(); render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); });
  $$("[data-pchk]", m).forEach((b) => b.onclick = () => { const P = prog(), id = b.dataset.pchk, i = P.done.indexOf(id); i < 0 ? P.done.push(id) : P.done.splice(i, 1); save(); paint(); });
  $$("[data-fxlist]", m).forEach((b) => b.onclick = () => { const k = b.dataset.fxlist; if (k === "plan") { const P = prog(); H.addLinked({ fit: "plan", title: `Starter plan: ${PROG[P.track].name.toLowerCase().replace("pt-", "PT-")} session`, rep: daily(P.track) ? 1 : 2, mins: 15, eff: P.track === "seat" || daily(P.track) ? 1 : 2, notes: "Opens the Exercise screen.\nFinish the session there and this checks itself off." }); } else { const e = exBy(k.slice(3)); H.addLinked({ fit: k, title: `Exercise: ${e.name.toLowerCase().replace("pt-", "PT-")}`, rep: 0, mins: 5, eff: e.cat === "seat" || e.cat === "yoga" || e.cat === "pt" ? 1 : 2, notes: e.how }); } paint(); });
  if (scrollTo_) { const t = scrollTo_; scrollTo_ = null; setTimeout(() => $(t)?.scrollIntoView({ block: "start" }), 30); }
  $$("[data-pfeel]", m).forEach((b) => b.onclick = () => {
    const P = prog(), was = JSON.stringify(P), f = b.dataset.pfeel, last = P.hist[P.hist.length - 1], prev = P.hist[P.hist.length - 2]; last.feel = f; P.ask = false; let msg;
    if (f === "hard") { P.n = Math.max(0, P.n - 1); P.done = []; msg = "We'll repeat that session. Steady beats fast."; }
    else if (f === "easy" && prev?.feel === "easy" && pWeek(P.n) < 3) { P.n = (pWeek(P.n) + 1) * 3; P.done = []; msg = `Two easy sessions in a row, so you're moving up to week ${pWeek(P.n) + 1}.`; }
    else msg = f === "easy" ? "Noted. One more easy one and you move up a week." : "Good. That's the right spot.";
    save(); render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(msg, () => { fit().prog = JSON.parse(was); save(); render(); });
  });
  const pf = $("#fx-pfin", m); if (pf) pf.onclick = () => pFinish();
  const pr = $("#fx-prep", m); if (pr) pr.onclick = () => { const P = prog(), was = P.n; P.n = pWeek(P.n) * 3 - (pDay(P.n) === 0 && P.n > 0 ? 3 : 0); P.n = Math.max(0, P.n); P.done = []; save(); render(); toast(`Back to week ${pWeek(P.n) + 1}, session 1. No shame in a second lap.`, () => { P.n = was; save(); render(); }); };
  const pq = $("#fx-pquit", m); if (pq) pq.onclick = () => { const was = fit().prog; delete fit().prog; save(); render(); toast("Plan stopped. Your logged sets stay.", () => { fit().prog = was; save(); render(); }); };
  const pa = $("#fx-pagain", m); if (pa) pa.onclick = () => { const P = prog(); P.n = 9; P.done = []; P.lap = (P.lap || 0) + 1; save(); render(); };
  const e = fEx && exBy(fEx); if (!e) return;
  $("#fx-list", m).onclick = () => { const back = fSess; leave(); fEx = null; fSess = null; render(); if (back) $(".fx-plan")?.scrollIntoView({ block: "start" }); else scrollTo(0, 0); };
  const go = $("#fx-go", m); if (go) go.onclick = () => begin(e);
  const tap = $("#fx-tap", m); if (tap) tap.onpointerdown = (ev) => { ev.preventDefault(); R.n++; beep(R.n >= R.amt ? 880 : 440, 0.06); buzz(20); paint(); setTimeout(() => $("#fx-tap")?.focus(), 0); };
  const side = $("#fx-side", m); if (side) side.onclick = () => { R.side = 1; beep(660, 0.15); paint(); };
  const end = $("#fx-end", m); if (end) end.onclick = () => { stopTick(); if (sided(e) && !R.pace && !isHold(e)) R.side = 1; if (isHold(e)) { const n = R.n; R.amt0 = R.amt; R.amt = n; R.side = 1; afterWork(e); R.amt = R.amt0; } else { R.side = 1; afterWork(e); } };
  const pause = $("#fx-pause", m); if (pause) pause.onclick = () => { stopTick(); R.prev = R.phase; R.phase = "paused"; paint(); };
  const res = $("#fx-resume", m); if (res) res.onclick = () => { R.phase = R.prev || "work"; startTick(e); paint(); };
  const toss = $("#fx-toss", m); if (toss) toss.onclick = () => { stopTick(); R.phase = R.set > 1 || fit().log.some((l) => l.ex === e.id && l.d === today()) ? "ready" : "idle"; R.n = 0; R.side = 0; wake(false); paint(); };
  const more = $("#fx-more15", m); if (more) more.onclick = () => { R.left += 15; paintRun(); };
  const skip = $("#fx-skip", m); if (skip) skip.onclick = () => { stopTick(); R.set++; R.side = 0; R.n = 0; R.phase = "ready"; paint(); };
  const again = $("#fx-again", m); if (again) again.onclick = () => { R.sets++; R.set++; R.phase = "ready"; paint(); };
  const fin = $("#fx-fin", m); if (fin) fin.onclick = () => { const back = fSess; R = null; fEx = null; fSess = null; render(); if (back) $(".fx-plan")?.scrollIntoView({ block: "start" }); else scrollTo(0, 0); };
  $$("[data-fxstep]", m).forEach((b) => b.onclick = () => { const i = $("#fx-" + b.dataset.fxstep, m); if (i.disabled) return; i.value = Math.max(+i.dataset.min, Math.min(+i.dataset.max, (+i.value || 0) + +b.dataset.d)); i.dispatchEvent(new Event("change")); });
  ["sets", "amt", "wt"].forEach((k) => { const i = $("#fx-" + k, m); if (!i) return; i.onchange = () => { const v = Math.max(+i.dataset.min, Math.min(+i.dataset.max, Math.round(+i.value || 0))); i.value = v; if (R[k] === v) return; R[k] = v; setPlan(e, k, v); if (k === "sets" && R.set > v) R.sets = R.set; setTimeout(paint, 0); }; });
  $$("[data-fxpace]", m).forEach((b) => b.onclick = () => { R.pace = +b.dataset.fxpace; setPlan(e, "pace", R.pace); paint(); });
  $$("[data-fxrest]", m).forEach((b) => b.onclick = () => { fit().rest = +b.dataset.fxrest; save(); paint(); });
  const snd = $("[data-fxsnd]", m); if (snd) snd.onclick = () => { fit().snd = !fit().snd; save(); paint(); };
  const bz = $("[data-fxbuzz]", m); if (bz) bz.onclick = () => { fit().buzz = !fit().buzz; save(); paint(); };
  $$("[data-fxdel]", m).forEach((b) => b.onclick = () => { const f = fit(), i = f.log.findIndex((l) => l.id === b.dataset.fxdel); if (i < 0) return; const [x] = f.log.splice(i, 1); save(); paint(); toast("Set deleted.", () => { f.log.splice(i, 0, x); save(); paint(); }); });
}
function leave() { cStop(); fSess = fEx ? fSess : null; stopTick(); wake(false); if (R && !["idle", "done", "ready"].includes(R.phase)) R = null; }
// 28-day activity calendar, Monday first
function calH() {
  const L = fit().log, P = prog(), days = new Set(L.map((l) => l.d)), pd = new Set((P?.hist || []).map((h) => h.d));
  const t0 = new Date(today() + "T12:00"), back = (t0.getDay() + 6) % 7 + 21, cells = [];
  for (let i = back; i >= -(6 - (t0.getDay() + 6) % 7); i--) { const d = isoOff(-i), fut = i < 0; cells.push(`<i class="${fut ? "fut" : pd.has(d) ? "plan" : days.has(d) ? "on" : ""}${d === today() ? " now" : ""}" title="${esc(dayLbl(d))}">${+d.slice(8)}</i>`); }
  const n = [...new Set([...days, ...pd])].filter((d) => d >= isoOff(-27)).length;
  return `<section class="fx-cal fx-sec"><h2>Last 4 weeks</h2><p class="muted sm">${n} active day${n === 1 ? "" : "s"}. <span class="fx-key on"></span> moved <span class="fx-key plan"></span> plan session</p><div class="fx-calg" aria-label="Activity calendar"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cells.join("")}</div></section>`;
}
// ---- Fitness check (v191): adapts to you. Everyone starts with the gentle tests; maxing one unlocks a harder version.
// Gentle tests adapted for home use from CDC STEADI's chair stand and 4-stage balance tests. Harder tests follow common field tests
// (timed squats, push-ups, curl-ups, sit-and-reach, a 3-minute step test). Body measurements and pulse are optional and stay on this phone.
const CHK_SRC = [["CDC: 30-second chair stand", "https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-30Sec-508.pdf"], ["CDC: 4-stage balance test", "https://www.cdc.gov/steadi/media/pdfs/STEADI-Assessment-4Stage-508.pdf"], ["American Heart Association: target heart rates and how to take your pulse", "https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates"], ["CDC: measuring physical activity intensity", "https://www.cdc.gov/physical-activity-basics/measuring/index.html"]];
const CHK = [
  { k: "body", kind: "body", h: "Body measurements", how: "All optional. Same time of day each check if you can, before eating. A soft tape measure for the rest. Skip anything you don't have. These stay on this phone." },
  { k: "hr0", kind: "pulse", h: "Resting pulse", fig: null, how: "Sit quietly for a few minutes first. Two fingers on the inside of your wrist or the side of your neck. Count beats for 15 seconds and multiply by 4, or read a watch. Optional.", fields: [["rest", "Resting pulse, beats per minute"]] },
  { k: "legs", kind: "count", t: 30, hands: true, cant: true, h: "Legs: chair stands", setup: "Sturdy chair without wheels, back against a wall. Sit in the middle, feet flat. Arms crossed on your chest if you can.", how: "Tap Start, then stand all the way up and sit back down, as many times as you comfortably can in 30 seconds. Tap the big button each time you stand. Pushing off with your hands is OK; just tick the box.", unit: "stands" },
  { k: "squat", kind: "count", t: 60, h: "Legs, harder: squats", fig: "squat", show: (a) => a.legs && !a.legs.cant && !a.legs.hands && a.legs.n >= 15, setup: "You maxed the chair stands, so here's the harder version. Feet shoulder-width. A counter in reach is fine.", how: "Squat until your thighs are about level with a chair seat, then stand all the way up. As many good ones as you can in 60 seconds. Stop when your form breaks.", unit: "squats" },
  { k: "push", kind: "count", t: 60, h: "Upper body: push-ups", vers: [["chair", "Chair push-up", "sdip"], ["wall", "Wall", "wallpush"], ["knee", "Knees down", "pushup"], ["full", "Full", "pushup"]], setup: "Pick the hardest version you can do at least a few of with your body straight.", how: "As many as you can in 60 seconds. Resting at the top is fine. Stop when your form breaks or anything pinches.", unit: "push-ups" },
  { k: "core", kind: "count", t: 60, h: "Core: curl-ups", vers: [["lean", "Seated lean-back", "slean"], ["bug", "Dead bug", "deadbug"], ["curl", "Curl-up", "curlup"]], setup: "Pick a version. Seated lean-back: lean back a few inches and return. Dead bug: each side counts as one. Curl-up: hands slide up your thighs to your knees.", how: "Slow and controlled for 60 seconds. Stop if your neck or low back complains.", unit: "reps" },
  { k: "bal", h: "Balance: five stances", t: 10, setup: "Counter in front, chair right behind you, cane in reach. Someone nearby is best. Hold the counter to get set, then let go only if you feel steady.", how: "Try each stance for 10 seconds, easiest first. Stop at the first one you can't hold without grabbing the counter. The timer is there if you want it.", opts: [[0, "I can't stand safely without holding on"], [1, "Feet side by side"], [2, "Half step: one foot's heel by the other's big toe"], [3, "Heel to toe"], [4, "One foot"], [5, "One foot, eyes closed"]], q: "Hardest one you held for 10 seconds?" },
  { k: "reach", h: "Flexibility: seated reach", setup: "Sit near the front of the chair. One leg straight out, heel on the floor, toes up. Other foot flat.", how: "Breathe out and slide both hands down the straight leg as far as is comfortable. No bouncing, no forcing.", opts: [[1, "Knee or above"], [2, "Shin"], [3, "Ankle"], [4, "Toes or past"]], q: "Where did your fingertips get to?" },
  { k: "reach2", h: "Flexibility, harder: floor sit-and-reach", fig: "sfold", show: (a) => a.reach === 4, setup: "You reached your toes, so here's the floor version. Sit on the floor, legs straight, feet a little apart against a wall or step.", how: "Breathe out and slide your hands forward along the floor, one on top of the other. Hold 2 seconds. No bouncing.", opts: [[1, "Short of my toes"], [2, "Fingertips to toes"], [3, "Past my toes"], [4, "Palms flat past my toes"]], q: "How far did you get?" },
  { k: "end", h: "Stamina: seated march", t: 120, up: true, setup: "Sit tall. Fan on if it's warm. Water nearby.", how: "March your knees up and down at an easy, steady pace for up to 2 minutes. Stop whenever you need to and tap I stopped. Stopping early is useful information, not failure." },
  { k: "step", h: "Stamina, harder: 3-minute step test", fig: "stepup", t: 180, up: true, beat: 625, show: (a) => a.end >= 120 && a.legs && !a.legs.cant && a.legs.n >= 12, setup: "You did the full march, so here's the harder version. Bottom stair or a sturdy step about 12 inches high, rail in reach.", how: "Step up, up, down, down with the beeps, about 24 steps a minute, for 3 minutes. Switch the leading foot whenever you like. Stop anytime and tap I stopped." },
  { k: "hr1", kind: "pulse", h: "Pulse after", rest: true, show: (a) => a.end != null || a.step != null, how: "Right after the stamina test, take your pulse. Then rest sitting for 1 minute and take it again. The drop in that minute is your recovery; a bigger drop usually means a fitter heart. Track yours against yourself. Optional.", fields: [["post", "Right after, beats per minute"], ["rec", "1 minute later"]] },
  { k: "gear", h: "Anything to steer the plan?", how: "Pick the one that fits best. It can change which plan you get.", opts: [[1, "A physical therapist gave me home exercises"], [2, "Standing work is hard right now, but I can lie down"], [3, "I have a kettlebell"], [4, "I'd like to work toward jogging"], [0, "None of these"]] },
  { k: "feel", h: "How do you feel now?", how: "Honest answer. It changes where you start.", opts: [[3, "Fine"], [2, "A bit tired"], [1, "Wiped out"]] },
];
const LVW = ["Seated for now", "Building", "Solid", "Strong", "Athletic"];
const BALW = ["Holding on", "Feet side by side", "Half step", "Heel to toe", "One foot", "One foot, eyes closed"], REACHW = ["", "Knee", "Shin", "Ankle", "Toes"], REACH2W = ["", "Floor: short of toes", "Floor: to toes", "Floor: past toes", "Floor: palms past toes"];
const VERW = { chair: "chair", wall: "wall", knee: "knee", full: "full", lean: "seated lean-backs", bug: "dead bugs", curl: "curl-ups" };
const BODYF = [["wt", "Weight", "lb"], ["waist", "Waist", "in"], ["hips", "Hips", "in"], ["chest", "Chest", "in"], ["arm", "Upper arm", "in"], ["thigh", "Thigh", "in"]];
let fChk = null; // {i, a:{}, tm:{left, n, el, run, done}}
let ctick = null, cbeat = null;
const checks = () => (fit().checks ||= []);
const shown = (s, a) => !s.show || s.show(a);
function cStop() { if (ctick) { clearInterval(ctick); ctick = null; } if (cbeat) { clearInterval(cbeat); cbeat = null; } wake(false); }
const vLv = (x, b, cap, thr) => Math.min(cap, b + thr.filter((t) => x.n >= t).length);
const PUSHL = { chair: [0, 1, [5]], wall: [1, 2, [15]], knee: [2, 3, [10]], full: [3, 4, [15]] }, COREL = { lean: [0, 1, [10]], bug: [1, 2, [12]], curl: [2, 4, [15, 30]] };
function levels(a) {
  const L = {};
  if (a.legs) L.legs = a.legs.cant ? 0 : a.legs.n < 5 || a.legs.hands ? 1 : a.legs.n < 10 ? 2 : 3;
  if (a.squat && L.legs >= 3 && a.squat.n >= 25) L.legs = 4;
  if (a.push && PUSHL[a.push.v]) { const [b, c, t] = PUSHL[a.push.v]; L.push = vLv(a.push, b, c, t); }
  if (a.core && COREL[a.core.v]) { const [b, c, t] = COREL[a.core.v]; L.core = vLv(a.core, b, c, t); }
  if (a.bal != null) L.bal = a.bal >= 5 ? 4 : Math.min(3, a.bal);
  if (a.reach != null) L.reach = a.reach2 >= 3 ? 4 : Math.min(3, a.reach);
  if (a.end != null) L.end = a.end < 30 ? 1 : a.end < 90 ? 2 : 3;
  if (a.step != null && L.end === 3 && a.step >= 180) L.end = 4;
  return L;
}
function recommend(L, feel, g) {
  const why = { sstr: "builds your legs from a chair first", bal: "balance is your lowest score, and better balance means fewer falls", yoga: "flexibility is your lowest score", seat: "it builds stamina without wearing you out", stand: "you've got a solid base, so standing work is next", body: "your strength scores are strong, so bodyweight work with real challenge is next", run: "your stamina and legs are strong, so short jogs are next" };
  const str = ["legs", "push", "core"].filter((k) => L[k] != null).map((k) => L[k]), smin = str.length ? Math.min(...str) : null;
  let track;
  if (feel === 1) track = "seat";
  else if (L.legs === 0 || L.bal === 0) track = "sstr";
  else {
    const order = [["bal", "bal"], ["legs", "sstr"], ["end", "seat"], ["reach", "yoga"]].filter(([k]) => L[k] != null);
    const min = Math.min(...order.map(([k]) => L[k]));
    track = min >= 2 || !order.length ? "stand" : order.find(([k]) => L[k] === min)[1];
    if (track === "seat" && L.legs >= 2) track = "stand"; // low stamina but decent legs: standing work with easy marching
    if (track === "stand" && smin != null && smin >= 3 && str.length >= 2 && L.bal >= 2) track = "body";
  }
  const vals = Object.values(L), avg = vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
  const n = feel >= 2 && vals.length >= 3 && Math.min(...vals) >= 2 && avg >= 2.5 ? 3 : 0;
  let why2 = feel === 1 ? "you're wiped out, so gentle first" : track === "stand" && L.end <= 1 ? "your legs are fine but stamina is lowest, and this one builds it with easy marching" : why[track], alt = null;
  const runOk = L.end >= 3 && L.legs >= 3 && L.bal >= 2 && feel !== 1;
  if (g === 1 || g === 2) { alt = track; track = "pt"; why2 = g === 1 ? "a PT gave you home exercises, and this one builds the common ones. Their sheet wins on sets and reps" : "standing is hard right now, and this one is all lying down"; }
  else if (g === 4 && runOk) { alt = track; track = "run"; why2 = why.run; }
  else if (g === 3 && track === "stand") { track = "kb"; why2 = "you've got a solid base and a kettlebell"; }
  else if (g === 3) alt = "kb";
  else if (track === "body" && L.end >= 4) alt = "run";
  return { track, n, why: why2, alt: alt && alt !== track && (vals.length || alt === "kb") ? alt : null };
}
function rawLbl(k, a) {
  if (k === "legs") return a.legs.cant ? "Needs help to stand" : `${a.legs.n} stand${a.legs.n === 1 ? "" : "s"}${a.legs.hands ? ", with hands" : ""}${a.squat ? `; ${a.squat.n} squats in 60 sec` : ""}`;
  if (k === "push" || k === "core") return `${a[k].n} ${VERW[a[k].v]}${k === "push" ? " push-ups" : ""}`;
  if (k === "bal") return BALW[a.bal]; if (k === "reach") return a.reach2 ? REACH2W[a.reach2] : REACHW[a.reach];
  if (k === "end") return a.step != null ? `step test ${a.step >= 180 ? "full 3 min" : secs(a.step)}` : a.end >= 120 ? "Full 2 min" : secs(a.end);
  return "";
}
const CLBL = { legs: "Legs", push: "Upper body", core: "Core", bal: "Balance", reach: "Flexibility", end: "Stamina" };
const bpm = (v) => { const n = Math.round(+v); return n >= 30 && n <= 230 ? n : null; };
function vCheck() {
  const C = fChk, top = `<div class="g-toprow"><button class="btn ghost sm" id="fc-x">← Exercise</button></div>`;
  if (C.i < 0) return `<section class="fx fx-chkv">${top}<p class="eyebrow">Move</p><h1>Fitness check</h1>
    <p class="muted">Short tests for legs, upper body, core, balance, flexibility, and stamina, plus optional body measurements and pulse. 5 to 10 minutes. Max out a test and it offers a harder version, so it works whether you're starting from a chair or already training. It's your own starting line, not a grade.</p>
    <p class="fx-safe sm"><b>Safety first.</b> Do it on an OK day, not mid-flare. Cool room, water nearby, chair behind you for anything standing. Skip any test that feels unsafe. Stop for chest pain, dizziness, new numbness, or legs going heavy. Not medical advice; a PT or trainer can do a fuller version.</p>
    <ol class="fx-cl">${["Body measurements and resting pulse (optional)", "Legs", "Upper body", "Core", "Balance", "Flexibility", "Stamina, then pulse after (optional)"].map((s) => `<li>${s}</li>`).join("")}</ol>
    <div class="cta-row"><button class="btn primary lg" id="fc-go">Start the check</button></div>
    <p class="muted fine fx-src">Adapted from ${CHK_SRC.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(", ")}.</p></section>`;
  if (C.i >= CHK.length) return vResult();
  const s = CHK[C.i], tm = C.tm || {}, a = C.a, last = checks()[checks().length - 1];
  let body = "", fig = s.fig === null ? null : s.fig || (window.NMFig && NMFig.chk(s.k));
  if (s.kind === "count") {
    const n = tm.n || 0, ver = s.vers ? (tm.v || (a[s.k] && a[s.k].v) || (last && last.a[s.k] && last.a[s.k].v) || s.vers[1][0]) : null;
    if (s.vers) { tm.v = ver; fig = s.vers.find((x) => x[0] === ver)[2]; }
    const vchips = s.vers && !tm.run && !tm.done ? `<div class="chips fc-ver" role="radiogroup" aria-label="Version">${s.vers.map(([k, l]) => `<button role="radio" aria-checked="${k === ver}" data-fcver="${k}">${esc(l)}</button>`).join("")}</div>` : "";
    body = tm.run ? `<p class="fx-big"><b id="fc-clock">${tm.left}</b><span>seconds left</span></p><button class="fx-tap" id="fc-tap" aria-label="Count one"><b>${n}</b><span>tap each one</span></button><div class="cta-row"><button class="btn ghost" id="fc-stop">Stop early</button></div>`
      : tm.done ? `<p class="fx-big"><b>${n}</b><span>${s.unit}. Fix the count if needed:</span></p><div class="fx-step cta-row"><button class="btn ghost" data-fcn="-1" aria-label="One fewer">−</button><button class="btn ghost" data-fcn="1" aria-label="One more">+</button></div>${s.hands ? `<label class="fx-ck"><input type="checkbox" id="fc-hands" ${tm.hands ? "checked" : ""}> I pushed off with my hands</label>` : ""}<div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button><button class="btn ghost" id="fc-redo">Redo</button></div>`
      : `${vchips}<div class="cta-row"><button class="btn primary lg" id="fc-start">Start ${s.t} seconds</button></div>${s.cant ? `<div class="cta-row"><button class="btn ghost sm" id="fc-cant">I can't stand up without help</button></div>` : ""}`;
  } else if (s.kind === "body") {
    const lb = last && last.body || {}, ht = a.body?.ht || lb.ht || fit().ht || 0, prev = a.body || {};
    body = `<div class="fc-body"><div class="fc-ht"><span>Height</span><label><input type="number" inputmode="numeric" id="fc-ft" min="3" max="8" value="${ht ? Math.floor(ht / 12) : ""}" aria-label="Feet"> ft</label><label><input type="number" inputmode="numeric" id="fc-in" min="0" max="11" value="${ht ? ht % 12 : ""}" aria-label="Inches"> in</label></div>
      ${BODYF.map(([k, l, u]) => `<label class="fc-bf"><span>${l}${lb[k] ? ` <em class="muted">last ${lb[k]} ${u}</em>` : ""}</span><span><input type="number" inputmode="decimal" step="0.1" data-fcb="${k}" value="${prev[k] ?? ""}"> ${u}</span></label>`).join("")}
      <p class="muted fine">Measure around the widest part for hips, chest, arm, and thigh; waist at your belly button. Same spot each time matters more than the exact spot.</p></div>
      <div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button></div>`;
  } else if (s.kind === "pulse") {
    const v = a[s.k] || {};
    body = `<div class="fc-body">${s.fields.map(([k, l]) => `<label class="fc-bf"><span>${l}</span><span><input type="number" inputmode="numeric" data-fchr="${k}" value="${v[k] ?? ""}" placeholder="bpm"></span></label>`).join("")}
      <p class="muted fine">Counting by hand: 15 seconds, then times 4. 18 beats is 72.</p>
      <div class="cta-row fc-tmr">${tm.run ? `<span class="fx-today" id="fc-clock">${tm.left} sec</span>` : `<button class="btn ghost sm" id="fc-start" data-t="15">15-second count</button>${s.rest ? `<button class="btn ghost sm" id="fc-start2" data-t="60">1-minute rest timer</button>` : ""}`}</div>
      <div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button></div></div>`;
  } else if (s.k === "end" || s.k === "step") {
    const full = s.t;
    body = tm.run ? `<p class="fx-big"><b id="fc-clock">${secs(tm.el || 0)}</b><span>of ${full / 60} minutes</span></p>${s.beat ? `<p class="muted sm">Up, up, down, down with the beeps.${fit().snd ? "" : " Beeps are off in Exercise settings."}</p>` : ""}<div class="cta-row"><button class="btn primary lg" id="fc-stop">I stopped</button></div>`
      : tm.done ? `<p class="fx-big"><b>${tm.el >= full ? secs(full).replace(" sec", "") : secs(tm.el)}</b><span>${tm.el >= full ? `The whole ${full / 60} minutes. Nice.` : "Got it."}</span></p><div class="cta-row"><button class="btn primary lg" id="fc-next">Next</button><button class="btn ghost" id="fc-redo">Redo</button></div>`
      : `<div class="cta-row"><button class="btn primary lg" id="fc-start">${s.k === "step" ? "Start stepping" : "Start marching"}</button></div>`;
  } else {
    body = `${s.t ? `<div class="cta-row fc-tmr">${tm.run ? `<span class="fx-today" id="fc-clock">${tm.left} sec</span>` : `<button class="btn ghost sm" id="fc-start">${tm.done ? "Time another stance" : "10-second timer"}</button>`}</div>` : ""}
      ${s.q ? `<p><b>${esc(s.q)}</b></p>` : ""}<div class="fx-tracks">${s.opts.map(([v, l]) => `<button class="fx-track${a[s.k] === v ? " on" : ""}" data-fcopt="${v}"><b>${esc(l)}</b></button>`).join("")}</div>`;
  }
  const vis = CHK.filter((x) => shown(x, a)), at = vis.indexOf(s);
  return `<section class="fx fx-chkv">${top}<p class="eyebrow">Fitness check · ${at + 1} of ${vis.length}</p><h1>${esc(s.h)}</h1>
    <div class="fx-pbar" aria-hidden="true">${vis.map((_, j) => `<i class="${j < at ? "on" : j === at ? "now" : ""}"></i>`).join("")}</div>
    ${fig && window.NMFig ? NMFig.html(fig, s.h) : ""}${s.setup ? `<p class="fx-setup sm">${esc(s.setup)}</p>` : ""}<p class="muted">${esc(s.how)}</p>
    <div class="fx-run">${body}</div>
    <div class="cta-row"><button class="btn ghost sm" id="fc-prev">${at ? "Back" : "Intro"}</button>${s.k === "feel" ? "" : `<button class="btn ghost sm" id="fc-skip">Skip this one</button>`}</div></section>`;
}
function vResult() {
  const C = fChk, a = C.a, L = levels(a), r = recommend(L, a.feel, a.gear), prev = checks()[checks().length - 1], P = prog(), T = PROG[r.track];
  const same = P && P.n < P_N && P.track === r.track;
  const rows = Object.keys(CLBL).map((k) => L[k] == null ? `<li><span>${CLBL[k]}</span><span class="muted">Skipped</span></li>` : `<li><span>${CLBL[k]}</span><span class="fc-lv"><i style="--lv:${L[k]}"></i></span><span><b>${LVW[L[k]]}</b> · ${esc(rawLbl(k, a))}${prev && prev.a[k] != null ? `<em class="muted"> was ${esc(rawLbl(k, prev.a))}</em>` : ""}</span></li>`).join("");
  const B = a.body || {}, pb = prev && prev.body || {}, hr = { ...(a.hr0 || {}), ...(a.hr1 || {}) }, ph = prev && prev.hr || {};
  const extra = [...BODYF.filter(([k]) => B[k]).map(([k, l, u]) => `${l} ${B[k]} ${u}${pb[k] ? ` (was ${pb[k]})` : ""}`), hr.rest ? `Resting pulse ${hr.rest}${ph.rest ? ` (was ${ph.rest})` : ""}` : "", hr.post && hr.rec ? `Recovery: dropped ${hr.post - hr.rec} beats in 1 minute${ph.post && ph.rec ? ` (was ${ph.post - ph.rec})` : ""}` : ""].filter(Boolean);
  return `<section class="fx fx-chkv"><div class="g-toprow"><button class="btn ghost sm" id="fc-x">← Exercise</button></div><p class="eyebrow">Fitness check · results</p><h1>${prev ? "Since last time" : "Your starting line"}</h1>
    <ul class="fc-res">${rows}</ul>
    ${extra.length ? `<p class="sm fc-extra">${extra.map(esc).join(" · ")}</p>` : ""}
    <div class="fx-plan fx-sec"><p class="eyebrow">Recommended</p><h2>${esc(T.name)}${r.n ? ", starting week 2" : ""}</h2><p class="muted sm">Because ${esc(r.why)}.${r.n ? " Your scores say week 1 would bore you." : ""} ${T.desc ? esc(T.desc) : ""}</p>${r.alt ? `<p class="muted sm">${r.alt === "kb" ? "Kettlebell plan once your scores are solid." : `Your scores also point to ${esc(PROG[r.alt].name.toLowerCase().replace("pt-", "PT-"))}. Try it after this one, or pick it below.`}</p>` : ""}
    ${same ? `<p class="sm">That's the plan you're already on. Keep going.</p>` : ""}
    <label class="fx-ck"><input type="checkbox" id="fc-rt" ${H.hasLinked("plan") ? "disabled" : "checked"}> ${H.hasLinked("plan") ? "Sessions are already on your list" : `Put sessions on my list (${daily(r.track) ? "daily" : "every other day"}), a weekly check-in, and the next full check`}</label>
    <div class="cta-row">${same ? `<button class="btn primary" id="fc-keep">Save and keep going</button>` : `<button class="btn primary" id="fc-use" data-t="${r.track}" data-n="${r.n}">Start ${esc(T.name.toLowerCase().replace("pt-", "PT-"))}</button>${P && P.n < P_N ? `<button class="btn ghost" id="fc-keep">Keep my current plan</button>` : `<button class="btn ghost" id="fc-pick">Pick a different plan</button>`}`}</div></div></section>`;
}
function cSave() {
  const a = fChk.a, rec = { d: today(), a, lv: levels(a), feel: a.feel };
  if (a.body && Object.keys(a.body).length) { rec.body = a.body; if (a.body.ht) fit().ht = a.body.ht; }
  const hr = { ...(a.hr0 || {}), ...(a.hr1 || {}) }; if (Object.keys(hr).length) rec.hr = hr;
  const C = checks(); if (C.length && C[C.length - 1].d === today()) C.pop(); C.push(rec); save(); H.linkDone("check"); return rec;
}
const every = () => fit().every || 4;
function wkLinked() { if (!H.hasLinked("week")) H.addLinked({ fit: "week", title: "Weekly fitness check-in (1 min)", rep: 7, mins: 1, eff: 1, due: isoOff(7), notes: "Three quick questions on Exercise. The plan holds, steps up, or steps back." }, true); }
function cRoutine(track) {
  const box = $("#fc-rt"); if (!box || !box.checked || box.disabled) return false;
  H.addLinked({ fit: "plan", title: `Starter plan: ${PROG[track].name.toLowerCase().replace("pt-", "PT-")} session`, rep: daily(track) ? 1 : 2, mins: track === "run" ? 30 : 15, eff: track === "seat" || daily(track) ? 1 : 2, notes: "Opens the Exercise screen.\nFinish the session there and this checks itself off." }, true);
  if (!H.hasLinked("check")) H.addLinked({ fit: "check", title: "Fitness check (5 to 10 min)", rep: 0, mins: 10, eff: 2, due: isoOff(7 * every()), notes: "Same tests. Opens the fitness check and shows what changed." }, true);
  wkLinked();
  return true;
}
function bCheck(m) {
  const C = fChk, s = CHK[C.i], tm = (C.tm ||= {});
  const x = $("#fc-x", m); if (x) x.onclick = () => { cStop(); fChk = null; render(); scrollTo(0, 0); };
  const go = $("#fc-go", m); if (go) go.onclick = () => { C.i = 0; C.tm = {}; render(); scrollTo(0, 0); };
  const step = (d) => { cStop(); C.i += d; while (C.i >= 0 && C.i < CHK.length && !shown(CHK[C.i], C.a)) { delete C.a[CHK[C.i].k]; C.i += d; } C.tm = {}; if (C.i < 0) C.i = -1; render(); scrollTo(0, 0); };
  const pv = $("#fc-prev", m); if (pv) pv.onclick = () => step(-1);
  const sk = $("#fc-skip", m); if (sk) sk.onclick = () => { delete C.a[s.k]; step(1); };
  $$("[data-fcopt]", m).forEach((b) => b.onclick = () => { C.a[s.k] = +b.dataset.fcopt; step(1); });
  $$("[data-fcver]", m).forEach((b) => b.onclick = () => { tm.v = b.dataset.fcver; render(); });
  const timer = (t0) => { C.tm = { ...tm, left: t0, n: 0, el: 0, run: true, done: false }; beep(660, 0.15); buzz(40); wake(true); render();
    const up = s.up && !s.kind, keep = s.kind === "pulse" || s.k === "bal";
    if (s.beat) { let bn = 0; cbeat = setInterval(() => beep(bn++ % 4 < 2 ? 620 : 520, 0.05, 0.3), s.beat); }
    ctick = setInterval(() => { const t = C.tm; if (up) { t.el++; if (t.el >= s.t) { t.run = false; t.done = true; cStop(); beep(880, 0.3); buzz(200); render(); return; } } else { t.left--; if (t.left <= 3 && t.left > 0) beep(520, 0.06); if (t.left <= 0) { t.run = false; t.done = s.kind !== "pulse"; cStop(); beep(880, 0.3); buzz(200); render(); if (s.kind === "pulse") toast(t0 === 60 ? "One minute. Take your pulse again now." : "Time. Times your count by 4."); return; } }
      const c = $("#fc-clock"); if (c) c.textContent = up ? secs(t.el) : keep ? `${t.left} sec` : t.left; }, 1000); };
  const st = $("#fc-start", m); if (st) st.onclick = () => { if (s.kind === "pulse") keepVals(); timer(+(st.dataset.t || s.t)); };
  const st2 = $("#fc-start2", m); if (st2) st2.onclick = () => { keepVals(); timer(60); };
  const tap = $("#fc-tap", m); if (tap) tap.onpointerdown = (ev) => { ev.preventDefault(); C.tm.n++; beep(440, 0.05); buzz(20); tap.querySelector("b").textContent = C.tm.n; };
  const sp = $("#fc-stop", m); if (sp) sp.onclick = () => { cStop(); C.tm.run = false; C.tm.done = true; render(); };
  $$("[data-fcn]", m).forEach((b) => b.onclick = () => { tm.n = Math.max(0, Math.min(200, tm.n + +b.dataset.fcn)); render(); });
  const hd = $("#fc-hands", m); if (hd) hd.onchange = () => { tm.hands = hd.checked; };
  const rd = $("#fc-redo", m); if (rd) rd.onclick = () => { C.tm = { v: tm.v }; render(); };
  const ct = $("#fc-cant", m); if (ct) ct.onclick = () => { C.a.legs = { n: 0, hands: true, cant: true }; step(1); };
  function keepVals() {
    if (s.kind === "pulse") { const v = {}; $$("[data-fchr]", m).forEach((i) => { const n = bpm(i.value); if (n) v[i.dataset.fchr] = n; }); if (Object.keys(v).length) C.a[s.k] = v; else delete C.a[s.k]; }
    if (s.kind === "body") { const v = {}; const ft = +$("#fc-ft", m).value || 0, inch = +$("#fc-in", m).value || 0; if (ft >= 3 && ft <= 8) v.ht = ft * 12 + Math.min(11, Math.max(0, Math.round(inch))); $$("[data-fcb]", m).forEach((i) => { const n = Math.round(+i.value * 10) / 10; if (n > 0 && n < 1000) v[i.dataset.fcb] = n; }); if (Object.keys(v).length) C.a.body = v; else delete C.a.body; }
  }
  const nx = $("#fc-next", m); if (nx) nx.onclick = () => {
    if (s.kind === "count") C.a[s.k] = s.k === "legs" ? { n: tm.n, hands: !!tm.hands } : { n: tm.n, ...(s.vers ? { v: tm.v } : {}) };
    else if (s.k === "end" || s.k === "step") C.a[s.k] = Math.min(s.t, tm.el);
    else keepVals();
    step(1);
  };
  const fin = (msg) => { fChk = null; render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(msg); };
  const use = $("#fc-use", m); if (use) use.onclick = () => { cSave(); const t = use.dataset.t, n = +use.dataset.n, was = fit().prog; fit().prog = { track: t, n, done: [], hist: [], start: today(), from: "check" }; save(); const rt = cRoutine(t);
    fChk = null; render(); $(".fx-plan")?.scrollIntoView({ block: "start" }); toast(`${PROG[t].name} plan started${n ? " at week 2" : ""}.${rt ? " Sessions, a weekly check-in, and the next check are on your list." : ""}`, () => { fit().prog = was; save(); render(); }); };
  const kp = $("#fc-keep", m); if (kp) kp.onclick = () => { cSave(); const rt = cRoutine(prog().track); fin(`Check saved.${rt ? " Sessions and check-ins are on your list." : ""}`); };
  const pk = $("#fc-pick", m); if (pk) pk.onclick = () => { cSave(); delete fit().prog; save(); fin("Check saved. Pick any plan."); };
}

// ---- Weekly check-in (v191): three taps, then the plan holds, steps up, or steps back. A bad week never costs progress.
const wks = () => (fit().wk ||= []);
const dAgo = (d) => Math.round((new Date(today() + "T12:00") - new Date(d + "T12:00")) / 864e5);
let wkA = {};
const WKQ = [["feel", "How did this week's sessions feel?", [["easy", "Too easy"], ["ok", "About right"], ["hard", "Too much"], ["none", "Didn't get to any"]]], ["pain", "Anything new hurting or limiting you?", [[0, "No"], [1, "A little"], [2, "Yes, new pain or a flare"]]], ["en", "Energy this week?", [[3, "Good"], [2, "Up and down"], [1, "Low"]]]];
function dueState() {
  const c = checks()[checks().length - 1], f = fit();
  if (f.later && f.later > today()) return null;
  if (!c) return "first";
  if (dAgo(c.d) >= 7 * every()) return "full";
  const w = wks()[wks().length - 1], lastD = [c.d, w && w.d, prog() && prog().start].filter(Boolean).sort().pop();
  return dAgo(lastD) >= 7 ? "week" : null;
}
function wkDecide(a) {
  const P = prog(), live = P && P.n < P_N, wk = () => pWeek(P.n) + 1;
  if (a.pain === 2 || a.en === 1) { if (live) { P.n = Math.max(0, (pWeek(P.n) - 1) * 3); P.done = []; } return { act: "back", msg: live ? `Stepping back to week ${wk()}. No penalty; it picks up from there.` : "Gentle week. Rest counts.", gentle: a.pain === 2 && P && !["seat", "pt", "yoga"].includes(P.track) }; }
  if (a.feel === "hard") { if (live) { P.n = pWeek(P.n) * 3; P.done = []; } return { act: "repeat", msg: live ? `Repeating week ${wk()}. Steady beats fast.` : "Noted. Easier picks this week." }; }
  if (a.feel === "easy" && a.pain === 0 && a.en === 3) { if (live && pWeek(P.n) < 3) { P.n = (pWeek(P.n) + 1) * 3; P.done = []; return { act: "up", msg: `Moving up to week ${wk()}.` }; } return { act: "more", msg: "Ready for more. The fitness check can place you in a harder plan." }; }
  if (a.feel === "none") return { act: "hold", msg: "No sessions this week is fine. The plan waits right where you left it." };
  return { act: "hold", msg: live ? `Holding steady at week ${wk()}.` : "Saved." };
}
function dueCard() {
  const st = dueState(); if (!st) return "";
  const later = `<button class="btn ghost sm" data-wklater>Later</button>`;
  if (st === "first") return `<section class="fx-sec fx-due"><p class="eyebrow">Fitness check</p><h2>Find your starting point</h2><p class="muted sm">5 to 10 minutes: legs, upper body, core, balance, flexibility, stamina, plus optional measurements and pulse. It adapts whether you're starting from a chair or already training, picks a plan, and rechecks every ${every()} week${every() === 1 ? "" : "s"}.</p><div class="cta-row"><button class="btn primary" data-fxcheck>Take the fitness check</button>${later}</div></section>`;
  if (st === "full") return `<section class="fx-sec fx-due"><p class="eyebrow">Fitness check</p><h2>Your check is due</h2><p class="muted sm">Same tests as last time, and it shows what changed. On a rough day, the weekly questions are enough.</p><div class="cta-row"><button class="btn primary" data-fxcheck>Take the check</button><button class="btn ghost sm" data-wkonly>Just the weekly questions</button>${later}</div></section>`;
  return wkForm();
}
function wkForm() {
  const P = prog(), live = P && P.n < P_N;
  return `<section class="fx-sec fx-due fx-wk"><p class="eyebrow">Weekly check-in · 1 minute</p><h2>How was this week?</h2><p class="muted sm">${live ? `${esc(PROG[P.track].name)}, week ${pWeek(P.n) + 1}. ` : ""}Three taps. The plan holds, steps up, or steps back.</p>
    ${WKQ.map(([k, q, o]) => `<div class="fld"><span>${q}</span><div class="chips" role="radiogroup" aria-label="${esc(q)}">${o.map(([v, l]) => `<button role="radio" aria-checked="${wkA[k] === v}" data-wkq="${k}" data-v="${v}">${l}</button>`).join("")}</div></div>`).join("")}
    <details class="fx-wkx"><summary class="sm">Add weight or resting pulse (optional)</summary><div class="fc-body"><label class="fc-bf"><span>Weight</span><span><input type="number" inputmode="decimal" step="0.1" id="wk-wt"> lb</span></label><label class="fc-bf"><span>Resting pulse</span><span><input type="number" inputmode="numeric" id="wk-hr" placeholder="bpm"></span></label></div></details>
    <div class="cta-row"><button class="btn primary" id="wk-save" ${WKQ.every(([k]) => wkA[k] != null) ? "" : "disabled"}>Save</button><button class="btn ghost sm" data-wkskip>Skip this week</button></div></section>`;
}
let wkOnly = false;
function bWeek(m) {
  $$("[data-wklater]", m).forEach((b) => b.onclick = () => { fit().later = isoOff(2); save(); paint(); });
  $$("[data-wkonly]", m).forEach((b) => b.onclick = () => { wkOnly = true; paint(); });
  $$("[data-wkq]", m).forEach((b) => b.onclick = () => { const k = b.dataset.wkq, v = b.dataset.v; wkA[k] = /^\d$/.test(v) ? +v : v; $$(`[data-wkq="${k}"]`, m).forEach((x) => x.setAttribute("aria-checked", x === b)); const sv = $("#wk-save", m); if (sv) sv.disabled = !WKQ.every(([q]) => wkA[q] != null); });
  $$("[data-wkskip]", m).forEach((b) => b.onclick = () => { wks().push({ d: today(), skip: true }); H.linkDone("week"); wkOnly = false; save(); paint(); toast("Skipped. See you next week."); });
  const sv = $("#wk-save", m); if (sv) sv.onclick = () => {
    const was = JSON.stringify(fit()), a = { ...wkA }, wt = Math.round(+$("#wk-wt", m).value * 10) / 10, hr = bpm($("#wk-hr", m).value);
    const r = wkDecide(a), rec = { d: today(), ...a, act: r.act }; if (wt > 0 && wt < 1000) rec.wt = wt; if (hr) rec.hr = hr;
    wks().push(rec); wkA = {}; wkOnly = false; save(); H.linkDone("week"); wkLinked(); paint();
    toast(r.msg + (r.gentle ? " Seated gentle or Lying down plans are easier on a flare." : ""), () => { const s = H.S(); s.fit = JSON.parse(was); save(); render(); });
  };
}

// ---- Body and pulse progress (v191): from checks and weekly check-ins. Phone only.
function series() {
  const out = { wt: [], waist: [], hips: [], chest: [], arm: [], thigh: [], rest: [], rec: [] };
  checks().forEach((c) => { const b = c.body || {}, h = c.hr || {}; BODYF.forEach(([k]) => { if (b[k]) out[k].push([c.d, b[k]]); }); if (h.rest) out.rest.push([c.d, h.rest]); if (h.post && h.rec) out.rec.push([c.d, h.post - h.rec]); });
  wks().forEach((w) => { if (w.wt) out.wt.push([w.d, w.wt]); if (w.hr) out.rest.push([w.d, w.hr]); });
  Object.values(out).forEach((s) => s.sort((x, y) => x[0].localeCompare(y[0])));
  return out;
}
function spark(P, lbl) {
  if (P.length < 2) return "";
  const W = 300, Hh = 70, pad = 6, vs = P.map((p) => p[1]), mn = Math.min(...vs), mx = Math.max(...vs), rg = mx - mn || 1;
  const x = (i) => pad + (i / (P.length - 1)) * (W - 2 * pad), y = (v) => pad + (1 - (v - mn) / rg) * (Hh - 2 * pad);
  return `<svg class="fx-spark" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(lbl)}: ${P.length} readings, ${vs[0]} to ${vs[vs.length - 1]}"><path d="${P.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(" ")}"/>${P.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="3"/>`).join("")}</svg>`;
}
function bodyBox() {
  const S_ = series(), rows = [...BODYF.map(([k, l, u]) => [k, l, u]), ["rest", "Resting pulse", "bpm"], ["rec", "Pulse recovery, 1 min", "beats"]].filter(([k]) => S_[k].length);
  if (!rows.length) return "";
  const ht = fit().ht;
  return `<details class="fx-sec fx-bodyx fold"><summary><b>Body and pulse</b> <span class="muted sm">${rows.length} measure${rows.length === 1 ? "" : "s"} tracked</span></summary>
    <p class="muted sm">From your fitness checks and weekly check-ins. Stays on this phone. Change over months matters more than any one reading.${ht ? ` Height ${Math.floor(ht / 12)}′${ht % 12}″.` : ""}</p>
    <ul class="fx-bl">${rows.map(([k, l, u]) => { const P = S_[k], f = P[0][1], z = P[P.length - 1][1], d = Math.round((z - f) * 10) / 10; return `<li><div class="fx-blh"><b>${l}</b><span>${z} ${u}${P.length > 1 ? ` <em class="muted">${d > 0 ? "+" : ""}${d} since ${esc(dayLbl(P[0][0]))}</em>` : ""}</span></div>${spark(P, l)}</li>`; }).join("")}</ul>
    <div class="fld"><span>Full fitness check every</span><div class="chips" role="radiogroup" aria-label="Full check every">${[1, 2, 4].map((n) => `<button role="radio" aria-checked="${every() === n}" data-fxevery="${n}">${n} week${n === 1 ? "" : "s"}</button>`).join("")}</div></div>
  </details>`;
}
function checkLine() { // small line on the Exercise home
  const c = checks()[checks().length - 1];
  if (!c && prog()) return `<p class="muted sm fx-chkl">Want a baseline to beat? <button class="linkish" data-fxcheck>Take the fitness check</button></p>`;
  if (!c) return `<p class="muted sm fx-chkl">Not sure where to start? <button class="linkish" data-fxcheck>Take the fitness check</button>. It picks a plan and starting week.</p>`;
  const days = Math.round((new Date(today() + "T12:00") - new Date(c.d + "T12:00")) / 864e5);
  return `<p class="muted sm fx-chkl">Last fitness check: ${esc(dayLbl(c.d))}${days > 6 ? ` (${days} days ago)` : ""}. ${Object.keys(CLBL).filter((k) => c.lv[k] != null).map((k) => `${CLBL[k]} ${LVW[c.lv[k]].toLowerCase()}`).join(", ")}. <button class="linkish" data-fxcheck>${days >= 7 * every() - 3 ? "Time to recheck" : "Recheck"}</button></p>`;
}
let scrollTo_ = null;
function open(o = {}) { cStop(); wkOnly = !!o.week; if (o.week) delete fit().later; fChk = o.check ? { i: -1, a: {} } : null; fEx = o.ex && exBy(o.ex) ? o.ex : null; fSess = null; R = null; if (o.cat != null) fCat = o.cat; if (o.cat || (o.plan && !prog()) || o.check) fAll = true; scrollTo_ = o.week ? ".fx-due" : o.plan ? ".fx-plan" : o.cat ? ".fx-sec" : null; }
// Called when a linked list task is marked done from the list. Plan tasks advance the plan.
function taskDone(key) { if (key === "plan") pFinish(true); if (key === "week") { wks().push({ d: today(), skip: true }); save(); } }
const QUICK = { car: ["shand", "sankle", "sroll"], waiting: ["shand", "sankle", "stoe", "sroll"], work: ["sroll", "sblade", "neck", "sankle"], school: ["sroll", "sblade", "neck", "sankle"], bed: ["heelslide", "sankle", "shand"] };
// v157: one pick at the top of Exercise, from today's check-in. Same rules as the plan screen's suggestion.
function todayMove() {
  const sr = H.S().lastSitrep, fresh = sr && sr.at && new Date(sr.at).toLocaleDateString("en-CA") === today();
  const wrap = (inner) => inner.replace('<section class="also fx-sug">', `<section class="fx-sec fx-tm"><p class="eyebrow">Today's move · from your check-in</p>`);
  if (!fresh) return `<section class="fx-sec fx-tm"><p class="eyebrow">Today's move</p><h2>Check in first?</h2><p class="muted sm">Four taps and this picks something that fits today's energy and body. Or just browse below.</p><div class="cta-row"><button class="btn primary" data-fxci>Check in</button></div></section>`;
  const s = suggest(sr); if (s) return wrap(s);
  if (sr.loc === "trapped" || sr.fire === "emergency" || sr.loc === "out") return "";
  const f = fit(), pick = f.fav.filter((id) => exBy(id)).slice(0, 3);
  const ids = pick.length ? pick : sr.fuel >= 3 && sr.body === 1 ? ["sit2stand", "wallpush", "calf"] : ["smarch", "sit2stand", "sroll"];
  return wrap(`<section class="also fx-sug"><h2>${pick.length ? "Your favorites" : "Pick one"}</h2><p>${sr.fuel >= 3 ? "Good energy today. Any of these, then stop while it still feels good:" : "A move or two is plenty:"}</p><div class="chips fx-qk">${ids.map((id) => `<button data-fitex="${id}">${esc(exBy(id).name)}</button>`).join("")}</div></section>`);
}
function suggest(sr) {
  if (!sr || sr.loc === "trapped" || sr.fire === "emergency" || sr.loc === "out") return "";
  const L = fit().log, moved = L.some((l) => l.d === today()), P = prog(), note = (sr.note || "").toLowerCase();
  const asked = /exercis|work ?out|stretch|yoga|kettle|stiff|balance|strength|move more|get moving/.test(note);
  const chips = (ids) => `<div class="chips fx-qk">${ids.map((id) => { const e = exBy(id); return e ? `<button data-fitex="${id}">${esc(e.name)}</button>` : ""; }).join("")}</div>`;
  const box = (h, p, extra = "") => `<section class="also fx-sug"><h2>${h}</h2><p>${p}</p>${extra}</section>`;
  if (sr.loc === "car") return box("Stuck in the car?", "Parked or a passenger only. A few small moves while you sit:", chips(QUICK.car));
  if (QUICK[sr.loc] && sr.loc !== "bed") return box(sr.loc === "waiting" ? "While you wait" : "Desk break", "Small seated moves nobody will notice much:", chips(QUICK[sr.loc]));
  if (sr.body === 3) return box("Bad body day", "Rest counts as the plan today. If you want one gentle thing:", chips(sr.loc === "bed" ? ["sankle", "shand"] : ["sankle", "neck", "shand"]));
  if (moved && !asked) { const n = L.filter((l) => l.d === today()).length; return box("Moved today", `${n} set${n === 1 ? "" : "s"} logged. That counts.`, `<div class="cta-row"><button class="btn ghost" data-fit>Open Exercise</button></div>`); }
  if (sr.loc === "bed") return box("Moves from bed", "Lying down is fine. Pick one:", chips(sr.body < 2 && sr.fuel > 1 ? [...QUICK.bed, "bridge"] : QUICK.bed));
  const short = (+sr.time || 0) < 15, low = sr.fuel === 1;
  if (P && P.n < P_N && !short) {
    const T = PROG[P.track], gentle = T === PROG.seat || T === PROG.yoga;
    return box(asked ? "You mentioned moving" : "Starter plan", `${esc(T.name)}, week ${pWeek(P.n) + 1}, session ${pDay(P.n) + 1} of 3. About 15 minutes.${low && !gentle ? " Low energy: do one or two moves and call it a session." : ""}`, `<div class="cta-row"><button class="btn primary" data-fitplan>Open today's session</button></div>`);
  }
  if (P && P.n < P_N && short) return box("Short on time", "One move from your plan still counts:", chips(pMoves(P.track, P.n).slice(0, 3).map((x) => x.id)));
  if (low) return box("Low energy", "A seated move or two is plenty:", chips(["smarch", "sroll", "scatcow"]));
  if (asked || !L.length) return box("Want to move a little?", checks().length ? "Nine 4-week starter plans, from seated and gentle to bodyweight, kettlebell, and walk-run. A missed day just waits for you." : "A short fitness check picks a plan and starting week for you. A missed day just waits.", `<div class="cta-row">${checks().length ? "" : `<button class="btn primary" data-fitcheck>Take the fitness check</button>`}<button class="btn ghost" data-fitplan>See the starter plans</button></div>`);
  return "";
}
function prompt() {
  const P = prog(), L = fit().log, n7 = new Set(L.filter((l) => l.d >= isoOff(-6)).map((l) => l.d)).size;
  const c = checks()[checks().length - 1], cl = c ? `\nLast fitness check (${c.d}): ${Object.keys(CLBL).filter((k) => c.a[k] != null).map((k) => `${CLBL[k].toLowerCase()} ${rawLbl(k, c.a).toLowerCase()}`).join(", ")}${c.feel === 1 ? "; wiped out afterward" : ""}.` : "";
  if (!P && !L.length) return cl;
  return `\nExercise: ${P ? (P.n >= P_N ? `finished a 4-week ${PROG[P.track].name.toLowerCase().replace("pt-", "PT-")} starter plan` : `on week ${pWeek(P.n) + 1} of a 4-week ${PROG[P.track].name.toLowerCase().replace("pt-", "PT-")} starter plan`) + "; " : ""}active ${n7} of the last 7 days.` + cl;
}
function fitCard() { // small Today card once there's history
  const L = fit().log; if (!L.length) return "";
  const n = L.filter((l) => l.d === today()).length;
  return `<section class="also fx-card"><h2>Exercise</h2><p>${n ? `${n} set${n === 1 ? "" : "s"} done today. Nice.` : `Active ${weekDays()} of the last 7 days.`}</p><div class="cta-row"><button class="btn ghost" data-fit>Open Exercise</button></div></section>`;
}
function back() { const x = document.querySelector(fChk ? "#fc-x" : fEx ? "#fx-list" : "#none"); if (x) { x.click(); return true; } return false; }
return { vFit, bFit, fitCard, leave, back, open, suggest, prompt, taskDone, EX, FCAT };
};
