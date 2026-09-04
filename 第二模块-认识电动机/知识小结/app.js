const $ = (id) => document.getElementById(id);
const taskOrder = ["chain", "parts", "scenario", "future"];
const chainCards = {
  electricity: { icon: "电", title: "三相电输入", desc: "接线盒引入电能" },
  field: { icon: "磁", title: "旋转磁场", desc: "定子绕组建立磁场" },
  rotor: { icon: "转", title: "转子旋转", desc: "电磁作用产生转矩" },
  output: { icon: "功", title: "机械能输出", desc: "转轴驱动外部设备" }
};
const correctChain = ["electricity", "field", "rotor", "output"];
const components = [
  { key: "stator", name: "定子", image: "../部件透明底图/定子透明底.png" },
  { key: "rotor", name: "转子", image: "../部件透明底图/转子透明底.png" },
  { key: "bearing", name: "轴承", image: "../部件透明底图/轴承透明底.png" },
  { key: "fan", name: "风扇", image: "../部件透明底图/风扇透明底.png" }
];
const partFunctions = [
  { key: "support", text: "支承转动并减少摩擦" },
  { key: "magnetic", text: "通电后建立旋转磁场" },
  { key: "cooling", text: "带走运行产生的热量" },
  { key: "rotation", text: "在磁场作用下产生转动" }
];
const correctMatches = { stator: "magnetic", rotor: "rotation", bearing: "support", fan: "cooling" };
const scenarioSteps = [
  { label: "发现异常", question: "电动机振动明显、轴承温度升高，并发现接线端子松动。第一步应该怎么做？", points: 2, options: [
    { text: "继续运行，等现象更明显再处理", correct: false, feedback: "继续运行可能扩大故障，也会增加人身风险。" },
    { text: "立即停机、切断电源并执行安全确认", correct: true, feedback: "正确。安全隔离是检查和维修的前提。" },
    { text: "先用手触摸轴承判断温度", correct: false, feedback: "运行设备不可直接触碰，应先停机断电。" }
  ] },
  { label: "定位原因", question: "完成断电确认后，针对振动和温升，应优先检查什么？", points: 1, options: [
    { text: "只清洁机壳表面", correct: false, feedback: "表面清洁不能解释振动，应检查支承与装配关系。" },
    { text: "端盖、轴承及转子同轴状态", correct: true, feedback: "正确。这些部位直接影响转动稳定、摩擦与温升。" },
    { text: "直接提高供电电压", correct: false, feedback: "盲目改变电气参数不能解决装配偏差。" }
  ] },
  { label: "恢复运行", question: "故障处理完成后，恢复生产前还应完成哪项工作？", points: 1, options: [
    { text: "直接满负荷连续运行", correct: false, feedback: "维修后应先试运行，确认关键状态正常。" },
    { text: "只记录维修人员姓名", correct: false, feedback: "记录不能代替复核与试运行。" },
    { text: "复核紧固，试运行并观察振动、温升", correct: true, feedback: "正确。规范复核让维修形成闭环。" }
  ] }
];

const state = {
  currentTask: "chain",
  completed: { chain: false, parts: false, scenario: false, future: false },
  scores: { "知识掌握": 0, "实践应用": 0, "前沿理解": 0, "职业素养": 0 },
  chain: ["output", "electricity", "rotor", "field"], chainChecked: false,
  selectedComponent: null, matches: {}, matchesChecked: false,
  scenarioIndex: 0, scenarioAnswers: [],
  futureMode: "radial", futureViewed: { radial: true, axial: false }, futureApplication: null, futureTradeoff: null
};
const chainBlueprint = `<svg class="chain-blueprint" viewBox="0 0 900 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="chain-energy-gradient" x1="0" x2="1"><stop stop-color="#5ba8ef"/><stop offset=".5" stop-color="#2e91dc"/><stop offset="1" stop-color="#34b7b5"/></linearGradient><marker id="chain-energy-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5"><path d="M0 0 10 5 0 10z" fill="#2e91dc"/></marker></defs><g class="blueprint-orbits"><ellipse cx="450" cy="150" rx="215" ry="105"/><ellipse cx="450" cy="150" rx="260" ry="132"/></g><g class="blueprint-machine"><path d="M342 102h216a33 33 0 0 1 33 33v30a33 33 0 0 1-33 33H342a33 33 0 0 1-33-33v-30a33 33 0 0 1 33-33z"/><ellipse cx="342" cy="150" rx="33" ry="48"/><ellipse cx="558" cy="150" rx="33" ry="48"/><path d="M277 150h330M374 122v56M404 114v72M434 110v80M466 110v80M496 114v72M526 122v56"/></g><path class="blueprint-energy" d="M38 150C145 150 183 102 270 102S352 150 450 150s96 48 184 48 125-48 228-48" marker-end="url(#chain-energy-arrow)"/><g class="blueprint-pulses"><circle cx="90" cy="150" r="6"/><circle cx="270" cy="102" r="6"/><circle cx="450" cy="150" r="6"/><circle cx="634" cy="198" r="6"/><circle cx="810" cy="154" r="6"/></g></svg>`;

