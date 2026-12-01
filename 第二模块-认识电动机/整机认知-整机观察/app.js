const state = {
  started: false,
  currentStep: 1,
  observedParts: {
    shaft: false,
    terminalBox: false,
    coolingFins: false,
    base: false
  },
  activePart: "",
  soundEnabled: true
};

const learningStages = [
  { id: 1, title: "整体认识", description: "观察电动机外观" },
  { id: 2, title: "部件探索", description: "探索各组成部件" },
  { id: 3, title: "拆解观察", description: "理解装配关系" },
  { id: 4, title: "工作原理", description: "了解基本工作原理" },
  { id: 5, title: "知识小结", description: "回顾本节要点" }
];

const partOrder = ["shaft", "terminalBox", "coolingFins", "base"];

const partData = {
  shaft: {
    index: 1,
    title: "输出轴",
    taskLabel: "动力从哪里输出？",
    question: "动力从哪里输出？",
    description: "动力输出端，用于连接负载设备。",
    mentorFeedback: "找到了。这就是输出轴，电动机产生的机械动力最终从这里传递给负载。",
    cardPosition: { left: "13%", top: "49%" },
    hotspotPosition: { left: "31.5%", top: "55.8%" }
  },
  terminalBox: {
    index: 2,
    title: "接线盒",
    taskLabel: "电能从哪里进入？",
    question: "电能从哪里进入？",
    description: "三相电源与电动机绕组的电气连接位置。",
    mentorFeedback: "很好。三相电源就是从接线盒进入电动机内部的。",
    cardPosition: { left: "39.5%", top: "10.8%" },
    hotspotPosition: { left: "52.2%", top: "28.2%" }
  },
  coolingFins: {
    index: 3,
    title: "散热筋",
    taskLabel: "为什么外壳有这么多散热筋？",
    question: "为什么外壳有这么多散热筋？",
    description: "增大机壳散热面积，帮助运行中的电动机散热。",
    mentorFeedback: "注意这些纵向散热筋。电机运行时会产生热量，它们可以增大散热面积。",
    cardPosition: { left: "73.5%", top: "28.8%" },
    hotspotPosition: { left: "74.3%", top: "42.6%" }
  },
  base: {
    index: 4,
    title: "机座",
    taskLabel: "电机是如何固定在设备上的？",
    question: "电机是如何固定在设备上的？",
    description: "用于固定和支撑电动机，保证设备稳定运行。",
    mentorFeedback: "机座负责固定和支撑电动机，是保证设备稳定运行的重要结构。",
    cardPosition: { left: "75.2%", top: "63.2%" },
    hotspotPosition: { left: "66.8%", top: "73.1%" }
  }
};

const mentorContent = {
  waiting: "可以点击画面内的提示，也可以直接点击橙色标记开始观察。",
  ready: "请继续点击其余重点部位，完成整机外观观察。",
  completed: "你已经完成整体观察，下一步可以进入“部件探索”。"
};

const elements = {
  viewerStage: document.getElementById("viewer-stage"),
  hintCard: document.getElementById("hint-card"),
  questionBanner: document.getElementById("question-banner"),
  hotspotLayer: document.getElementById("hotspot-layer"),
  partCard: document.getElementById("part-card"),
  partCardIndex: document.getElementById("part-card-index"),
  partCardTitle: document.getElementById("part-card-title"),
  partCardQuestion: document.getElementById("part-card-question"),
  partCardDesc: document.getElementById("part-card-desc"),
  taskList: document.getElementById("task-list"),
  mentorFeedback: document.getElementById("mentor-feedback"),
  completionCard: document.getElementById("completion-card"),
  completionNextButton: document.getElementById("completion-next-button"),
  mentorProgress: document.getElementById("mentor-progress"),
  mentorProgressTip: document.getElementById("mentor-progress-tip"),
  mentorProgressTrack: document.getElementById("mentor-progress-track"),
  startButton: document.getElementById("start-button"),
  stageTrack: document.getElementById("stage-track"),
  soundToggle: document.getElementById("sound-toggle")
};

document.addEventListener("DOMContentLoaded", init);

function init() {
  renderStageTrack();
  renderTasks();
  renderHotspots();
  bindEvents();
  syncUi();
}

function renderStageTrack() {
  elements.stageTrack.innerHTML = learningStages.map(function (stage) {
    return [
      '<article class="stage-node" data-stage-id="', stage.id, '">',
      '<div class="stage-number">', String(stage.id).padStart(2, "0"), "</div>",
      "<div>",
      '<p class="stage-title">', stage.title, "</p>",
      '<p class="stage-desc">', stage.description, "</p>",
      "</div>",
      "</article>"
    ].join("");
  }).join("");
}

function renderTasks() {
  elements.taskList.innerHTML = partOrder.map(function (partId) {
    const part = partData[partId];
    return [
      '<article class="task-item" data-task-id="', partId, '">',
      '<div class="task-index">', part.index, "</div>",
      "<div>",
      '<p class="task-title">', part.title, "</p>",
      '<p class="task-question">', part.taskLabel, "</p>",
      "</div>",
      '<div class="task-check" aria-hidden="true">✓</div>',
      "</article>"
    ].join("");
  }).join("");
}

