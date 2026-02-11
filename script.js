const textDisplay = document.getElementById("textDisplay");
const textInput = document.getElementById("textInput");

const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("accuracy");
const errEl = document.getElementById("errors");
const timeEl = document.getElementById("time");

let difficulty = "easy";
let timeMode = "endless";
let totalTime = Infinity;
let timeLeft = Infinity;

let started = false;
let startTime;
let timer;
let errors = 0;
let charsTyped = 0;

const WORDS = {
  easy: ["cat","dog","sun","tree","fast","blue","jump","run","good","play"],
  medium: ["practice","accuracy","keyboard","timing","focus","improve","reaction"],
  hard: ["consistency","neurological","sustainability","concentration","efficiency"]
};

const MODE_LINES = {
  line: 1,
  para1: 5,
  para2: 10,
  long: 20
};

function generateText() {
  const lines = MODE_LINES[mode.value];
  const words = WORDS[difficulty];
  let text = "";

  for (let i = 0; i < lines; i++) {
    let line = [];
    for (let j = 0; j < 8; j++) {
      line.push(words[Math.floor(Math.random() * words.length)]);
    }
    text += line.join(" ") + "\n";
  }
  return text.trim();
}

function loadText() {
  const text = generateText();
  textDisplay.innerHTML = "";
  text.split("").forEach((char, i) => {
    const span = document.createElement("span");
    span.textContent = char;
    if (i === 0) span.classList.add("current");
    textDisplay.appendChild(span);
  });
  textInput.value = "";
}

function startGame() {
  if (started) return;
  started = true;
  errors = 0;
  charsTyped = 0;
  startTime = Date.now();
  textInput.disabled = false;
  loadText();

  if (timeMode !== "endless") {
    timeLeft = totalTime;
    timeEl.textContent = timeLeft;
    timer = setInterval(() => {
      timeLeft--;
      timeEl.textContent = timeLeft;
      if (timeLeft <= 0) endGame();
    }, 1000);
  }
}

function endGame() {
  clearInterval(timer);
  started = false;
  textInput.disabled = true;
}

textInput.addEventListener("input", () => {
  if (!started) startGame();

  const spans = textDisplay.querySelectorAll("span");
  const input = textInput.value.split("");

  errors = 0;
  spans.forEach((span, i) => {
    span.className = "";
    if (input[i] == null) {
      if (i === input.length) span.classList.add("current");
    } else if (input[i] === span.textContent) {
      span.classList.add("correct");
    } else {
      span.classList.add("incorrect");
      errors++;
    }
  });

  charsTyped = input.length;
  errEl.textContent = errors;

  const acc = charsTyped === 0 ? 100 : Math.max(0, Math.round((1 - errors / charsTyped) * 100));
  accEl.textContent = acc + "%";

  const elapsed = (Date.now() - startTime) / 60000;
  wpmEl.textContent = Math.round((charsTyped / 5) / elapsed);

  if (input.length === spans.length) {
    if (timeMode === "endless") {
      loadText();
    } else {
      endGame();
    }
  }
});

document.querySelectorAll("[data-time]").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("[data-time]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    timeMode = btn.dataset.time;
    totalTime = timeMode === "endless" ? Infinity : Number(timeMode);
    timeEl.textContent = timeMode === "endless" ? "∞" : totalTime;
  };
});

document.querySelectorAll("[data-difficulty]").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll("[data-difficulty]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    difficulty = btn.dataset.difficulty;
  };
});

restart.onclick = () => {
  clearInterval(timer);
  started = false;
  textInput.disabled = false;
  wpmEl.textContent = 0;
  accEl.textContent = "100%";
  errEl.textContent = 0;
  loadText();
};