function taskHeader(number, title, description) {
  return `<div class="task-heading"><div><span>任务 ${number}</span><h3>${title}</h3><p>${description}</p></div><button class="text-button" type="button" data-reset-task>重置本任务</button></div>`;
}

function feedbackMarkup(type, text) {
  return `<div class="task-feedback is-${type}" role="status"><span>${type === "success" ? "✓" : "!"}</span><p>${text}</p></div>`;
}

function nextTaskButton(task) {
  const next = taskOrder[taskOrder.indexOf(task) + 1];
  return next ? `<button class="primary-button next-task" type="button" data-next-task="${next}">进入下一任务 <span>→</span></button>` : "";
}

function renderCurrentTask() {
  document.querySelectorAll("[data-task]").forEach((button) => button.classList.toggle("is-active", button.dataset.task === state.currentTask));
  if (state.currentTask === "chain") renderChainTask();
  if (state.currentTask === "parts") renderPartsTask();
  if (state.currentTask === "scenario") renderScenarioTask();
  if (state.currentTask === "future") renderFutureTask();
  if (state.currentTask === "report") renderReport();
  updateConsole();
}

function renderChainTask() {
  const correct = state.chain.every((key, index) => key === correctChain[index]);
  const cards = state.chain.map((key, index) => {
    const card = chainCards[key];
    return `<article class="sort-card ${state.chainChecked && key !== correctChain[index] ? "is-wrong" : ""}" draggable="true" data-chain-key="${key}"><span class="sort-position">${String(index + 1).padStart(2, "0")}</span><div class="sort-icon">${card.icon}</div><strong>${card.title}</strong><small>${card.desc}</small><div class="move-controls"><button type="button" data-move="-1" aria-label="将${card.title}左移" ${index === 0 ? "disabled" : ""}>←</button><button type="button" data-move="1" aria-label="将${card.title}右移" ${index === state.chain.length - 1 ? "disabled" : ""}>→</button></div></article>`;
  }).join('<span class="sort-arrow" aria-hidden="true">→</span>');
  const chainMessage = state.chainChecked ? feedbackMarkup(correct ? "success" : "warning", correct ? "主线已经连通：三相电形成旋转磁场，带动转子并输出机械动力。" : "顺序还未连通。提示：先找到能量从哪里进入。") : '<p class="operation-tip">支持拖动排序，也可使用卡片底部的左右按钮。</p>';
  $("mission-content").innerHTML = taskHeader("01", "知识链排序", "拖动四张卡片，恢复电动机从电能输入到动力输出的完整过程。") + '<div class="chain-workspace" aria-label="可排序的工作原理卡片">' + chainBlueprint + cards + '</div><div class="task-bottom"><div>' + chainMessage + '</div><div class="task-actions"><button class="verify-button" id="verify-chain" type="button">验证顺序</button>' + (state.completed.chain ? nextTaskButton("chain") : "") + '</div></div>';
  let draggedKey = null;
  document.querySelectorAll("[data-chain-key]").forEach((card) => {
    card.addEventListener("dragstart", (event) => { draggedKey = card.dataset.chainKey; event.dataTransfer.setData("text/plain", draggedKey); });
    card.addEventListener("dragover", (event) => event.preventDefault());
    card.addEventListener("drop", (event) => { event.preventDefault(); reorderChain(draggedKey || event.dataTransfer.getData("text/plain"), card.dataset.chainKey); });
    card.querySelectorAll("[data-move]").forEach((button) => button.addEventListener("click", () => moveChainCard(card.dataset.chainKey, Number(button.dataset.move))));
  });
  $("verify-chain").addEventListener("click", verifyChain);
  bindTaskControls("chain");
}

