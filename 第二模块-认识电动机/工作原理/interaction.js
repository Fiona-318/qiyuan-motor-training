const moments = [
  { angle: 0, title: "时刻 t₁：N 极指向右侧", copy: "把 N–S 磁轴的初始方向记下来。" },
  { angle: 120, title: "时刻 t₂：磁轴顺时针转过 120°", copy: "三相电流变化，N 极位置随之向前移动。" },
  { angle: 240, title: "时刻 t₃：磁轴再次顺时针转过 120°", copy: "三个时刻首尾相接，形成连续旋转的磁场。" }
];

const lab = document.getElementById("motor-lab");
const buttons = [...document.querySelectorAll("[data-moment]")];
const answers = [...document.querySelectorAll("[data-answer]")];
const observed = new Set();
let autoTimer = null;

function showMoment(index) {
  const moment = moments[index];
  observed.add(index);
  lab.style.setProperty("--field-angle", `${moment.angle}deg`);
  lab.style.setProperty("--rotor-angle", `${moment.angle - 18}deg`);
  document.getElementById("moment-index").textContent = `时刻 t${index + 1}`;
  document.getElementById("moment-title").textContent = moment.title;
  document.getElementById("moment-copy").textContent = moment.copy;
  document.getElementById("side-angle").textContent = `${moment.angle}°`;
  document.getElementById("side-result").textContent = index === 0 ? "记录磁轴起点" : `磁轴已转到第 ${index + 1} 个位置`;
  document.getElementById("side-detail").textContent = moment.copy;
  document.getElementById("observe-count").textContent = observed.size;
  document.querySelectorAll("[data-flow-step]").forEach((step, stepIndex) => {
    step.classList.toggle("is-current", stepIndex === index);
    step.classList.toggle("is-seen", observed.has(stepIndex));
  });
  buttons.forEach((button, buttonIndex) => {
    button.classList.toggle("is-active", buttonIndex === index);
    button.classList.toggle("is-seen", observed.has(buttonIndex));
  });
  if (observed.size === moments.length) unlockPrediction();
}

function unlockPrediction() {
  const prediction = document.getElementById("prediction");
  document.querySelector(".challenge-panel").classList.add("is-answering");
  lab.classList.add("is-cycle-visible");
  prediction.classList.add("is-ready");
  prediction.setAttribute("aria-disabled", "false");
  answers.forEach(button => { button.disabled = false; });
  document.getElementById("answer-feedback").textContent = "现在请选择你的判断。";
}

function stopAutoPlay() {
  if (autoTimer) window.clearInterval(autoTimer);
  autoTimer = null;
  document.getElementById("auto-play").textContent = "▶ 连续演示";
}

buttons.forEach(button => button.addEventListener("click", () => {
  stopAutoPlay();
  showMoment(Number(button.dataset.moment));
}));

document.getElementById("auto-play").addEventListener("click", event => {
  if (autoTimer) { stopAutoPlay(); return; }
  let index = 0;
  event.currentTarget.textContent = "■ 停止演示";
  showMoment(index);
  autoTimer = window.setInterval(() => { index = (index + 1) % moments.length; showMoment(index); }, 900);
});

answers.forEach(button => button.addEventListener("click", () => {
  answers.forEach(item => item.classList.remove("is-correct", "is-wrong"));
  const feedback = document.getElementById("answer-feedback");
  if (button.dataset.answer === "follow") {
    button.classList.add("is-correct");
    feedback.textContent = "判断正确：旋转磁场带动转子同向旋转。";
    feedback.classList.add("is-success");
    const summaryLink = document.getElementById("summary-link");
    summaryLink.classList.remove("is-locked");
    summaryLink.setAttribute("aria-disabled", "false");
    const stageLink = document.getElementById("summary-stage-link");
    stageLink.classList.remove("is-locked");
    stageLink.classList.add("is-next");
    stageLink.setAttribute("aria-disabled", "false");
  } else {
    button.classList.add("is-wrong");
    feedback.textContent = "再比较三个时刻：磁场方向一直在向前变化。";
    feedback.classList.remove("is-success");
  }
}));

document.getElementById("summary-link").addEventListener("click", event => {
  if (event.currentTarget.getAttribute("aria-disabled") === "true") event.preventDefault();
});

document.getElementById("stage-track").innerHTML = [
  "整体认识|观察电动机外观",
  "部件探索|探索各组成部件",
  "装配关系|了解安装顺序",
  "工作原理|互动验证中",
  "知识小结|回顾本节要点"
].map((item, index) => {
  const [title, desc] = item.split("|");
  const content = `<div class="stage-number">${String(index + 1).padStart(2, "0")}</div><div><p class="stage-title">${title}</p><p class="stage-desc">${desc}</p></div>`;
  if (index === 4) return `<a class="stage-node stage-node-link is-locked" id="summary-stage-link" href="../知识小结/index.html" aria-disabled="true">${content}</a>`;
  return `<article class="stage-node ${index < 3 ? "is-complete" : "is-active"}">${content}</article>`;
}).join("");

document.getElementById("summary-stage-link").addEventListener("click", event => {
  if (event.currentTarget.getAttribute("aria-disabled") === "true") event.preventDefault();
});

document.querySelectorAll("[data-dialog-target]").forEach(button => button.addEventListener("click", () => {
  document.getElementById(button.dataset.dialogTarget).showModal();
}));
