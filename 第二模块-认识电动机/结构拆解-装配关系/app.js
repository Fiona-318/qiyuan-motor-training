const learningStages = [
  { id: 1, title: "整体认识", description: "观察电动机外观" },
  { id: 2, title: "部件探索", description: "探索各组成部件" },
  { id: 3, title: "装配关系", description: "按顺序完成装配" },
  { id: 4, title: "工作原理", description: "了解基本工作原理" },
  { id: 5, title: "知识小结", description: "回顾本节要点" }
];

const assemblySteps = [
  {
    id: "stator",
    name: "定子",
    short: "静止磁路核心",
    images: ["各部件透明图/定子.png"],
    stateLabel: "机座 + 定子",
    stateImage: "步骤图/状态2机座+定子.png",
    task: "安装定子",
    detail: "形成稳定的静止磁路结构",
    action: "稳稳嵌入",
    focus: "固定与静止",
    prompt: "“定子坐”：机座已经放稳，先把定子稳稳装入机座内部。",
    success: "定子与机座形成静止结构，为旋转磁场提供稳定基础。"
  },
  {
    id: "rotor",
    name: "转子",
    short: "旋转部件",
    images: ["各部件透明图/转子.png"],
    stateLabel: "机座 + 定子 + 转子",
    stateImage: "步骤图/状态3机座+定子+转子.png",
    task: "装入转子",
    detail: "沿共同轴线放入定子内孔",
    action: "沿轴线穿入",
    focus: "同轴与气隙",
    prompt: "“转子钻”：沿中心轴线装入转子，并保持转子与定子之间的气隙。",
    success: "转子已沿共同轴线装入，定子与转子之间保留了必要气隙。"
  },
  {
    id: "bearings",
    name: "两端轴承",
    short: "支撑并减小摩擦",
    images: ["各部件透明图/左侧轴承.png", "各部件透明图/右侧轴承.png"],
    stateLabel: "已装入两端轴承",
    stateImage: "步骤图/状态4装入轴承.png",
    task: "安装两端轴承",
    detail: "支撑转轴并保证同轴旋转",
    action: "两端扶正",
    focus: "支撑与减摩",
    prompt: "“轴承扶”：安装两端轴承，扶稳转轴并减小旋转摩擦。",
    success: "两端轴承安装正确，转轴获得支撑并能保持平稳旋转。"
  },
  {
    id: "covers",
    name: "前后端盖",
    short: "固定轴承与封闭机座",
    images: ["各部件透明图/左端盖.png", "各部件透明图/右端盖.png"],
    stateLabel: "已安装前后端盖",
    stateImage: "步骤图/状态5装入端盖.png",
    task: "安装前后端盖",
    detail: "固定轴承并封闭机座两端",
    action: "前后合拢",
    focus: "定位与封闭",
    prompt: "“端盖关”：装好前后端盖，固定轴承位置并关住机座两端。",
    success: "前后端盖安装到位，轴承被可靠定位，机座两端完成封闭。"
  },
  {
    id: "fan",
    name: "风扇",
    short: "随转轴旋转散热",
    images: ["各部件透明图/风扇.png"],
    stateLabel: "已安装风扇",
    stateImage: "步骤图/状态6装上风扇.png",
    task: "安装风扇",
    detail: "连接转轴尾端形成散热气流",
    action: "尾端装接",
    focus: "传动与散热",
    prompt: "“风扇装”：把风扇安装在转轴尾端，让它随转轴旋转散热。",
    success: "风扇已与转轴连接，电动机运转时可带动空气流动进行散热。"
  },
  {
    id: "fanCover",
    name: "风扇罩",
    short: "防护并引导气流",
    images: ["各部件透明图/风扇盖.png"],
    stateLabel: "整机装配完成",
    stateImage: "步骤图/步骤7整机.png",
    task: "安装风扇罩",
    detail: "完成尾部防护与整机装配",
    action: "罩住扣紧",
    focus: "防护与导流",
    prompt: "“风罩扣”：最后扣上风扇罩，保护风扇并引导散热气流。",
    success: "风扇罩安装正确，全部零件已经形成完整、安全的电动机结构。"
  }
];

const trayOrder = ["covers", "fan", "stator", "fanCover", "rotor", "bearings"];
const timelineLabels = ["机座", "定子", "转子", "轴承", "端盖", "风扇", "风扇罩"];
const state = { currentStep: 0, selectedId: "", draggingId: "", installed: new Set(), sound: true, busy: false, suppressClickUntil: 0 };