function reorderChain(source, target) {
  if (!source || source === target) return;
  const from = state.chain.indexOf(source); const to = state.chain.indexOf(target);
  state.chain.splice(from, 1); state.chain.splice(to, 0, source);
  state.chainChecked = false; invalidateTask("chain"); renderCurrentTask();
}

function moveChainCard(key, offset) {
  const index = state.chain.indexOf(key); const target = index + offset;
  if (target < 0 || target >= state.chain.length) return;
  [state.chain[index], state.chain[target]] = [state.chain[target], state.chain[index]];
  state.chainChecked = false; invalidateTask("chain"); renderCurrentTask();
}

function verifyChain() {
  state.chainChecked = true;
  if (state.chain.every((key, index) => key === correctChain[index])) completeTask("chain");
  renderCurrentTask();
}

function renderPartsTask() {
  const allMatched = components.every((component) => state.matches[component.key]);
  const allCorrect = components.every((component) => state.matches[component.key] === correctMatches[component.key]);
  const componentCards = components.map((component) => {
    const match = partFunctions.find((item) => item.key === state.matches[component.key]);
    return `<button class="component-card ${state.selectedComponent === component.key ? "is-selected" : ""} ${match ? "is-matched" : ""}" type="button" data-component="${component.key}"><img src="${component.image}" alt=""><span><strong>${component.name}</strong><small>${match ? match.text : "等待匹配"}</small></span></button>`;
  }).join("");
  const functionCards = partFunctions.map((item) => {
    const owner = Object.keys(state.matches).find((key) => state.matches[key] === item.key);
    const wrong = state.matchesChecked && owner && correctMatches[owner] !== item.key;
    const ownerName = owner ? components.find((component) => component.key === owner).name : "待选择";
    return `<button class="function-card ${owner ? "is-used" : ""} ${wrong ? "is-wrong" : ""}" type="button" data-function="${item.key}"><span>${item.text}</span><small>${ownerName}</small></button>`;
  }).join("");
  $("mission-content").innerHTML = `${taskHeader("02", "部件功能匹配", "先选左侧部件，再选择右侧功能；完成四组匹配后进行验证。")}<div class="match-workspace"><div class="component-column"><h4>选择部件</h4>${componentCards}</div><div class="match-guide"><i>→</i><span>先部件<br>后功能</span></div><div class="function-column"><h4>选择功能</h4>${functionCards}</div></div><div class="task-bottom"><div>${state.matchesChecked ? feedbackMarkup(allCorrect ? "success" : "warning", allCorrect ? "匹配正确。部件名称、结构位置和功能已经建立联系。" : "仍有匹配不正确，请重新选择。") : '<p class="operation-tip">点击部件后，再点击对应功能；再次匹配会覆盖原选择。</p>'}</div><div class="task-actions"><button class="verify-button" id="verify-matches" type="button" ${allMatched ? "" : "disabled"}>验证匹配</button>${state.completed.parts ? nextTaskButton("parts") : ""}</div></div>`;
  document.querySelectorAll("[data-component]").forEach((button) => button.addEventListener("click", () => { state.selectedComponent = button.dataset.component; state.matchesChecked = false; renderCurrentTask(); }));
  document.querySelectorAll("[data-function]").forEach((button) => button.addEventListener("click", () => {
    if (!state.selectedComponent) return;
    Object.keys(state.matches).forEach((key) => { if (state.matches[key] === button.dataset.function) delete state.matches[key]; });
    state.matches[state.selectedComponent] = button.dataset.function;
    state.selectedComponent = null; state.matchesChecked = false; invalidateTask("parts"); renderCurrentTask();
  }));
  $("verify-matches").addEventListener("click", () => { state.matchesChecked = true; if (allCorrect) completeTask("parts"); renderCurrentTask(); });
  bindTaskControls("parts");
}

function scenarioScores() {
  let professional = 0; let practical = 0;
  scenarioSteps.forEach((step, index) => {
    if (step.options[state.scenarioAnswers[index]]?.correct) {
      if (index === 0) professional += 2; else practical += 1;
    }
  });
  return { professional, practical };
}