function renderHotspots() {
  elements.hotspotLayer.innerHTML = partOrder.map(function (partId) {
    const part = partData[partId];
    return [
      '<button class="hotspot" type="button" data-part-id="', partId, '"',
      ' style="left:', part.hotspotPosition.left, ";top:", part.hotspotPosition.top, ';"',
      ' aria-label="', part.title, '">',
      part.index,
      "</button>"
    ].join("");
  }).join("");
}

function bindEvents() {
  elements.hintCard.addEventListener("click", startObservation);
  elements.startButton.addEventListener("click", handleStartButtonClick);
  elements.completionNextButton.addEventListener("click", enterPartRecognition);
  elements.hotspotLayer.addEventListener("click", handleHotspotClick);
  elements.soundToggle.addEventListener("click", toggleSound);

  document.querySelectorAll("[data-dialog-target]").forEach(function (button) {
    button.addEventListener("click", function () {
      const dialog = document.getElementById(button.dataset.dialogTarget);
      if (dialog && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    });
  });
}

function enterPartRecognition() {
  window.location.href = "../部件探索/index.html";
}

function startObservation() {
  if (!state.started) {
    state.started = true;
    elements.questionBanner.hidden = true;
    updateMentorFeedback(mentorContent.ready);
  }

  syncUi();
}

function handleStartButtonClick() {
  if (isAllObserved()) {
    enterPartRecognition();
    return;
  }

  startObservation();
}

function handleHotspotClick(event) {
  const hotspot = event.target.closest("[data-part-id]");
  if (!hotspot) {
    return;
  }

  if (!state.started) {
    startObservation();
  }

  setActivePart(hotspot.dataset.partId);
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  elements.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
}

function setActivePart(partId) {
  state.activePart = partId;
  state.observedParts[partId] = true;
  updatePartCard(partId);
  updateMentorFeedback(partData[partId].mentorFeedback);
  elements.mentorFeedback.hidden = false;
  syncUi();
}

function updatePartCard(partId) {
  const part = partData[partId];
  elements.partCard.hidden = false;
  elements.partCard.style.left = part.cardPosition.left;
  elements.partCard.style.top = part.cardPosition.top;
  elements.partCardIndex.textContent = String(part.index);
  elements.partCardTitle.textContent = part.title;
  elements.partCardQuestion.textContent = part.question;
  elements.partCardDesc.textContent = part.description;
  elements.partCard.classList.remove("is-visible");

  window.requestAnimationFrame(function () {
    elements.partCard.classList.add("is-visible");
  });
}

function updateMentorFeedback(text) {
  elements.mentorFeedback.textContent = text;
}

function syncUi() {
  syncHotspots();
  syncHighlights();
  syncTasks();
  syncProgress();
  syncButtons();
  syncStageTrack();
  syncSummary();
}

function syncHotspots() {
  elements.hotspotLayer.querySelectorAll("[data-part-id]").forEach(function (button) {
    button.classList.toggle("is-active", button.dataset.partId === state.activePart);
  });
}

function syncHighlights() {
  document.querySelectorAll("[data-highlight]").forEach(function (highlight) {
    highlight.classList.toggle("is-active", highlight.dataset.highlight === state.activePart);
  });
}

function syncTasks() {
  elements.taskList.querySelectorAll("[data-task-id]").forEach(function (task) {
    task.classList.toggle("is-complete", Boolean(state.observedParts[task.dataset.taskId]));
  });
}

function syncProgress() {
  const completed = getCompletedCount();
  elements.mentorProgress.textContent = "已观察 " + completed + " / 4";
  elements.mentorProgressTrack.querySelectorAll("span").forEach(function (segment, index) {
    segment.classList.toggle("is-filled", index < completed);
  });

  if (completed === 0) {
    elements.mentorProgressTip.textContent = state.started ? "观察中" : "未开始";
    return;
  }

  elements.mentorProgressTip.textContent = completed === 4 ? "已完成" : "观察中";
}

function syncButtons() {
  const completed = getCompletedCount();

  if (completed < 4) {
    elements.startButton.textContent = state.started ? "继续观察" : "开始观察";
    elements.startButton.disabled = false;
    elements.startButton.classList.remove("is-disabled");
  } else {
    elements.startButton.textContent = "进入下一步：部件探索";
    elements.startButton.disabled = false;
    elements.startButton.classList.remove("is-disabled");
  }

}

function syncStageTrack() {
  const completed = isAllObserved();

  elements.stageTrack.querySelectorAll("[data-stage-id]").forEach(function (node) {
    const stageId = Number(node.dataset.stageId);
    node.classList.remove("is-active", "is-complete", "is-locked", "is-unlocked");

    if (stageId === 1) {
      node.classList.add(completed ? "is-complete" : "is-active");
      return;
    }

    if (stageId === 2 && completed) {
      node.classList.add(state.currentStep === 2 ? "is-active" : "is-unlocked");
      return;
    }

    node.classList.add("is-locked");
  });
}

function syncSummary() {
  const completed = isAllObserved();
  elements.completionCard.hidden = !completed;
  elements.completionCard.classList.toggle("is-visible", completed);
}

function getCompletedCount() {
  return Object.values(state.observedParts).filter(Boolean).length;
}

function isAllObserved() {
  return getCompletedCount() === partOrder.length;
}
