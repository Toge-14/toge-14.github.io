/* Minuteur de concentration + mode focus (sans animation, sans distraction) */
(function () {
  var KEY = "s3focus";
  var body = document.body;
  function get(k, d) { try { var v = localStorage.getItem(KEY + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(KEY + k, v); } catch (e) {} }

  /* ---- bouton focus dans la barre du haut ---- */
  var top = document.querySelector(".topbar");
  var fb = document.createElement("button");
  fb.className = "focus-btn"; fb.id = "focusBtn"; fb.type = "button";
  function setFocus(on) {
    body.classList.toggle("focus", on); set("on", on ? "1" : "0");
    fb.textContent = on ? "✕ Quitter le focus" : "🎯 Mode focus";
    fb.setAttribute("aria-pressed", on ? "true" : "false");
  }
  fb.onclick = function () { setFocus(!body.classList.contains("focus")); };
  if (top) top.appendChild(fb);
  setFocus(get("on", "0") === "1");

  /* ---- minuteur ---- */
  var box = document.createElement("div"); box.className = "timer";
  box.innerHTML = '<span class="lab" id="tLab">Étude</span><span class="t" id="tTime">15:00</span>' +
    '<button type="button" id="tGo" aria-label="Démarrer ou mettre en pause">▶</button>' +
    '<button type="button" id="tRst" aria-label="Remettre à zéro">↺</button>' +
    '<button type="button" id="tLen" aria-label="Changer la durée">15 min</button>';
  body.appendChild(box);
  var lens = [15, 20, 25], li = Math.max(0, lens.indexOf(parseInt(get("len", "15"), 10)));
  var mode = "study", total = lens[li] * 60, left = total, end = 0, timerId = 0, baseTitle = document.title;

  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r; }
  function show() {
    document.getElementById("tTime").textContent = fmt(left);
    document.getElementById("tLab").textContent = mode === "study" ? "Étude" : "Pause";
    document.getElementById("tGo").textContent = timerId ? "⏸" : "▶";
    document.getElementById("tLen").textContent = lens[li] + " min";
    box.classList.toggle("brk", mode === "break");
    document.title = timerId ? "(" + fmt(left) + ") " + baseTitle : baseTitle;
  }
  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext, a = new C(), o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.value = 660; g.gain.value = 0.06; o.connect(g); g.connect(a.destination);
      o.start(); setTimeout(function () { o.stop(); a.close(); }, 450);
    } catch (e) {}
  }
  function tick() {
    left = Math.max(0, Math.round((end - Date.now()) / 1000));
    if (left <= 0) {
      clearInterval(timerId); timerId = 0; beep();
      if (mode === "study") { mode = "break"; total = 5 * 60; box.classList.add("done"); }
      else { mode = "study"; total = lens[li] * 60; box.classList.remove("done"); }
      left = total;
    }
    show();
  }
  function startStop() {
    if (timerId) { clearInterval(timerId); timerId = 0; left = Math.max(0, Math.round((end - Date.now()) / 1000)); }
    else { box.classList.remove("done"); end = Date.now() + left * 1000; timerId = setInterval(tick, 500); }
    show();
  }
  document.getElementById("tGo").onclick = startStop;
  document.getElementById("tRst").onclick = function () { clearInterval(timerId); timerId = 0; mode = "study"; total = lens[li] * 60; left = total; box.classList.remove("done"); show(); };
  document.getElementById("tLen").onclick = function () {
    li = (li + 1) % lens.length; set("len", lens[li]);
    if (!timerId && mode === "study") { total = lens[li] * 60; left = total; } show();
  };
  show();
})();