function renderScenarioTask() {
  if (state.scenarioIndex >= scenarioSteps.length) {
    const { professional, practical } = scenarioScores();
    const review = scenarioSteps.map((step, index) => {
      const option = step.options[state.scenarioAnswers[index]];
      return `<article class="${option?.correct ? "is-correct" : "is-incorrect"}"><span>${String(index + 1).padStart(2, "0")}</span><div><strong>${step.label}</strong><p>${option?.text || "未作答"}</p></div><b>${option?.correct ? `+${step.points}` : "+0"}</b></article>`;
    }).join("");
    $("mission-content").innerHTML = taskHeader("03", "现场故障处置", "你已完成一次从安全隔离、原因定位到试运行复核的处置流程。") + '<div class="scenario-result"><div class="scenario-complete"><div class="completion-seal">✓</div><div><p>处置闭环完成</p><h3>安全、规范、有序</h3><span>从停机隔离到试运行复核，形成完整的故障处置闭环。</span></div><strong class="completion-score">' + (professional + practical) + '<small>/ 4 分</small></strong></div><div class="decision-review">' + review + '</div></div><div class="task-bottom"><p class="operation-tip">处置结果已记录，可继续下一任务。</p><div class="task-actions">' + nextTaskButton("scenario") + '</div></div>';
    bindTaskControls("scenario");
    return;
  }
  const step = scenarioSteps[state.scenarioIndex];
  const answer = state.scenarioAnswers[state.scenarioIndex];
  const selected = Number.isInteger(answer) ? step.options[answer] : null;
  const options = step.options.map((option, index) => '<button class="decision-option ' + (answer === index ? (option.correct ? "is-correct" : "is-incorrect") : "") + '" type="button" data-decision="' + index + '" ' + (selected ? "disabled" : "") + '><span>' + String.fromCharCode(65 + index) + '</span>' + option.text + '</button>').join("");
  $("mission-content").innerHTML = taskHeader("03", "现场故障处置", "根据现场信息连续作出三项决策，系统会反馈每个选择可能带来的结果。") + '<div class="scenario-workspace"><div class="fault-visual"><figure class="fault-image"><img src="../工作原理/电机振动图片.png" alt="电动机异常振动"><figcaption>振动异常</figcaption></figure><div class="fault-readings"><div><span>振动</span><strong>偏高</strong><i style="--level:82%"></i></div><div><span>轴承温度</span><strong>升高</strong><i style="--level:74%"></i></div><div><span>接线端子</span><strong>松动</strong><i style="--level:68%"></i></div></div><small>模拟故障工况</small></div><div class="decision-panel"><div class="decision-step"><span>' + (state.scenarioIndex + 1) + ' / 3</span><strong>' + step.label + '</strong></div><h3>' + step.question + '</h3><div class="decision-options">' + options + '</div></div></div><div class="task-bottom"><div>' + (selected ? feedbackMarkup(selected.correct ? "success" : "warning", selected.feedback) : '<p class="operation-tip">每个选择都会影响实践能力或职业素养得分。</p>') + '</div><div class="task-actions"><button class="primary-button" id="continue-scenario" type="button" ' + (selected ? "" : "disabled") + '>' + (state.scenarioIndex === 2 ? "完成处置" : "继续处置") + ' <span>→</span></button></div></div>';
  document.querySelectorAll("[data-decision]").forEach((button) => button.addEventListener("click", () => { state.scenarioAnswers[state.scenarioIndex] = Number(button.dataset.decision); renderCurrentTask(); }));
  $("continue-scenario").addEventListener("click", () => { state.scenarioIndex += 1; if (state.scenarioIndex === scenarioSteps.length) { const scores = scenarioScores(); completeTask("scenario", scores); } renderCurrentTask(); });
  bindTaskControls("scenario");
}

