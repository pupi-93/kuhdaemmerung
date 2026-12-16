// Browser-Hotkeys: reine Tastatursteuerung für den Browser.
// Einbinden per <script src="browser-hotkeys.js"></script> oder in der Konsole einfügen.

(() => {
  const isEditable = (el) =>
    el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  const scrollBy = (dy) => window.scrollBy({ top: dy, behavior: "smooth" });

  // Hotkey-Tabelle: Schlüsselkombination -> Aktion
  const hotkeys = {
    "j":        { label: "Runter scrollen",       run: () => scrollBy(120) },
    "k":        { label: "Hoch scrollen",         run: () => scrollBy(-120) },
    "Space":    { label: "Seite runter",          run: () => scrollBy(window.innerHeight * 0.9) },
    "shift+Space": { label: "Seite hoch",         run: () => scrollBy(-window.innerHeight * 0.9) },
    "g g":      { label: "Seitenanfang",          run: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    "shift+g":  { label: "Seitenende",            run: () => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }) },
    "alt+ArrowLeft":  { label: "Zurück",          run: () => history.back() },
    "alt+ArrowRight": { label: "Vor",             run: () => history.forward() },
    "r":        { label: "Seite neu laden",       run: () => location.reload() },
    "/":        { label: "Suche fokussieren",     run: () => (document.querySelector('input[type="search"], input[name="q"]') || {}).focus?.() },
    "?":        { label: "Hilfe ein/aus",         run: () => toggleHelp() },
  };

  // Tastenkombination aus Event bauen
  const comboOf = (e) => {
    const parts = [];
    if (e.ctrlKey) parts.push("ctrl");
    if (e.altKey) parts.push("alt");
    if (e.metaKey) parts.push("meta");
    const key = e.key === " " ? "Space" : e.key;
    if (e.shiftKey && key === "Space") parts.push("shift");
    else if (e.shiftKey && key.length > 1) parts.push("shift");
    if (e.shiftKey && key.length === 1 && key !== key.toLowerCase()) {
      // Großbuchstaben (z. B. "G") als shift+g
      parts.push("shift", key.toLowerCase());
    } else {
      parts.push(key);
    }
    return parts.join("+");
  };

  // Zweistufige Sequenz (z. B. "g g")
  let pending = null;
  let pendingTimer = null;

  document.addEventListener("keydown", (e) => {
    if (isEditable(document.activeElement) || e.defaultPrevented) return;

    const combo = comboOf(e);

    if (pending) {
      const seq = `${pending} ${combo}`;
      clearTimeout(pendingTimer);
      pending = null;
      if (hotkeys[seq]) {
        e.preventDefault();
        hotkeys[seq].run();
        flash(hotkeys[seq].label);
        return;
      }
    }

    if (Object.keys(hotkeys).some((k) => k.startsWith(combo + " "))) {
      pending = combo;
      pendingTimer = setTimeout(() => (pending = null), 800);
      return;
    }

    const hk = hotkeys[combo];
    if (hk) {
      e.preventDefault();
      hk.run();
      flash(hk.label);
    }
  });

  // Kurze Einblend-Meldung unten rechts
  let toast;
  function flash(text) {
    if (!toast) {
      toast = document.createElement("div");
      Object.assign(toast.style, {
        position: "fixed", right: "16px", bottom: "16px", padding: "8px 12px",
        background: "rgba(20,20,20,.85)", color: "#fff", borderRadius: "6px",
        font: "14px system-ui, sans-serif", zIndex: 2147483647,
        opacity: "0", transform: "translateY(8px)",
        transition: "opacity .2s, transform .2s", pointerEvents: "none",
      });
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    requestAnimationFrame(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateY(0)";
    });
    clearTimeout(flash.t);
    flash.t = setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
    }, 1200);
  }

  // Hilfe-Overlay (?)
  let help;
  function toggleHelp() {
    if (help) { help.remove(); help = null; return; }
    help = document.createElement("div");
    Object.assign(help.style, {
      position: "fixed", inset: "0", background: "rgba(0,0,0,.6)", color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 2147483647, font: "15px system-ui, sans-serif",
    });
    const rows = Object.entries(hotkeys)
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0"><kbd>${k}</kbd></td><td>${v.label}</td></tr>`)
      .join("");
    help.innerHTML = `<div style="background:#1c1c1e;padding:20px 24px;border-radius:10px">
      <h3 style="margin:0 0 10px">Tastenkürzel</h3><table>${rows}</table></div>`;
    help.addEventListener("click", toggleHelp);
    document.body.appendChild(help);
  }
})();