const elements = {
  partList: document.getElementById("part-list"),
  partsRemaining: document.getElementById("parts-remaining"),
  assemblyZone: document.getElementById("assembly-zone"),
  assemblyVisual: document.getElementById("assembly-visual"),
  assemblyImage: document.getElementById("assembly-image"),
  assemblyGif: document.getElementById("assembly-gif"),
  stateLabel: document.getElementById("state-label"),
  dropTitle: document.getElementById("drop-title"),
  dropSubtitle: document.getElementById("drop-subtitle"),
  snapConfirmation: document.getElementById("snap-confirmation"),
  timeline: document.getElementById("assembly-timeline"),
  mentorProgress: document.getElementById("mentor-progress"),
  mentorProgressTip: document.getElementById("mentor-progress-tip"),
  mentorProgressTrack: document.getElementById("mentor-progress-track"),
  mentorSpeech: document.getElementById("mentor-speech-text"),
  taskNumber: document.getElementById("current-task-number"),
  taskValue: document.getElementById("mentor-task-value"),
  taskDetail: document.getElementById("mentor-task-detail"),
  mentorTaskCard: document.getElementById("mentor-task-card"),
  focusAction: document.getElementById("focus-action"),
  focusPoint: document.getElementById("focus-point"),
  feedback: document.getElementById("mentor-feedback"),
  feedbackIcon: document.getElementById("feedback-icon"),
  feedbackTitle: document.getElementById("feedback-title"),
  feedbackText: document.getElementById("feedback-text"),
  completion: document.getElementById("completion-panel"),
  completionNext: document.getElementById("completion-next-button"),
  stageTrack: document.getElementById("stage-track"),
  soundToggle: document.getElementById("sound-toggle")
};

let feedbackTimer = 0;
let audioContext = null;
let touchDrag = null;

init();

function init() {
  preloadStageImages();
  renderParts();
  renderTimelines();
  bindEvents();
  syncUi();
}

function preloadStageImages() {
  assemblySteps.forEach((step) => {
    const image = new Image();
    image.src = step.stateImage;
  });
}

function renderParts() {
  elements.partList.innerHTML = trayOrder.map((id, index) => {
    const step = assemblySteps.find((item) => item.id === id);
    const images = step.images.map((src) => `<img src="${src}" alt="">`).join("");
    const pairClass = step.images.length > 1 ? " is-pair" : "";
    const code = String.fromCharCode(65 + index);
    return `<button class="part-card${pairClass}" type="button" draggable="false" data-part="${step.id}" aria-label="${step.name}，拖到中央装配区"><span class="part-visual">${images}</span><span class="part-caption"><span class="part-code" aria-hidden="true">零件 ${code}</span><span class="part-identity" aria-hidden="true"><strong>${step.name}</strong><small>${step.short}</small></span></span></button>`;
  }).join("");
}

function renderTimelines() {
  elements.timeline.innerHTML = timelineLabels.map((label, index) => `<div class="assembly-step" data-assembly-state="${index + 1}">${label}</div>`).join("");
  elements.stageTrack.innerHTML = learningStages.map((stage) => `<article class="stage-node" data-stage-id="${stage.id}"><div class="stage-number">${String(stage.id).padStart(2, "0")}</div><div><p class="stage-title">${stage.title}</p><p class="stage-desc">${stage.description}</p></div></article>`).join("");
}

function bindEvents() {
  elements.partList.addEventListener("click", handlePartClick);
  elements.partList.addEventListener("dragstart", handleDragStart);
  elements.partList.addEventListener("dragend", handleDragEnd);
  elements.partList.addEventListener("pointerdown", handlePointerDown);
  elements.assemblyZone.addEventListener("dragenter", handleDragEnter);
  elements.assemblyZone.addEventListener("dragover", handleDragOver);
  elements.assemblyZone.addEventListener("dragleave", handleDragLeave);
  elements.assemblyZone.addEventListener("drop", handleDrop);
  elements.assemblyZone.addEventListener("click", handleAssemblyClick);
  elements.assemblyZone.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && state.selectedId) {
      event.preventDefault();
      attemptInstall(state.selectedId);
    }
  });
  elements.soundToggle.addEventListener("click", () => {
    state.sound = !state.sound;
    elements.soundToggle.setAttribute("aria-pressed", String(state.sound));
  });
  elements.completionNext.addEventListener("click", () => {
    window.location.href = "../工作原理/index.html";
  });
  elements.stageTrack.addEventListener("click", handleStageNavigation);
  document.querySelectorAll("[data-dialog-target]").forEach((button) => button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.dialogTarget);
    if (dialog?.showModal) dialog.showModal();
  }));
  elements.assemblyImage.addEventListener("error", handleImageError);
  elements.assemblyGif.addEventListener("error", handleGifError);
}