function fluxDiagram(axial) {
  if (axial) return '<svg viewBox="0 0 360 180" role="img" aria-label="轴向磁通电机示意图"><defs><linearGradient id="axial-disc" x1="0" x2="1"><stop stop-color="#94c7dd"/><stop offset="1" stop-color="#3679a5"/></linearGradient><marker id="axial-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#f1ad43"/></marker></defs><path class="machine-shaft" d="M48 90H312"/><g class="disc-stack"><ellipse cx="115" cy="90" rx="24" ry="67"/><rect x="115" y="23" width="30" height="134"/><ellipse cx="145" cy="90" rx="24" ry="67"/><ellipse class="stator-disc" cx="180" cy="90" rx="25" ry="72"/><rect class="stator-core" x="180" y="18" width="34" height="144"/><ellipse class="stator-disc" cx="214" cy="90" rx="25" ry="72"/><ellipse cx="245" cy="90" rx="24" ry="67"/><rect x="245" y="23" width="30" height="134"/><ellipse cx="275" cy="90" rx="24" ry="67"/></g><g class="flux-arrows axial-arrows"><path d="M126 55H244"/><path d="M126 90H244"/><path d="M126 125H244"/></g><text x="130" y="172">转子</text><text x="194" y="172">定子</text><text x="260" y="172">转子</text></svg>';
  return '<svg viewBox="0 0 360 180" role="img" aria-label="径向磁通电机示意图"><defs><linearGradient id="radial-shell" x1="0" x2="1"><stop stop-color="#2b6286"/><stop offset=".5" stop-color="#70aeca"/><stop offset="1" stop-color="#285b7c"/></linearGradient><marker id="radial-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#f1ad43"/></marker></defs><path class="machine-shaft" d="M34 90H326"/><g class="drum-machine"><ellipse cx="102" cy="90" rx="30" ry="66"/><rect x="102" y="24" width="156" height="132"/><ellipse cx="258" cy="90" rx="30" ry="66"/><ellipse class="rotor-face" cx="102" cy="90" rx="16" ry="38"/><rect class="rotor-body" x="102" y="52" width="156" height="76"/><ellipse class="rotor-face" cx="258" cy="90" rx="16" ry="38"/></g><g class="flux-arrows radial-arrows"><path d="M180 77V31"/><path d="M180 103V149"/><path d="M163 90H118"/><path d="M197 90H242"/></g><text x="180" y="172">圆筒形定子包围转子</text></svg>';
}

function renderFutureTask() {
  const axial = state.futureMode === "axial";
  const observed = state.futureViewed.radial && state.futureViewed.axial;
  const ready = state.futureApplication !== null && state.futureTradeoff !== null;
  const correct = state.futureApplication === 1 && state.futureTradeoff === 1;
  const details = axial ? [["外形", "圆盘形 · 像飞盘"], ["主磁通", "沿转轴方向"], ["结构特点", "轴向短 · 转矩密度潜力高"]] : [["外形", "圆筒形 · 像圆鼓"], ["主磁通", "沿半径方向"], ["结构特点", "技术成熟 · 应用广泛"]];
  const rows = details.map((item, index) => '<div class="observation-row"><span>' + String(index + 1).padStart(2, "0") + '</span><div><small>' + item[0] + '</small><strong>' + item[1] + '</strong></div></div>').join("");
  let question;
  if (state.futureApplication === null) question = '<span>工程判断 · 1 / 2</span><strong>安装空间扁平且需要较高转矩密度，哪种结构更值得考虑？</strong><div><button type="button" data-future-application="0" ' + (observed ? "" : "disabled") + '>A. 径向磁通</button><button type="button" data-future-application="1" ' + (observed ? "" : "disabled") + '>B. 轴向磁通</button></div><small>' + (observed ? "依据观察结果作出选择" : "请先观察两种磁通结构") + '</small>';
  else question = '<span>工程判断 · 2 / 2</span><strong>轴向磁通电机是否在所有场景都更好？</strong><div><button type="button" data-future-tradeoff="0" class="' + (state.futureTradeoff === 0 ? "is-selected" : "") + '">A. 是，各方面都更好</button><button type="button" data-future-tradeoff="1" class="' + (state.futureTradeoff === 1 ? "is-selected" : "") + '">B. 否，需权衡散热、制造与成本</button></div><button class="question-back" type="button" data-revisit-application>← 返回上一问</button>';
  $("mission-content").innerHTML = taskHeader("04", "前沿探索：把圆鼓变成飞盘", "切换主磁通方向，观察电机结构如何随磁路重新设计。") + '<div class="future-workspace"><section class="flux-lab"><div class="flux-switch"><button type="button" data-flux="radial" class="' + (!axial ? "is-active" : "") + '">径向磁通</button><button type="button" data-flux="axial" class="' + (axial ? "is-active" : "") + '">轴向磁通</button></div><div class="flux-stage">' + fluxDiagram(axial) + '</div><div class="flux-caption"><strong>' + (axial ? "磁通沿轴向通过气隙" : "磁通沿径向通过气隙") + '</strong><span>' + (axial ? "结构由圆筒转变为圆盘夹层" : "定子从四周包围转子") + '</span></div></section><section class="observation-panel"><div class="observation-heading"><span>结构观察</span><small>' + (observed ? "● ● 已完成对比" : "● ○ 切换后完成") + '</small></div>' + rows + '<p>磁路方向改变后，电机结构也必须重新设计。</p></section><section class="engineering-question">' + question + '</section></div><div class="task-bottom"><div>' + (state.completed.future ? feedbackMarkup(correct ? "success" : "warning", correct ? "创新不是简单缩小尺寸，而是重新组织磁路与结构，并做好工程权衡。" : "结构创新有优势，也必须考虑散热、制造精度和成本。") : '<p class="operation-tip">先完成两种结构观察，再作出工程判断。</p>') + '</div><div class="task-actions"><button class="verify-button" id="verify-future" type="button" ' + (ready ? "" : "disabled") + '>' + (state.completed.future ? "更新结果" : "完成探索") + '</button></div></div>';
  document.querySelectorAll("[data-flux]").forEach((button) => button.addEventListener("click", () => { state.futureMode = button.dataset.flux; state.futureViewed[button.dataset.flux] = true; renderCurrentTask(); }));
  document.querySelectorAll("[data-future-application]").forEach((button) => button.addEventListener("click", () => { state.futureApplication = Number(button.dataset.futureApplication); state.futureTradeoff = null; invalidateTask("future"); renderCurrentTask(); }));
  document.querySelectorAll("[data-future-tradeoff]").forEach((button) => button.addEventListener("click", () => { state.futureTradeoff = Number(button.dataset.futureTradeoff); invalidateTask("future"); renderCurrentTask(); }));
  document.querySelector("[data-revisit-application]")?.addEventListener("click", () => { state.futureApplication = null; state.futureTradeoff = null; renderCurrentTask(); });
  $("verify-future").addEventListener("click", () => { completeTask("future", { futureScore: (observed ? 1 : 0) + (correct ? 1 : 0) }); renderCurrentTask(); });
  bindTaskControls("future");
}

