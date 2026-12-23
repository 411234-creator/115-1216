const cards = [
  { name: "晨光", symbol: "☼", rarity: "RARE", color: "#b79a5d", message: "今天適合開始新的計畫。" },
  { name: "靜謐", symbol: "◯", rarity: "COMMON", color: "#7f9680", message: "放慢腳步，也是一種前進。" },
  { name: "遠行", symbol: "△", rarity: "EPIC", color: "#7779a1", message: "未知之處藏著意外的答案。" },
  { name: "溪流", symbol: "≈", rarity: "COMMON", color: "#718e9a", message: "順著節奏，事情會自然展開。" },
  { name: "星願", symbol: "✦", rarity: "LEGENDARY", color: "#b96f63", message: "你的願望正悄悄靠近。" },
  { name: "森林", symbol: "♧", rarity: "RARE", color: "#6d8065", message: "耐心會帶來嶄新的方向。" }
];

const cardSlot = document.querySelector("#cardSlot");
const drawButton = document.querySelector("#drawButton");
const drawCopy = document.querySelector("#drawCopy");
const creditCount = document.querySelector("#creditCount");
const historyButton = document.querySelector("#historyButton");
const historyDrawer = document.querySelector("#historyDrawer");
const closeHistory = document.querySelector("#closeHistory");
const scrim = document.querySelector("#scrim");
const historyList = document.querySelector("#historyList");
const soundButton = document.querySelector("#soundButton");

let credits = 12;
let history = [];
let soundEnabled = true;

function weightedCard() {
  const roll = Math.random();
  if (roll < 0.05) return cards.find(card => card.rarity === "LEGENDARY");
  if (roll < 0.18) return cards.find(card => card.rarity === "EPIC");
  if (roll < 0.48) return cards.filter(card => card.rarity === "RARE")[Math.floor(Math.random() * 2)];
  return cards.filter(card => card.rarity === "COMMON")[Math.floor(Math.random() * 2)];
}

function playTone() {
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(330, context.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(660, context.currentTime + .18);
  gain.gain.setValueAtTime(.035, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .28);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + .28);
}

function renderCard(card) {
  cardSlot.innerHTML = `
    <div class="card-back">
      <div class="card-pattern"></div>
      <div class="card-logo"><span></span></div>
    </div>
    <article class="drawn-card" style="--card-color:${card.color}">
      <div class="card-art">${card.symbol}</div>
      <div class="card-meta">
        <div class="card-rarity">${card.rarity}</div>
        <h3 class="card-name">${card.name}</h3>
        <p class="card-message">${card.message}</p>
      </div>
    </article>
  `;
  cardSlot.classList.remove("revealed");
  void cardSlot.offsetWidth;
  cardSlot.classList.add("revealing");
  setTimeout(() => cardSlot.classList.add("revealed"), 750);
  drawCopy.innerHTML = `<h2>你抽到「${card.name}」</h2><p>${card.message}</p>`;
  playTone();
}

function updateHistory() {
  if (!history.length) {
    historyList.innerHTML = `<p class="empty-history">還沒有抽到卡牌</p>`;
    return;
  }
  historyList.innerHTML = history.map(item => `
    <div class="history-item" style="--card-color:${item.card.color}">
      <div class="history-icon">${item.card.symbol}</div>
      <div>
        <div class="history-name">${item.card.name}</div>
        <div class="history-rarity">${item.card.rarity}</div>
      </div>
      <time class="history-time">${item.time}</time>
    </div>
  `).join("");
}

drawButton.addEventListener("click", () => {
  if (credits <= 0 || drawButton.disabled) return;
  drawButton.disabled = true;
  credits -= 1;
  creditCount.textContent = credits;
  cardSlot.classList.remove("revealing", "revealed");
  drawCopy.innerHTML = `<h2>命運正在展開...</h2><p>請稍候片刻</p>`;

  setTimeout(() => {
    const card = weightedCard();
    renderCard(card);
    history.unshift({ card, time: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }) });
    updateHistory();
    drawButton.disabled = false;
  }, 550);
});

function openHistory() {
  historyDrawer.classList.add("open");
  scrim.classList.add("open");
  historyDrawer.setAttribute("aria-hidden", "false");
}

function closeHistoryDrawer() {
  historyDrawer.classList.remove("open");
  scrim.classList.remove("open");
  historyDrawer.setAttribute("aria-hidden", "true");
}

historyButton.addEventListener("click", openHistory);
closeHistory.addEventListener("click", closeHistoryDrawer);
scrim.addEventListener("click", closeHistoryDrawer);

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.style.opacity = soundEnabled ? "1" : ".45";
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeHistoryDrawer();
});
