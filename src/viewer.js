import { stripXssiPrefix, parseChangelog, buildStates } from "./replay.js";

const $ = (id) => document.getElementById(id);
const docId = new URLSearchParams(location.search).get("doc");

async function loadHistory(id) {
  // The editor page embeds a short-lived token needed by the revisions endpoint.
  const page = await (await fetch(`https://docs.google.com/document/d/${id}/edit`, { credentials: "include" })).text();
  const token = (page.match(/"info_params":\{[^}]*?"token":"([^"]+)"/) || page.match(/"token":"([^"]+)"/) || [])[1];
  if (!token) throw new Error("Could not find revision token. Are you signed in with edit access?");
  const url = `https://docs.google.com/document/d/${id}/revisions/load?id=${id}&start=1&end=99999999&token=${encodeURIComponent(token)}`;
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error(`Revisions request failed: HTTP ${res.status}`);
  return JSON.parse(stripXssiPrefix(await res.text()));
}

(async () => {
  try {
    if (!docId) throw new Error("No document id given.");
    const entries = parseChangelog(await loadHistory(docId));
    const states = buildStates(entries);
    const scrub = $("scrub"), out = $("doc"), status = $("status");
    scrub.max = entries.length;
    let pos = 0, timer = null;
    const show = (n) => {
      pos = n; scrub.value = n; out.textContent = states[n];
      const t = n ? entries[n - 1].time : null;
      status.textContent = `${n}/${entries.length}` + (t ? " · " + new Date(t).toLocaleString() : "");
    };
    const stop = () => { clearInterval(timer); timer = null; $("play").textContent = "▶"; };
    $("play").onclick = () => {
      if (timer) return stop();
      if (pos >= entries.length) show(0);
      $("play").textContent = "⏸";
      timer = setInterval(() => {
        const step = Math.max(1, Math.round(+$("speed").value / 5));
        if (pos >= entries.length) return stop();
        show(Math.min(entries.length, pos + step));
      }, 40);
    };
    scrub.oninput = () => show(+scrub.value);
    show(entries.length);
  } catch (e) {
    $("status").textContent = "Error: " + e.message;
  }
})();