function renderReport() {
  const total = Object.values(state.scores).reduce((sum, score) => sum + score, 0);
  const level = total >= 8 ? "目标达成" : total >= 6 ? "基础达成" : "需要巩固";
  const message = total >= 8 ? "你已能从结构、原理和规范三个层面解释并处理电动机基础问题。" : "任务已经完成，建议重做低分任务后再进入后续实训。";
  const finishHref = '../实训完成/index.html?score=' + total + '&knowledge=' + state.scores["知识掌握"] + '&practice=' + state.scores["实践应用"] + '&future=' + state.scores["前沿理解"] + '&professional=' + state.scores["职业素养"];
  $("mission-content").innerHTML = '<div class="report-view"><div class="report-score"><span>' + level + '</span><strong>' + total + '</strong><small>/ 10 分</small></div><div class="report-copy"><p>本节学习评价</p><h3>' + message + '</h3><div class="report-tags"><span>结构与原理</span><span>故障判断</span><span>安全规范</span><span>技术创新</span></div></div><blockquote>“结构是载体，装配是保障，旋转磁场是关键；规范是安全的底线，精度是质量的承诺。”</blockquote><div class="report-actions"><button class="secondary-button" type="button" data-report-back>返回任务</button><button class="primary-button" type="button" data-reset-all>重新挑战</button><a class="primary-button finish-link" href="' + finishHref + '">完成实训 <span>→</span></a></div></div>';
  document.querySelectorAll("[data-task]").forEach((button) => button.classList.remove("is-active"));
  document.querySelector("[data-report-back]").addEventListener("click", () => { state.currentTask = "chain"; renderCurrentTask(); });
  document.querySelector("[data-reset-all]").addEventListener("click", resetAll);
}

function completeTask(task, awarded = {}) {
  state.completed[task] = true;
  if (task === "chain" || task === "parts") state.scores["知识掌握"] = (state.completed.chain ? 2 : 0) + (state.completed.parts ? 2 : 0);
  if (task === "scenario") { state.scores["实践应用"] = awarded.practical || 0; state.scores["职业素养"] = awarded.professional || 0; }
  if (task === "future") state.scores["前沿理解"] = awarded.futureScore || 0;
}

function invalidateTask(task) {
  state.completed[task] = false;
  if (task === "chain" || task === "parts") state.scores["知识掌握"] = (state.completed.chain ? 2 : 0) + (state.completed.parts ? 2 : 0);
  if (task === "future") state.scores["前沿理解"] = 0;
}