function handlePartClick(event) {
  if (performance.now() < state.suppressClickUntil) {
    return;
  }
  const card = event.target.closest("[data-part]");
  if (!card || state.busy || state.installed.has(card.dataset.part)) return;
  state.selectedId = state.selectedId === card.dataset.part ? "" : card.dataset.part;
  syncPartSelection();
  if (state.selectedId) {
    const selected = getStepById(state.selectedId);
    elements.dropTitle.textContent = `点击此处安装${selected.name}`;
    elements.dropSubtitle.textContent = "已选中零件，点击中央区域确认安装";
  } else {
    syncDropPrompt();
  }
}

function handleDragStart(event) {
  const card = event.target.closest("[data-part]");
  if (!card || state.busy) return;
  state.draggingId = card.dataset.part;
  state.selectedId = card.dataset.part;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", card.dataset.part);
  requestAnimationFrame(() => card.classList.add("is-dragging"));
  syncPartSelection();
}

function handleDragEnd() {
  clearDragState();
}

function handleDragEnter(event) {
  event.preventDefault();
  elements.assemblyVisual.classList.add("is-drag-over");
}

function handleDragOver(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  elements.assemblyVisual.classList.add("is-drag-over");
}

function handleDragLeave(event) {
  if (!elements.assemblyZone.contains(event.relatedTarget)) elements.assemblyVisual.classList.remove("is-drag-over");
}

function handleDrop(event) {
  event.preventDefault();
  const id = event.dataTransfer.getData("text/plain") || state.draggingId;
  clearDragState();
  if (id) attemptInstall(id);
}

function handleAssemblyClick(event) {
  if (!state.selectedId || event.target.closest("button")) return;
  attemptInstall(state.selectedId);
}

