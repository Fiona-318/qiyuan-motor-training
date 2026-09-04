const params = new URLSearchParams(window.location.search);
const clamp = (value, maximum) => Math.max(0, Math.min(maximum, Number(value)));
const scores = {
  knowledge: clamp(params.get("knowledge") ?? 4, 4),
  practice: clamp(params.get("practice") ?? 2, 2),
  future: clamp(params.get("future") ?? 2, 2),
  professional: clamp(params.get("professional") ?? 2, 2)
};
const calculatedTotal = Object.values(scores).reduce((sum, value) => sum + value, 0);
const total = clamp(params.get("score") ?? calculatedTotal, 10);
const dimensions = [
  ["knowledge", "knowledge-score", "knowledge-bar", 4],
  ["practice", "practice-score", "practice-bar", 2],
  ["future", "future-score", "future-bar", 2],
  ["professional", "professional-score", "professional-bar", 2]
];

document.getElementById("final-score").textContent = total;
dimensions.forEach(([key, scoreId, barId, maximum]) => {
  document.getElementById(scoreId).textContent = `${scores[key]} / ${maximum}`;
  requestAnimationFrame(() => { document.getElementById(barId).style.width = `${scores[key] / maximum * 100}%`; });
});

const level = total >= 8 ? "目标达成" : total >= 6 ? "基础达成" : "继续巩固";
const note = total >= 8 ? "结构清楚、原理连贯、操作规范。" : total >= 6 ? "基础目标已经达成，可继续巩固薄弱环节。" : "建议回顾知识小结中的低分任务后再次挑战。";
document.getElementById("result-level").textContent = level;
document.getElementById("result-note").textContent = note;
