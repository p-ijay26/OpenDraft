// Adds a "Playback" button to Google Docs that opens the viewer in a new tab.
(function () {
  const m = location.pathname.match(/\/document\/d\/([^/]+)/);
  if (!m || document.getElementById("open-draftback-btn")) return;
  const docId = m[1];
  const btn = document.createElement("button");
  btn.id = "open-draftback-btn";
  btn.textContent = "▶ Playback";
  Object.assign(btn.style, {
    position: "fixed", right: "16px", bottom: "16px", zIndex: 99999,
    padding: "8px 14px", borderRadius: "18px", border: "none",
    background: "#1a73e8", color: "#fff", font: "500 13px sans-serif",
    cursor: "pointer", boxShadow: "0 2px 6px rgba(0,0,0,.3)"
  });
  btn.onclick = () =>
    window.open(chrome.runtime.getURL("src/viewer.html") + "?doc=" + encodeURIComponent(docId));
  document.body.appendChild(btn);
})();