function handlePointerDown(event) {
  const card = event.target.closest("[data-part]");
  if (!card || state.busy || (typeof event.button === "number" && event.button !== 0)) return;
  const id = card.dataset.part;
  state.draggingId = id;
  card.setPointerCapture(event.pointerId);
  touchDrag = { card, id, ghost: null, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
  card.addEventListener("pointermove", handlePointerMove);
  card.addEventListener("pointerup", handlePointerUp, { once: true });
  card.addEventListener("pointercancel", handlePointerCancel, { once: true });
}

function handlePointerMove(event) {
  if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;
  const distance = Math.hypot(event.clientX - touchDrag.startX, event.clientY - touchDrag.startY);
  if (!touchDrag.moved && distance < 6) return;
  if (!touchDrag.moved) {
    touchDrag.moved = true;
    touchDrag.ghost = createDragGhost(getStepById(touchDrag.id));
    touchDrag.card.classList.add("is-dragging");
    state.selectedId = touchDrag.id;
    syncPartSelection();
  }
  event.preventDefault();
  positionGhost(touchDrag.ghost, event.clientX, event.clientY);
  elements.assemblyVisual.classList.toggle("is-drag-over", pointInsideAssembly(event.clientX, event.clientY));
}

function handlePointerUp(event) {
  if (!touchDrag) return;
  const moved = touchDrag.moved;
  const shouldDrop = moved && pointInsideAssembly(event.clientX, event.clientY);
  const id = touchDrag.id;
  cleanupTouchDrag();
  if (moved) state.suppressClickUntil = performance.now() + 320;
  if (shouldDrop) attemptInstall(id);
}

function handlePointerCancel() {
  cleanupTouchDrag();
}

function createDragGhost(step) {
  const ghost = document.createElement("div");
  ghost.className = "drag-ghost";
  ghost.innerHTML = `<img src="${step.images[0]}" alt="">`;
  document.body.appendChild(ghost);
  return ghost;
}

function positionGhost(ghost, x, y) {
  ghost.style.left = `${x}px`;
  ghost.style.top = `${y}px`;
}

function pointInsideAssembly(x, y) {
  const rect = elements.assemblyVisual.getBoundingClientRect();
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function cleanupTouchDrag() {
  if (!touchDrag) return;
  touchDrag.card.removeEventListener("pointermove", handlePointerMove);
  touchDrag.card.removeEventListener("pointerup", handlePointerUp);
  touchDrag.card.removeEventListener("pointercancel", handlePointerCancel);
  touchDrag.ghost?.remove();
  touchDrag = null;
  clearDragState();
}

function clearDragState() {
  state.draggingId = "";
  elements.assemblyVisual.classList.remove("is-drag-over");
  elements.partList.querySelectorAll(".is-dragging").forEach((card) => card.classList.remove("is-dragging"));
}

function attemptInstall(id) {
  if (state.busy || state.installed.has(id) || state.currentStep >= assemblySteps.length) return;
  const expected = assemblySteps[state.currentStep];
  if (id !== expected.id) {
    rejectPart(id, expected);
    return;
  }
  acceptPart(expected);
}

function rejectPart(id, expected) {
  const card = elements.partList.querySelector(`[data-part="${id}"]`);
  const chosen = getStepById(id);
  card?.classList.remove("is-rejected");
  elements.assemblyVisual.classList.remove("is-rejected");
  void card?.offsetWidth;
  card?.classList.add("is-rejected");
  if (card) {
    window.clearTimeout(card.revealTimer);
    card.classList.add("is-name-revealed");
    card.revealTimer = window.setTimeout(() => card.classList.remove("is-name-revealed"), 3600);
  }
  elements.assemblyVisual.classList.add("is-rejected");
  window.setTimeout(() => {
    card?.classList.remove("is-rejected");
    elements.assemblyVisual.classList.remove("is-rejected");
  }, 440);
  state.selectedId = "";
  syncPartSelection();
  syncDropPrompt();
  elements.mentorSpeech.textContent = `顺序不对。${chosen.name}暂时还没有安装基础，请先完成${expected.name}。`;
  showFeedback("error", "顺序需要调整", `当前应先${expected.task}，${chosen.name}会返回零件托盘。`);
  playTone("error");
}

function acceptPart(step) {
  state.busy = true;
  state.selectedId = "";
  const card = elements.partList.querySelector(`[data-part="${step.id}"]`);
  card?.classList.remove("is-selected");
  card?.classList.add("is-correct");
  elements.snapConfirmation.classList.remove("is-visible");
  void elements.snapConfirmation.offsetWidth;
  elements.snapConfirmation.classList.add("is-visible");
  showFeedback("success", "装配正确", step.success);
  playTone("success");

  window.setTimeout(() => elements.assemblyImage.classList.add("is-changing"), 160);
  window.setTimeout(() => {
    state.installed.add(step.id);
    state.currentStep += 1;
    card?.classList.remove("is-correct");
    card?.classList.add("is-installed");
    elements.assemblyImage.src = step.stateImage;
    elements.assemblyImage.alt = `电动机装配状态：${step.stateLabel}`;
    elements.assemblyImage.classList.remove("is-base-state", "is-placeholder", "is-changing");
    elements.assemblyImage.classList.add("is-arriving");
    elements.stateLabel.textContent = step.stateLabel;
    syncUi();
  }, 420);
  window.setTimeout(() => {
    elements.assemblyImage.classList.remove("is-arriving");
    state.busy = false;
    if (state.currentStep === assemblySteps.length) finishAssembly();
  }, 920);
}

function syncUi() {
  const completedStates = state.currentStep + 1;
  const remaining = assemblySteps.length - state.currentStep;
  elements.partsRemaining.textContent = remaining ? `${remaining} 件待装` : "全部完成";
  elements.mentorProgress.textContent = `状态 ${completedStates} / 7`;
  elements.mentorProgressTip.textContent = remaining ? "装配中" : "已完成";
  elements.mentorProgressTrack.querySelectorAll("span").forEach((segment, index) => segment.classList.toggle("is-filled", index < state.currentStep));
  elements.timeline.querySelectorAll("[data-assembly-state]").forEach((item) => {
    const number = Number(item.dataset.assemblyState);
    item.classList.toggle("is-complete", number < completedStates || (!remaining && number === completedStates));
    item.classList.toggle("is-active", number === completedStates && remaining > 0);
  });
  document.querySelectorAll("[data-guide-step]").forEach((item) => {
    const index = Number(item.dataset.guideStep);
    item.classList.toggle("is-complete", index < state.currentStep);
    item.classList.toggle("is-current", index === state.currentStep);
    item.classList.toggle("is-finished", !remaining && index === state.currentStep);
  });
  elements.stageTrack.querySelectorAll("[data-stage-id]").forEach((node) => {
    const id = Number(node.dataset.stageId);
    node.classList.remove("is-active", "is-complete", "is-locked", "is-unlocked");
    if (id < 3) node.classList.add("is-complete");
    else if (id === 3) node.classList.add(remaining ? "is-active" : "is-complete");
    else if (id === 4 && !remaining) node.classList.add("is-unlocked");
    else node.classList.add("is-locked");
  });

  if (remaining) {
    const next = assemblySteps[state.currentStep];
    elements.taskNumber.textContent = String(state.currentStep + 1).padStart(2, "0");
    elements.taskValue.textContent = next.task;
    elements.taskDetail.textContent = next.detail;
    elements.focusAction.textContent = next.action;
    elements.focusPoint.textContent = next.focus;
    elements.mentorSpeech.textContent = next.prompt;
  }
  syncPartSelection();
  syncDropPrompt();
}

function syncPartSelection() {
  elements.partList.querySelectorAll("[data-part]").forEach((card) => card.classList.toggle("is-selected", card.dataset.part === state.selectedId));
}

function syncDropPrompt() {
  if (state.currentStep >= assemblySteps.length) {
    elements.dropTitle.textContent = "整机装配完成";
    elements.dropSubtitle.textContent = "所有结构均已按正确顺序安装";
    return;
  }
  const next = assemblySteps[state.currentStep];
  elements.dropTitle.textContent = `拖入${next.name}`;
  elements.dropSubtitle.textContent = `完成后将切换到“${next.stateLabel}”状态图`;
}

function showFeedback(type, title, text) {
  window.clearTimeout(feedbackTimer);
  elements.feedback.hidden = false;
  elements.feedback.className = `mentor-feedback is-${type}`;
  elements.feedbackIcon.textContent = type === "success" ? "✓" : "!";
  elements.feedbackTitle.textContent = title;
  elements.feedbackText.textContent = text;
  feedbackTimer = window.setTimeout(() => { elements.feedback.hidden = true; }, 4300);
}

function finishAssembly() {
  elements.mentorSpeech.textContent = "“电机成”：装配完成，你已经建立了从机座到散热防护的完整装配关系。";
  elements.mentorTaskCard.hidden = true;
  elements.completion.hidden = false;
  showAssemblyGif();
  elements.completion.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function showAssemblyGif() {
  elements.assemblyVisual.classList.add("is-gif-active");
  elements.assemblyImage.hidden = true;
  elements.assemblyGif.hidden = false;
  elements.dropTitle.textContent = "电动机动态演示";
  elements.dropSubtitle.textContent = "观察整机结构在运行状态下的动态效果";
}

function handleGifError() {
  elements.assemblyGif.hidden = true;
  elements.assemblyImage.hidden = false;
  elements.assemblyVisual.classList.remove("is-gif-active");
  elements.dropTitle.textContent = "整机装配完成";
  elements.dropSubtitle.textContent = "动态图未能读取，已恢复最终整机图";
}

function playTone(type) {
  if (!state.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = audioContext.currentTime;
    const notes = type === "success" ? [523.25, 659.25] : [220, 174.61];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, now + index * .09);
      gain.gain.exponentialRampToValueAtTime(.075, now + index * .09 + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, now + index * .09 + .16);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now + index * .09);
      oscillator.stop(now + index * .09 + .18);
    });
  } catch (error) {
    console.warn("Sound feedback is unavailable", error);
  }
}

function handleStageNavigation(event) {
  const node = event.target.closest("[data-stage-id]");
  if (!node) return;
  const id = Number(node.dataset.stageId);
  if (id === 1) window.location.href = "../整机认知-整机观察/index.html";
  if (id === 2) window.location.href = "../部件探索/index.html";
}

function handleImageError() {
  elements.assemblyImage.src = "占位图/占位图.png";
  elements.assemblyImage.classList.add("is-placeholder");
  showFeedback("error", "状态图未能读取", "请检查步骤图文件是否仍在当前模块目录中。已暂时显示装配占位图。");
}

function getStepById(id) {
  return assemblySteps.find((step) => step.id === id);
}
