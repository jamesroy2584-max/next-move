// Next Move offline worker. Bump VER when files change.
const VER = "nm-v192";
const CORE = ["./", "index.html", "app.css", "fonts.css", "store.js", "ideas.js", "guides.js", "guides2.js", "guides3.js", "guides4.js", "guides5.js", "guides6.js", "guides7.js", "guides8.js", "guides9.js", "guides10.js", "guides11.js", "guides12.js", "guides13.js", "guides14.js", "guides15.js", "guides16.js", "guides17.js", "guides18.js", "guides19.js", "guides20.js", "guides21.js", "guides22.js", "guides23.js", "guides24.js", "guides25.js", "wealth.js", "dates.js", "budget.js", "fig.js", "goblins.js", "visitors.js", "crawl-ev.js", "wing.js", "wings2.js", "wings3.js", "crawl-pk.js", "crawl-wx.js", "crawl.js", "img/cr-sprites.webp", "img/cr-sprites2.webp", "sfx.js", "music.js", "chip.js", "musicbox.js", "spinners.js", "toys2.js", "pain.js", "painfind.js", "sickfind.js", "nervefind.js", "meds.js", "period.js", "night.js", "trackers.js", "fit.js", "health.js", "care.js", "coach.js", "kit.js", "routines.js", "share.js", "light/index.html", "light/manifest.webmanifest", "light/icon-192.png", "light/apple-touch-icon.png", "app.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "fonts/cabinet-grotesk-500.woff2", "fonts/cabinet-grotesk-700.woff2", "fonts/cabinet-grotesk-800.woff2"];
const IMGS = ["img/g-carestart.webp","img/g-careteeth.webp","img/g-carebathe.webp","img/g-caredress.webp","img/g-careeat.webp","img/g-carewater.webp","img/g-caremeds.webp","img/g-carestuck.webp","img/g-carepace.webp","img/g-caresense.webp","img/g-careroutine.webp","img/g-carehelp.webp","img/g-caredip.webp","img/g-monstart.webp","img/g-moncushion.webp","img/g-montreat.webp","img/g-monlumpy.webp","img/g-mondebt.webp","img/g-moncut.webp","img/g-monhelp.webp","img/g-montrap.webp","img/g-moninvest.webp","img/g-monretire.webp","img/g-montax.webp","img/g-monlow.webp","img/g-moncouple.webp","img/g-halplan.webp","img/g-halcos.webp","img/g-halcraft.webp","img/g-halcane.webp","img/g-halcool.webp","img/g-halfx.webp","img/g-halblood.webp","img/g-hallight.webp","img/g-halhaunt.webp", "img/g-msstart.webp","img/g-resstart.webp","img/g-resspot.webp","img/g-reswork.webp","img/g-resrules.webp","img/g-resgov.webp","img/g-resbuy.webp","img/g-resstreet.webp","img/g-rescouch.webp","img/g-reslandlord.webp","img/g-resnoise.webp","img/g-msrelapse.webp","img/g-msheat.webp","img/g-msfatigue.webp","img/g-mspain.webp","img/g-mspainflare.webp","img/g-msspasm.webp","img/g-msbladder.webp","img/g-mscog.webp","img/g-msmood.webp","img/g-msvision.webp","img/g-msmove.webp","img/g-msdmt.webp","img/g-msappt.webp","img/g-msmoney.webp","img/g-msfood.webp","img/g-mssleep.webp","img/g-mscare.webp","img/g-safeloop.webp", "img/g-safegut.webp", "img/g-safeaware.webp", "img/g-safeapproach.webp", "img/g-safetalk.webp", "img/g-safeflinch.webp", "img/g-safefight.webp", "img/g-safecane.webp", "img/g-safekids.webp", "img/g-safeteens.webp", "img/g-safewomen.webp", "img/g-safelgbt.webp", "img/g-safehate.webp", "img/g-safebystand.webp", "img/g-safedv.webp", "img/g-safeolder.webp", "img/g-safeafter.webp", "img/g-safedrills.webp", "img/g-safehome.webp", "img/g-safecar.webp", "img/g-safework.webp", "img/g-safebully.webp", "img/g-safecyber.webp", "img/g-petchoke.webp", "img/g-petcpr.webp", "img/g-petpoison.webp", "img/g-petheat.webp", "img/g-petbloat.webp", "img/g-petpee.webp", "img/g-petsnake.webp", "img/g-petseize.webp", "img/g-petbleed.webp", "img/g-peter.webp", "img/g-petkit.webp", "img/g-petcheck.webp", "img/g-petpill.webp", "img/g-bumpid.webp", "img/g-bumpreal.webp", "img/g-bumphouse.webp", "img/g-bumpghost.webp", "img/g-bumppolt.webp", "img/g-bumpvamp.webp", "img/g-bumpwolf.webp", "img/g-bumpghoul.webp", "img/g-bumpzombie.webp", "img/g-bumpfae.webp", "img/g-bumpbanshee.webp", "img/g-bumpdemon.webp", "img/g-bumphag.webp", "img/g-bumpeye.webp", "img/g-bumpwater.webp", "img/g-bumpjiang.webp", "img/g-bumplights.webp","img/g-haldecor.webp","img/g-haltot.webp","img/g-halparty.webp","img/g-halfood.webp","img/g-halpump.webp","img/g-halgo.webp","img/g-awk.webp","img/g-smalltalk.webp","img/g-names.webp","img/g-exit.webp","img/g-cringe.webp","img/g-stim.webp","img/g-hardfam.webp","img/g-hardboss.webp","img/g-hardperson.webp","img/g-hol1.webp","img/g-holtable.webp","img/g-holgift.webp","img/g-holoverload.webp","img/g-holhost.webp","img/g-holafter.webp","img/g-holchange.webp","img/g-hydrate.webp","img/g-water2.webp","img/dryer.webp","img/g-anxious.webp","img/g-socguide.webp","img/g-apology.webp","img/g-attacker.webp","img/g-bear.webp","img/g-bees.webp","img/g-bleeding.webp","img/g-bored.webp","img/g-boundary.webp","img/g-budget.webp","img/g-call.webp","img/g-calm.webp","img/g-cantstart.webp","img/g-carbreak.webp","img/g-choking.webp","img/g-complaint.webp","img/g-cpr.webp","img/g-credit.webp","img/g-criticism.webp","img/g-deadline.webp","img/g-dog.webp","img/g-fallen.webp","img/g-fatigue.webp","img/g-feeling.webp","img/g-flat.webp","img/g-flood.webp","img/g-followed.webp","img/g-gas.webp","img/g-gokit.webp","img/g-grabbed.webp","img/g-hardtalk.webp","img/g-heat.webp","img/g-hungry.webp","img/g-hypothermia.webp","img/g-inbox.webp","img/g-intruder.webp","img/g-jump.webp","img/g-kitchenfire.webp","img/g-leak.webp","img/g-lease.webp","img/g-lion.webp","img/g-listen.webp","img/g-lonely.webp","img/g-lost.webp","img/g-lostwallet.webp","img/g-maint.webp","img/g-medbill.webp","img/g-meds.webp","img/g-mess.webp","img/g-money.webp","img/g-nuclear.webp","img/g-overwhelmed.webp","img/g-pain.webp","img/g-power.webp","img/g-scam.webp","img/g-sleep.webp","img/g-snake.webp","img/g-stroke.webp","img/g-study.webp","img/g-support.webp","img/g-toilet.webp","img/g-tornado.webp","img/g-trapped.webp","img/g-waiting.webp","img/g-water.webp","img/g-weekly.webp","img/g-wildfire.webp","img/hvac.webp","img/pills.webp","img/g-paint1.webp","img/g-paint2.webp","img/g-paint3.webp","img/g-paint4.webp","img/g-paint5.webp","img/g-paint6.webp","img/g-paint7.webp","img/g-tools.webp","img/g-homecare.webp","img/g-diy.webp","img/g-cook1.webp","img/g-cook2.webp","img/g-cook3.webp","img/g-cook4.webp","img/g-runtoilet.webp","img/g-sinkclog.webp","img/g-faucet.webp","img/g-breaker.webp","img/g-drywall.webp","img/g-roompaint.webp","img/g-carcheck.webp","img/g-mow.webp","img/g-button.webp","img/g-wood1.webp","img/g-trail1.webp","img/g-trailpack.webp","img/g-trailheat.webp","img/g-trailpace.webp","img/g-trailsnake.webp","img/g-trailbugs.webp","img/g-trailplants.webp","img/g-trailflood.webp","img/g-trailstorm.webp","img/g-trailwild.webp","img/g-trailmap.webp","img/g-lnt.webp","img/g-camp1.webp","img/g-bird1.webp","img/g-bird2.webp","img/g-bird3.webp","img/g-bird4.webp","img/g-bird5.webp","img/g-stars.webp","img/g-fish1.webp","img/ic-em.webp","img/ic-gab.webp","img/ic-gl.webp","img/ic-gm.webp","img/ic-gr.webp","img/ic-hop.webp","img/ic-hu.webp","img/ic-oo.webp","img/ic-sc.webp","img/ic-sm.webp","img/ic-tf.webp","img/sc-beast-awake.webp","img/sc-beast.webp","img/sc-bounty.webp","img/sc-camp.webp","img/sc-chest.webp","img/sc-doors.webp","img/sc-elite.webp","img/sc-forge.webp","img/sc-hole.webp","img/sc-ladder.webp","img/sc-mb2.webp","img/sc-mb3.webp","img/sc-vault.webp","img/sc-rubble.webp","img/sc-ledge.webp","img/sc-grotto.webp","img/sc-haunt.webp","img/sc-w-cellar.webp","img/sc-w-green.webp","img/sc-w-attic.webp","img/sc-w-xmas.webp","img/sc-w-ny.webp", "img/sc-w-val.webp", "img/sc-w-stp.webp", "img/sc-w-eas.webp", "img/sc-w-j4.webp", "img/sc-w-pir.webp", "img/sc-w-wlf.webp", "img/sc-w-tks.webp","img/sc-bridge.webp","img/sc-trapdoor.webp","img/sc-statue-owl.webp","img/sc-bard.webp","img/sc-mb4.webp","img/sc-mb5.webp","img/sc-merchant.webp","img/sc-mimic.webp","img/sc-miniboss.webp","img/sc-mystery.webp","img/sc-portal.webp","img/sc-shrine.webp","img/sc-treasure.webp","img/st-bard.webp","img/st-box.webp","img/st-fish1.webp","img/st-fish2.webp","img/st-fortune.webp","img/st-guard.webp","img/st-hw1.webp","img/st-hw2.webp","img/st-hw3.webp","img/st-kid.webp","img/st-map.webp","img/st-pir1.webp","img/st-pir2.webp","img/st-puddle.webp","img/st-riddle.webp","img/st-sock.webp","img/st-union.webp","img/st-wiz1.webp","img/st-wiz2.webp","img/st-wolf1.webp","img/st-wolf2.webp"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VER).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
// Pictures live in their own cache that survives updates. Changed pictures get new filenames, so old copies are never stale.
const IMG_C = "nm-img";
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const ic = await caches.open(IMG_C);
    for (const k of await caches.keys()) {
      if (k === VER || k === "nm-share" || k === IMG_C) continue;
      try { const old = await caches.open(k); for (const r of await old.keys()) if (new URL(r.url).pathname.includes("/img/") && !(await ic.match(r))) { const hit = await old.match(r); if (hit) await ic.put(r, hit); } } catch (err) {}
      await caches.delete(k);
    }
    const keep = new Set(IMGS.map((u) => new URL(u, self.registration.scope).pathname));
    for (const r of await ic.keys()) if (!keep.has(new URL(r.url).pathname)) await ic.delete(r);
    await self.clients.claim();
    saveImages();
  })());
});
let saving = null;
async function tell(n) { (await self.clients.matchAll()).forEach((cl) => cl.postMessage({ t: "offline", n, of: IMGS.length })); }
function saveImages() { return saving || (saving = (async () => {
  const c = await caches.open(IMG_C);
  let n = 0, i = 0;
  for (const u of IMGS) {
    if (await c.match(u)) n++;
    else { try { await c.add(new Request(u, { cache: "reload" })); n++; } catch (e) {} }
    if (++i % 8 === 0) tell(n);
  }
  await tell(n);
})().finally(() => { saving = null; })); }
self.addEventListener("message", (e) => { if (e.data === "save") e.waitUntil(saveImages()); });
// Code and pages: network first (fresh, skips the HTTP cache), cached copy if offline or slow.
// Pictures and fonts: cache first.
function netFirst(r, key) {
  return new Promise((res) => {
    let done = false;
    const fall = () => caches.match(key || r, { ignoreSearch: true }).then((hit) => { if (!done && hit) { done = true; res(hit); } });
    const t = setTimeout(fall, 3500);
    fetch(r, { cache: "no-cache" }).then((net) => {
      clearTimeout(t);
      if (net.ok) { const cp = net.clone(); caches.open(VER).then((c) => c.put(key || r, cp)); }
      if (!done) { done = true; res(net); }
    }).catch(() => { clearTimeout(t); caches.match(key || r, { ignoreSearch: true }).then((hit) => { if (!done) { done = true; res(hit || Response.error()); } }); });
  });
}
// Share target: another app shared text or a calendar file. Park it, then open the app.
async function shareIn(r) {
  try {
    const f = await r.formData(), files = [];
    for (const x of f.getAll("file")) if (x && x.text) files.push(await x.text());
    const data = { title: f.get("title") || "", text: f.get("text") || "", url: f.get("url") || "", files, at: Date.now() };
    const c = await caches.open("nm-share");
    await c.put("shared.json", new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } }));
  } catch (e) {}
  return Response.redirect(new URL("./?shared=1", self.registration.scope).href, 303);
}
self.addEventListener("fetch", (e) => {
  const r = e.request; const u = new URL(r.url);
  if (r.method === "POST" && u.pathname.endsWith("/share-in")) { e.respondWith(shareIn(r)); return; }
  if (r.method !== "GET" || u.origin !== location.origin) return;
  // Night Light: saved copy first so it opens instantly; refresh it in the background.
  if (r.mode === "navigate" && u.pathname.includes("/light/")) {
    const net = fetch(r, { cache: "no-cache" }).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(VER).then((c) => c.put("light/index.html", cp)); } return res; }).catch(() => null);
    e.waitUntil(net);
    e.respondWith(caches.match("light/index.html", { ignoreSearch: true }).then((hit) => hit || net.then((res) => res || Response.error())));
    return;
  }
  if (r.mode === "navigate") { e.respondWith(netFirst(r.url, u.pathname.includes("/light/") ? "light/index.html" : "index.html")); return; }
  if (u.pathname.includes("/img/") || u.pathname.includes("/snd/") || u.pathname.includes("/fonts/") || u.pathname.includes("/icons/")) {
    e.respondWith(caches.match(r, { ignoreSearch: true }).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(u.pathname.includes("/img/") ? IMG_C : VER).then((c) => c.put(r, cp)); } return res; })));
    return;
  }
  e.respondWith(netFirst(r));
});