function bindTaskControls(task) {
  document.querySelector("[data-reset-task]")?.addEventListener("click", () => resetTask(task));
  document.querySelectorAll("[data-next-task]").forEach((button) => button.addEventListener("click", () => { state.currentTask = button.dataset.nextTask; renderCurrentTask(); }));
}

function resetTask(task) {
  invalidateTask(task);
  if (task === "chain") { state.chain = ["output", "electricity", "rotor", "field"]; state.chainChecked = false; }
  if (task === "parts") { state.selectedComponent = null; state.matches = {}; state.matchesChecked = false; }
  if (task === "scenario") { state.scenarioIndex = 0; state.scenarioAnswers = []; state.scores["实践应用"] = 0; state.scores["职业素养"] = 0; }
  if (task === "future") { state.futureMode = "radial"; state.futureViewed = { radial: true, axial: false }; state.futureApplication = null; state.futureTradeoff = null; }
  renderCurrentTask();
}

function resetAll() {
  state.currentTask = "chain"; state.completed = { chain: false, parts: false, scenario: false, future: false }; state.scores = { "知识掌握": 0, "实践应用": 0, "前沿理解": 0, "职业素养": 0 };
  state.chain = ["output", "electricity", "rotor", "field"]; state.chainChecked = false; state.selectedComponent = null; state.matches = {}; state.matchesChecked = false;
  state.scenarioIndex = 0; state.scenarioAnswers = []; state.futureMode = "radial"; state.futureViewed = { radial: true, axial: false }; state.futureApplication = null; state.futureTradeoff = null;
  renderCurrentTask();
}

function updateConsole() {
  const completedCount = Object.values(state.completed).filter(Boolean).length;
  const total = Object.values(state.scores).reduce((sum, score) => sum + score, 0);
  $("completed-count").textContent = completedCount; $("score-value").textContent = total; $("progress-bar").style.width = (completedCount * 25) + "%";
  const maximums = { "知识掌握": 4, "实践应用": 2, "前沿理解": 2, "职业素养": 2 };
  $("dimension-list").innerHTML = Object.entries(maximums).map(([label, maximum]) => '<div class="dimension-row"><div><span>' + label + '</span><strong>' + state.scores[label] + ' / ' + maximum + '</strong></div><i><b style="width:' + ((state.scores[label] / maximum) * 100) + '%"></b></i></div>').join("");
  const messages = { chain: "先把四张卡片排成正确的工作主线。可以拖动，也可以使用左右按钮。", parts: "把每个部件和它承担的功能联系起来。", scenario: "先保证安全，再定位原因，最后用试运行完成闭环。", future: "切换磁通方向，观察结构变化，也要看到新技术的适用条件。", report: "学习结果不仅看分数，也看能否把知识转化为规范行动。" };
  $("mentor-message").textContent = messages[state.currentTask];
  $("generate-report").disabled = completedCount !== 4; $("generate-report").textContent = completedCount === 4 ? "生成学习评价" : "还需完成 " + (4 - completedCount) + " 项任务";
  document.querySelectorAll(".mission-tab").forEach((button) => button.classList.toggle("is-complete", state.completed[button.dataset.task]));
}

document.querySelectorAll("[data-task]").forEach((button) => button.addEventListener("click", () => { state.currentTask = button.dataset.task; renderCurrentTask(); }));
$("generate-report").addEventListener("click", () => { state.currentTask = "report"; renderCurrentTask(); });
$("reset-learning").addEventListener("click", resetAll);
document.querySelectorAll("[data-dialog-target]").forEach((button) => button.addEventListener("click", () => $(button.dataset.dialogTarget).showModal()));
const stages = [["整体认识", "观察电动机外观", "../整机认知-整机观察/index.html"], ["部件探索", "探索各组成部件", "../部件探索/index.html"], ["装配关系", "了解安装顺序", "../结构拆解-装配关系/index.html"], ["工作原理", "理解因果关系", "../工作原理/index.html"], ["知识小结", "任务与评价", ""]];
$("stage-track").innerHTML = stages.map(([title, desc, href], index) => { const content = '<div class="stage-number">' + String(index + 1).padStart(2, "0") + '</div><div><p class="stage-title">' + title + '</p><p class="stage-desc">' + desc + '</p></div>'; return href ? '<a class="stage-node is-complete stage-link" href="' + href + '">' + content + '</a>' : '<article class="stage-node is-active">' + content + '</article>'; }).join("");
renderCurrentTask();
