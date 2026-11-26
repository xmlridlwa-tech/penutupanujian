(function () {
  var LET = ["A", "B", "C", "D", "E", "F"];

  function buildSet(containerId, data, prefix) {
    var section = document.getElementById(containerId);
    var list = section.querySelector(".q-list");
    var startScreen = section.querySelector(".start-screen");
    var startBtn = section.querySelector(".btn-start");
    var answered = new Array(data.length).fill(null); // null | true | false
    var current = 0;

    data.forEach(function (item, i) {
      var card = document.createElement("div");
      card.className = "q-card";
      card.id = prefix + "-q" + i;

      var no = document.createElement("div");
      no.className = "q-no";
      no.textContent = "Soal " + (i + 1) + " / " + data.length;
      if (item.note) {
        var warn = document.createElement("span");
        warn.className = "warn";
        warn.title = item.note;
        warn.textContent = "⚠ kurang pasti";
        no.appendChild(warn);
      }
      card.appendChild(no);

      var qt = document.createElement("div");
      qt.className = "q-text";
      qt.textContent = item.q;
      card.appendChild(qt);

      if (item.code) {
        var pre = document.createElement("pre");
        pre.textContent = item.code;
        card.appendChild(pre);
      }

      var optsWrap = document.createElement("div");
      item.o.forEach(function (text, j) {
        var opt = document.createElement("div");
        opt.className = "opt";
        opt.innerHTML = '<span class="let">' + LET[j] + ".</span><span>" + text.replace(/</g, "&lt;") + "</span>";
        opt.addEventListener("click", function () { pick(i, j); });
        optsWrap.appendChild(opt);
      });
      card.appendChild(optsWrap);

      var exp = document.createElement("div");
      exp.className = "q-exp";
      exp.innerHTML = "<b></b><span></span>";
      card.appendChild(exp);

      list.appendChild(card);
    });

    function cardEl(i) { return document.getElementById(prefix + "-q" + i); }

    function pick(i, j) {
      if (answered[i] !== null) return; // sudah dijawab, kunci
      var card = cardEl(i);
      var opts = card.querySelectorAll(".opt");
      var isCorrect = j === data[i].a;
      answered[i] = isCorrect;

      opts.forEach(function (o, k) {
        o.classList.add("disabled");
        if (k === data[i].a) o.classList.add("correct");
        else if (k === j) o.classList.add("wrong");
      });

      var exp = card.querySelector(".q-exp");
      exp.classList.add("show", isCorrect ? "ok" : "no");
      exp.querySelector("b").textContent = isCorrect ? "Benar." : "Kurang tepat.";
      exp.querySelector("span").textContent = data[i].exp || "";

      card.classList.remove("current");
      card.classList.add("done");

      updateFab();
      renderPanel();

      var next = i + 1;
      if (next < data.length) {
        current = next;
        setTimeout(function () {
          cardEl(next).classList.add("current");
          cardEl(next).scrollIntoView({ behavior: "smooth", block: "center" });
        }, 650);
      } else {
        setTimeout(showDone, 650);
      }
    }

    function showDone() {
      var correct = answered.filter(function (v) { return v === true; }).length;
      var done = document.createElement("div");
      done.className = "done-card";
      done.innerHTML =
        '<div class="score-big">' + correct + " / " + data.length + "</div>" +
        "<p>Jawaban benar. Gulir ke atas untuk melihat ulang pembahasan tiap soal.</p>";
      list.appendChild(done);
      done.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function updateFab() {
      var fab = document.getElementById("fab-" + (prefix === "W" ? "word" : "py"));
      var correct = answered.filter(function (v) { return v === true; }).length;
      fab.textContent = correct + "/" + data.length;
    }

    function renderPanel() {
      var panel = document.getElementById("panel-" + (prefix === "W" ? "word" : "py"));
      var correct = answered.filter(function (v) { return v === true; }).length;
      var done = answered.filter(function (v) { return v !== null; }).length;
      var html = '<div class="score">' + correct + " benar dari " + done + " soal dijawab (" + data.length + " total)</div><div class=\"jump\">";
      data.forEach(function (_, i) {
        var cls = "";
        if (answered[i] === true) cls = "ans-ok";
        else if (answered[i] === false) cls = "ans-no";
        if (i === current && answered[i] === null) cls += " cur";
        html += '<button type="button" data-i="' + i + '" class="' + cls.trim() + '">' + (i + 1) + "</button>";
      });
      html += "</div>";
      panel.innerHTML = html;
      panel.querySelectorAll("button[data-i]").forEach(function (b) {
        b.addEventListener("click", function () {
          cardEl(parseInt(b.dataset.i, 10)).scrollIntoView({ behavior: "smooth", block: "center" });
        });
      });
    }

    startBtn.addEventListener("click", function () {
      startScreen.style.display = "none";
      list.classList.add("show");
      cardEl(0).classList.add("current");
      updateFab();
      renderPanel();
      setTimeout(function () {
        cardEl(0).scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    });

    updateFab();
  }

  buildSet("quiz-word", SOAL_WORD, "W");
  buildSet("quiz-py", SOAL_PY, "P");

  // ---- tab switching ----
  var tabBtns = document.querySelectorAll(".quiz-tabs button");
  var sets = document.querySelectorAll(".quiz-set");
  var fabWord = document.getElementById("fab-word");
  var fabPy = document.getElementById("fab-py");
  var panelWord = document.getElementById("panel-word");
  var panelPy = document.getElementById("panel-py");

  function activate(setId) {
    tabBtns.forEach(function (b) { b.classList.toggle("active", b.dataset.set === setId); });
    sets.forEach(function (s) { s.classList.toggle("active", s.id === setId); });
    var isWord = setId === "quiz-word";
    fabWord.hidden = !isWord;
    fabPy.hidden = isWord;
    panelWord.classList.remove("show");
    panelPy.classList.remove("show");
  }
  tabBtns.forEach(function (b) {
    b.addEventListener("click", function () { activate(b.dataset.set); history.replaceState(null, "", "#" + (b.dataset.set === "quiz-word" ? "word" : "python")); });
  });
  var fromHash = location.hash.replace("#", "");
  if (fromHash === "python") activate("quiz-py");

  // ---- floating ball toggles panel ----
  fabWord.addEventListener("click", function () { panelWord.classList.toggle("show"); });
  fabPy.addEventListener("click", function () { panelPy.classList.toggle("show"); });
})();
