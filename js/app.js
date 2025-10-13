export function initApp({ api }) {
  const nameInput = document.getElementById("name");
  const durationSel = document.getElementById("duration");
  const passageEl = document.getElementById("passage");
  const inputEl = document.getElementById("input");
  const timeEl = document.getElementById("time");
  const wpmEl = document.getElementById("wpm");
  const accEl = document.getElementById("accuracy");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const submitBtn = document.getElementById("submitBtn");
  const boardBody = document.querySelector("#board tbody");
  const refreshBoard = document.getElementById("refreshBoard");

  nameInput.value = localStorage.getItem("tt.name") || "";
  nameInput.addEventListener("input", () => {
    localStorage.setItem("tt.name", nameInput.value.trim().slice(0, 30));
  });

  // ------ State ------
  let DURATION = Number(durationSel.value);
  let passage = "";
  let chars = [];
  let cursor = 0;
  let started = false;
  let timer = null;
  let timeLeft = DURATION;
  let correct = 0;
  let typed = 0;

  // ------ UI wiring ------
  durationSel.addEventListener("change", () => {
    DURATION = Number(durationSel.value);
    timeEl.textContent = String(DURATION);
    reset(false);
  });

  inputEl.addEventListener("input", () => {
    if (!started) {
      begin();
    }

    const val = inputEl.value;
    typed = val.length;
    cursor = Math.min(val.length, chars.length);

    // recompute correctness up to current input
    correct = 0;
    for (let i = 0; i < val.length && i < chars.length; i += 1) {
      if (val[i] === chars[i]) {
        correct += 1;
      }
    }

    const { wpm, acc } = computeStats();
    wpmEl.textContent = String(wpm);
    accEl.textContent = `${acc}%`;
    renderPassage();
  });

  startBtn.addEventListener("click", () => {
    reset();
    begin();
  });

  restartBtn.addEventListener("click", async () => {
    await loadPassage();
    reset();
  });

  submitBtn.addEventListener("click", async () => {
    const { wpm, acc } = computeStats();
    try {
      await api.submitScore({
        name: nameInput.value.trim().slice(0, 30) || "Anonymous",
        wpm,
        accuracy: acc,
        time: DURATION,
        passageLen: chars.length,
      });
      await reloadBoard();
      submitBtn.disabled = true;
    } catch (e) {
      alert(e.message || "Submit failed");
    }
  });

  refreshBoard.addEventListener("click", reloadBoard);

  // ------ Helpers ------
  function renderPassage() {
    passageEl.innerHTML = "";
    for (let i = 0; i < chars.length; i += 1) {
      const span = document.createElement("span");
      span.textContent = chars[i];

      if (i < cursor) {
        const ok = inputEl.value[i] === passage[i];
        span.className = ok ? "correct" : "incorrect";
      } else if (i === cursor && started) {
        span.classList.add("current");
      }

      passageEl.appendChild(span);
    }
  }

  function reset(resetTimer = true) {
    started = false;
    cursor = 0;
    timeLeft = DURATION;
    correct = 0;
    typed = 0;
    inputEl.value = "";
    inputEl.disabled = true;
    timeEl.textContent = String(timeLeft);
    wpmEl.textContent = "0";
    accEl.textContent = "100%";
    submitBtn.disabled = true;
    if (resetTimer && timer) {
      clearInterval(timer);
    }
    renderPassage();
  }

  function computeStats() {
    // Standard WPM: (correct chars / 5) / minutes
    const minutes = (DURATION - timeLeft) / 60;
    const wpm = minutes > 0 ? Math.round(correct / 5 / minutes) : 0;
    const acc = typed > 0 ? Math.round((correct / typed) * 100) : 100;
    return { wpm, acc };
  }

  async function loadPassage() {
    passage = await api.fetchPassage();
    chars = passage.split("");
    renderPassage();
  }

  function begin() {
    if (started) {
      return;
    }
    started = true;
    inputEl.disabled = false;
    inputEl.focus();

    timer = setInterval(() => {
      timeLeft -= 1;
      timeEl.textContent = String(timeLeft);

      const { wpm, acc } = computeStats();
      wpmEl.textContent = String(wpm);
      accEl.textContent = `${acc}%`;

      if (timeLeft <= 0) {
        end();
      }
    }, 1000);
  }

  function end() {
    if (timer) {
      clearInterval(timer);
    }
    inputEl.disabled = true;
    started = false;
    submitBtn.disabled = false;
    renderPassage();
  }

  async function reloadBoard() {
    const data = await api.fetchLeaderboard();
    boardBody.innerHTML = "";
    data.forEach((s, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${escapeHtml(s.name)}</td>
        <td>${s.wpm}</td>
        <td>${s.accuracy}%</td>
        <td>${s.time}s</td>`;
      boardBody.appendChild(tr);
    });
  }

  function escapeHtml(x) {
    return String(x).replace(/[&<>"']/g, (m) => {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[m];
    });
  }

  // ------ init ------
  (async function init() {
    await loadPassage();
    reset();
    await reloadBoard();
  })();
}
