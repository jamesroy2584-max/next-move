/* v138: Shared list. One list two people can both see and check off, live.
   Only this list leaves the phone. Tasks, check-ins, and health logs never do.
   Storage: Supabase. Tables are locked; the app can only call functions that need the
   household's secret code. Live updates: a Realtime broadcast "ping", then a fresh read. */
(function () {
  const URL0 = "https://yphnrpkqacqpirvlzyrr.supabase.co";
  const KEY = "sb_publishable_NW1OcOOnLs-zcP5hhFL0XA_5JbN2D3e";
  let H = null; // host hooks from app.js: { S, save, render, toast, esc, view, confirm }
  let items = null, err = "", busy = false, ws = null, wsT = 0, hb = 0, poll = 0, joinKey = null, joinInfo = null, addVal = "";

  const st = () => H.S().sh || null; // { key, id, name, me }
  async function rpc(fn, body) {
    const r = await fetch(`${URL0}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    if (!r.ok) throw new Error((await r.text()).slice(0, 200));
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  const cacheSave = () => { try { const s = st(); if (s) { s.cache = (items || []).slice(0, 200); s.cachedAt = Date.now(); H.save(); } } catch (e) {} };

  async function refresh(quiet) {
    const s = st(); if (!s) return;
    try { items = await rpc("nm_items", { p_key: s.key }); err = ""; cacheSave(); }
    catch (e) { err = navigator.onLine === false ? "offline" : "error"; if (!items) items = s.cache || []; }
    if (!quiet || H.view() === "shared" || H.view() === "list") H.render();
  }

  /* Realtime: Phoenix socket, broadcast only. Channel = household id (not the secret). */
  function wsOpen() {
    const s = st(); if (!s || ws || !("WebSocket" in window)) return;
    try { ws = new WebSocket(`${URL0.replace("https", "wss")}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`); } catch (e) { ws = null; return; }
    const topic = "realtime:nm-" + s.id;
    ws.onopen = () => {
      ws.send(JSON.stringify({ topic, event: "phx_join", payload: { config: { broadcast: { self: false }, presence: { key: "" }, private: false } }, ref: "1" }));
      clearInterval(hb); hb = setInterval(() => { try { ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" })); } catch (e) {} }, 25000);
    };
    ws.onmessage = (e) => { try { const m = JSON.parse(e.data); if (m.event === "broadcast" && m.payload?.event === "chg") refresh(true); } catch (x) {} };
    ws.onclose = () => { ws = null; clearInterval(hb); clearTimeout(wsT); if (st() && document.visibilityState === "visible") wsT = setTimeout(wsOpen, 5000); };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }
  function wsClose() { clearTimeout(wsT); clearInterval(hb); if (ws) { const w = ws; ws = null; w.onclose = null; try { w.close(); } catch (e) {} } }
  function ping() { const s = st(); if (ws && ws.readyState === 1 && s) try { ws.send(JSON.stringify({ topic: "realtime:nm-" + s.id, event: "broadcast", payload: { type: "broadcast", event: "chg", payload: {} }, ref: String(Date.now()) })); } catch (e) {} }

  function start() {
    if (!st()) return;
    if (items == null) items = st().cache || null;
    refresh(true); wsOpen();
    clearInterval(poll); poll = setInterval(() => { if (document.visibilityState === "visible" && (H.view() === "shared" || H.view() === "list")) refresh(true); }, 30000);
  }
  document.addEventListener("visibilitychange", () => { if (!st()) return; if (document.visibilityState === "visible") { refresh(true); wsOpen(); } else wsClose(); });
  addEventListener("online", () => { if (st()) refresh(true); });

  const openN = () => (items || st()?.cache || []).filter((x) => !x.done_at).length;
  const ago = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " d ago"; };

  /* List tab card */
  function card() {
    const s = st(), esc = H.esc;
    if (!s) return `<section class="share-box sh-card"><div><h2>Shared list</h2><p class="muted sm">Groceries, chores, or errands with someone you live with. You both see it and check things off, live. Only this list is shared. Your tasks and health stay on this phone.</p></div><button class="btn ghost" data-sh-open>Set up</button></section>`;
    const n = openN();
    return `<section class="share-box sh-card"><div><h2>${esc(s.name)} list</h2><p class="muted sm">${n ? `${n} open` : "All done"} · shared</p></div><button class="btn primary" data-sh-open>Open</button></section>`;
  }

  function view() {
    const s = st(), esc = H.esc;
    if (joinKey) {
      return `<section class="list-h"><div><p class="eyebrow">Shared list</p><h1>${joinInfo ? `Join "${esc(joinInfo.name)}"?` : err ? "That invite didn't work" : "Checking the invite…"}</h1>
        <p class="muted">${joinInfo ? "You'll both see this one list and can check things off. Nothing else on your phone is shared." : err ? "The link may be old or mistyped. Ask for a fresh one." : ""}</p></div></section>
        ${joinInfo ? `<label class="fld"><span>Your name, so they know who added what</span><input id="sh-me" maxlength="40" autocomplete="given-name" value="${esc(s?.me || "")}" placeholder="First name"></label>
        ${s && s.key !== joinKey ? `<p class="muted sm">This replaces the shared list you're in now ("${esc(s.name)}").</p>` : ""}
        <div class="cta-row"><button class="btn primary" id="sh-join">Join</button><button class="btn ghost" id="sh-nojoin">Not now</button></div>` : `<div class="cta-row"><button class="btn ghost" id="sh-nojoin">Back</button></div>`}`;
    }
    if (!s) {
      return `<section class="list-h"><div><p class="eyebrow">Shared list</p><h1>Share one list</h1><p class="muted">For groceries, chores, or errands with someone you live with. Changes show on both phones within a few seconds.</p></div></section>
        <ul class="sh-how muted sm"><li>Only this list is shared. Your own tasks, check-ins, and health logs never leave your phone.</li><li>No account. Anyone with the invite link can see and edit the list, so only send it to people you trust.</li><li>Needs internet to sync. With no signal you'll see the last copy.</li></ul>
        <label class="fld"><span>Name the list</span><input id="sh-name" maxlength="40" value="Home" placeholder="Home"></label>
        <label class="fld"><span>Your name, so they know who added what</span><input id="sh-me" maxlength="40" autocomplete="given-name" placeholder="First name"></label>
        <div class="cta-row"><button class="btn primary" id="sh-make"${busy ? " disabled" : ""}>Make the list</button></div>
        <p class="muted sm">Got an invite link? Just open it on this phone.</p>`;
    }
    const L = items || s.cache || [], open = L.filter((x) => !x.done_at), done = L.filter((x) => x.done_at);
    const row = (x) => `<li class="sh-row${x.done_at ? " done" : ""}"><label class="sh-chk"><input type="checkbox" data-sh-done="${esc(x.id)}" ${x.done_at ? "checked" : ""}><span><b>${esc(x.title)}</b><span class="muted sm">${x.done_at ? `Done${x.done_by ? " by " + esc(x.done_by) : ""} ${ago(x.done_at)}` : `${x.added_by ? "Added by " + esc(x.added_by) + " · " : ""}${ago(x.created_at)}`}</span></span></label>
      <button class="btn ghost sm" data-sh-mine="${esc(x.id)}" aria-label="Copy ${esc(x.title)} to my own list">To my list</button><button class="sh-x" data-sh-del="${esc(x.id)}" aria-label="Delete ${esc(x.title)}">×</button></li>`;
    return `<section class="list-h"><div><p class="eyebrow">Shared list</p><h1>${esc(s.name)}</h1><p class="muted">${open.length} open${err === "offline" ? " · offline, showing the last copy" : err ? " · can't reach the list right now" : " · live"}</p></div></section>
      <form class="sh-add" id="sh-add"><label class="fld grow"><span class="sr">Add to the shared list</span><input id="sh-t" maxlength="200" placeholder="Add: milk, call plumber…" autocomplete="off" value="${esc(addVal)}"></label><button class="btn primary">Add</button></form>
      ${open.length ? `<ul class="sh-list">${open.map(row).join("")}</ul>` : `<p class="muted">${items == null ? "Loading…" : "Nothing open. Nice."}</p>`}
      ${done.length ? `<details class="grp"><summary>Done this week (${done.length})</summary><ul class="sh-list">${done.map(row).join("")}</ul></details>` : ""}
      <section class="also"><h2>Invite</h2><p class="muted sm">Send this link to the person you share with. Anyone with it can see and edit this list.</p>
        <div class="cta-row"><button class="btn primary" id="sh-inv">Send invite</button><button class="btn ghost" id="sh-copy">Copy link</button></div></section>
      <section class="also"><h2>You</h2><label class="fld"><span>Your name on this list</span><input id="sh-me" maxlength="40" value="${esc(s.me || "")}" placeholder="First name"></label>
        <div class="cta-row"><button class="btn ghost danger" id="sh-leave">Leave this list on this phone</button></div>
        <p class="muted fine">Leaving only disconnects this phone. The list stays for anyone else in it.</p></section>`;
  }

  const link = () => `${H.shareUrl()}#join=${encodeURIComponent(st().key)}`;
  function bind(m) {
    const $ = (q) => m.querySelector(q), $$ = (q) => [...m.querySelectorAll(q)], S = H.S();
    const me = $("#sh-me"); if (me && st()) me.onchange = () => { st().me = me.value.trim().slice(0, 40); H.save(); };
    const nj = $("#sh-nojoin"); if (nj) nj.onclick = () => { joinKey = null; joinInfo = null; err = ""; H.render(); };
    const j = $("#sh-join"); if (j) j.onclick = () => {
      wsClose(); S.sh = { key: joinKey, id: joinInfo.id, name: joinInfo.name, me: ($("#sh-me").value || "").trim().slice(0, 40) };
      joinKey = null; joinInfo = null; items = null; H.save(); start(); H.render(); H.toast("Joined. You'll both see changes live.");
    };
    const mk = $("#sh-make"); if (mk) mk.onclick = async () => {
      const nm = ($("#sh-name")?.value || "").trim() || "Home", who = (me?.value || "").trim().slice(0, 40);
      busy = true; H.render();
      try { const r = await rpc("nm_create", { p_name: nm }); S.sh = { key: r.key, id: r.id, name: r.name, me: who }; items = []; H.save(); start(); H.toast("List made. Send the invite next."); }
      catch (e) { H.toast(navigator.onLine === false ? "No signal. Try again when you're online." : "Couldn't make the list. Try again in a minute."); }
      busy = false; H.render();
    };
    const f = $("#sh-add"); if (f) {
      const t = $("#sh-t"); t.oninput = () => { addVal = t.value; };
      f.onsubmit = async (e) => {
        e.preventDefault(); const v = t.value.trim(); if (!v) return;
        try { const r = await rpc("nm_add", { p_key: st().key, p_title: v, p_by: st().me || null }); addVal = ""; items = [...(items || []), r]; cacheSave(); ping(); H.render(); const n = document.getElementById("sh-t"); if (n) n.focus(); }
        catch (x) { H.toast(navigator.onLine === false ? "No signal. Try again when you're online." : String(x.message).includes("list full") ? "This list is full (500). Clear some done items." : "Couldn't add it. Try again."); }
      };
    }
    $$("[data-sh-done]").forEach((b) => b.onchange = async () => {
      const it = (items || []).find((x) => x.id === b.dataset.shDone); if (!it) return;
      const on = b.checked; it.done_at = on ? new Date().toISOString() : null; it.done_by = on ? st().me || null : null; H.render();
      try { await rpc("nm_done", { p_key: st().key, p_id: it.id, p_done: on, p_by: st().me || null }); cacheSave(); ping(); } catch (x) { H.toast("Couldn't save that. Check your signal."); refresh(); }
    });
    $$("[data-sh-del]").forEach((b) => b.onclick = async () => {
      const it = (items || []).find((x) => x.id === b.dataset.shDel); if (!it) return;
      if (!(await H.confirm(`Delete "${it.title}" for everyone?`, "Delete"))) return;
      items = items.filter((x) => x !== it); H.render();
      try { await rpc("nm_del", { p_key: st().key, p_id: it.id }); cacheSave(); ping(); } catch (x) { H.toast("Couldn't delete it. Check your signal."); refresh(); }
    });
    $$("[data-sh-mine]").forEach((b) => b.onclick = () => { const it = (items || []).find((x) => x.id === b.dataset.shMine); if (it) { H.addTask(it.title); H.toast("Copied to your own list."); } });
    const inv = $("#sh-inv"); if (inv) inv.onclick = () => H.shareLink(`Join our ${st().name} list`, `Here's our shared ${st().name} list in Next Move. Open this to join:`, link());
    const cp = $("#sh-copy"); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(link()); H.toast("Link copied."); } catch (e) { window.prompt("Copy this link:", link()); } };
    const lv = $("#sh-leave"); if (lv) lv.onclick = async () => { if (!(await H.confirm("Leave this list on this phone? The list stays for everyone else. You'd need the invite link to come back.", "Leave"))) return; wsClose(); delete S.sh; items = null; H.save(); H.render(); };
  }

  /* #join=KEY from an invite link */
  function fromHash() {
    const k = (location.hash.match(/^#join=([\w-]{20,64})/) || [])[1]; if (!k) return false;
    joinKey = k; joinInfo = null; err = "";
    if (st() && st().key === k) { joinKey = null; return true; }
    rpc("nm_join", { p_key: k }).then((r) => { if (r && r.id) joinInfo = r; else err = "bad"; H.render(); }).catch(() => { err = "bad"; H.render(); });
    return true;
  }

  window.NMSH = { init(h) { H = h; start(); }, card, view, bind, fromHash, refresh, openN, _rpc: rpc };
})();
