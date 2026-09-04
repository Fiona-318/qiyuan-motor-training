const state = {
  started: false,
  currentStep: 2,
  activePart: "",
  soundEnabled: true,
  exploredParts: {
    stator: false,
    rotor: false,
    shaft: false,
    bearing: false,
    housing: false,
    fan: false,
    endCover: false,
    terminalBox: false
  }
};

const learningStages = [
  { id: 1, title: "整体认识", description: "观察电动机外观" },
  { id: 2, title: "部件探索", description: "探索各组成部件" },
  { id: 3, title: "装配关系", description: "先看示范，再做练习" },
  { id: 4, title: "工作原理", description: "了解基本工作原理" },
  { id: 5, title: "知识小结", description: "回顾本节要点" }
];

const partOrder = [
  "stator",
  "rotor",
  "shaft",
  "bearing",
  "housing",
  "fan",
  "endCover",
  "terminalBox"
];

const partData = {
  stator: {
    index: 1,
    title: "定子",
    taskLabel: "最重要的静止部件",
    question: "它为什么是让电动机转起来的关键？",
    detailText: "产生旋转磁场，是电动机运转的电磁基础。",
    mentorIntro: "请先找到定子。它是电动机中最重要的静止部件。",
    mentorFeedback: "记住：定子本身不转，但它却是让电动机转起来的关键。",
    cardPlacement: ["right", "top", "bottom", "left"],
    cardOffsetX: 0.333,
    hotspotPosition: { left: "56.2%", top: "59%" },
    focus: { x: "4%", y: "0%", scale: "1.08" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/定子透明底.png",
        className: "overlay-stator",
        style: "left:52.7%;top:55.2%;width:17.2%;"
      }
    ]
  },
  rotor: {
    index: 2,
    title: "转子",
    taskLabel: "真正转动的核心部件",
    question: "真正旋转起来的是谁？",
    detailText: "在旋转磁场作用下旋转，是电动机真正转动的核心部件。",
    mentorIntro: "那么谁真正转动呢？请找到转子。",
    mentorFeedback: "电动机真正旋转的核心部件就是转子。",
    cardPlacement: ["left", "bottom", "top", "right"],
    cardOffsetX: 1,
    cardOffsetY: -1,
    hotspotPosition: { left: "42.8%", top: "60.4%" },
    focus: { x: "11%", y: "2%", scale: "1.12" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/转子透明底.png",
        className: "overlay-rotor",
        style: "left:36.4%;top:58.8%;width:23.4%;"
      }
    ]
  },
  shaft: {
    index: 3,
    title: "转轴",
    taskLabel: "输出机械动力",
    question: "动力如何传递到外部设备？",
    detailText: "负责输出机械动力，把转动传递给外部负载设备。",
    mentorIntro: "转子转动以后，动力如何传递到外部设备？",
    mentorFeedback: "水泵、风机、输送机等设备，都是通过转轴获得动力。",
    cardPlacement: ["bottom", "left", "top", "right"],
    cardOffsetY: -1,
    hotspotPosition: { left: "25.2%", top: "68.5%" },
    focus: { x: "17%", y: "3%", scale: "1.16" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/转轴透明底.png",
        className: "overlay-shaft",
        style: "left:17.4%;top:67%;width:28.6%;"
      }
    ]
  },
  bearing: {
    index: 4,
    title: "轴承",
    taskLabel: "支撑转轴平稳旋转",
    question: "转轴为什么能够平稳旋转？",
    detailText: "支撑转轴并减少摩擦，保证转动平稳顺畅。",
    mentorIntro: "转轴为什么能够平稳旋转？请找到轴承。",
    mentorFeedback: "如果轴承损坏，电机会出现振动、异响甚至卡死。",
    cardPlacement: ["bottom", "right", "left", "top"],
    cardOffsetY: 0.333,
    hotspotPosition: { left: "74.3%", top: "52.8%" },
    focus: { x: "-4%", y: "5%", scale: "1.18" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/轴承透明底.png",
        className: "overlay-bearing-left",
        style: "left:29.2%;top:63.4%;width:7.6%;"
      },
      {
        type: "img",
        src: "../部件透明底图/轴承透明底.png",
        className: "overlay-bearing-right",
        style: "left:72.6%;top:50.3%;width:7.6%;"
      }
    ]
  },
  housing: {
    index: 5,
    title: "机壳",
    taskLabel: "支撑并保护内部结构",
    question: "这些部件由谁来保护？",
    detailText: "承担支撑和保护作用，为内部结构提供机械防护。",
    mentorIntro: "这些部件由谁来保护？请找到机壳。",
    mentorFeedback: "机壳承担支撑和防护作用，也是电动机散热的重要结构基础。",
    cardPlacement: ["bottom", "left", "right", "top"],
    cardOffsetX: 0.5,
    cardOffsetY: -1.5,
    hotspotPosition: { left: "64.5%", top: "42%" },
    focus: { x: "-2%", y: "2%", scale: "1.06" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/机壳透明底.png",
        className: "overlay-housing",
        style: "left:64%;top:53.6%;width:35.5%;"
      }
    ]
  },
  fan: {
    index: 6,
    title: "风扇",
    taskLabel: "强制通风散热",
    question: "电动机运行过程中产生的热量如何排出？",
    detailText: "通过强制通风帮助散热，降低电动机运行温度。",
    mentorIntro: "电动机运行过程中会发热。热量如何排出？请找到风扇。",
    mentorFeedback: "风扇旋转后带动空气流动，帮助机壳散热，避免电机温升过高。",
    cardPlacement: ["left", "bottom", "top", "right"],
    cardOffsetY: -1,
    hotspotPosition: { left: "84.4%", top: "47.8%" },
    focus: { x: "-12%", y: "3%", scale: "1.18" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/风扇透明底.png",
        className: "overlay-fan",
        style: "left:83.3%;top:48.6%;width:15.2%;"
      }
    ]
  },
  endCover: {
    index: 7,
    title: "端盖",
    taskLabel: "固定轴承并保证定位",
    question: "转轴两端为什么不会晃动？",
    detailText: "固定轴承位置，保证转轴在正确位置稳定旋转。",
    mentorIntro: "转轴两端为什么不会晃动？请找到端盖。",
    mentorFeedback: "端盖负责固定轴承位置，保证转轴在正确位置稳定旋转。",
    cardPlacement: ["left", "bottom", "top", "right"],
    cardOffsetX: 0.5,
    cardOffsetY: -1,
    hotspotPosition: { left: "77.8%", top: "38.8%" },
    focus: { x: "-9%", y: "7%", scale: "1.16" },
    overlays: [
      {
        type: "crop",
        src: "../部件透明底图/端盖透明底.png",
        className: "overlay-endcover",
        style: "left:77.2%;top:39.2%;width:19%;"
      }
    ]
  },
  terminalBox: {
    index: 8,
    title: "接线盒",
    taskLabel: "接入三相电源",
    question: "电能从哪里进入电动机？",
    detailText: "接入三相电源，是电能进入电动机内部的入口。",
    mentorIntro: "最后请找到接线盒。",
    mentorFeedback: "电能正是从这里进入电动机内部，然后才会在定子中形成旋转磁场。",
    cardPlacement: ["left", "bottom", "right", "top"],
    cardOffsetY: 0.5,
    hotspotPosition: { left: "56.8%", top: "22.8%" },
    focus: { x: "-2%", y: "11%", scale: "1.14" },
    overlays: [
      {
        type: "img",
        src: "../部件透明底图/接线盒透明底.png",
        className: "overlay-terminalbox",
        style: "left:56.2%;top:20.6%;width:16.2%;"
      }
    ]
  }
};

const mentorContent = {
  opening: "刚才我们观察了电动机的外部结构。现在请思考一个问题：电能进入接线盒以后，是如何最终让转轴旋转起来的？想找到答案，我们需要先认识电动机内部的关键部件。",
  completed: "很好，你已经认识了电动机的主要部件。接下来思考一个问题：定子和转子并没有直接接触，为什么转子仍然能够旋转？下面进入第三步：拆解观察。"
};

const elements = {
  viewerStage: document.getElementById("viewer-stage"),
  hintCard: document.getElementById("hint-card"),
  questionBanner: document.getElementById("question-banner"),
  questionBannerTitle: document.getElementById("question-banner-title"),
  explorationScene: document.getElementById("exploration-scene"),
  hotspotLayer: document.getElementById("hotspot-layer"),
  focusOverlayLayer: document.getElementById("focus-overlay-layer"),
  sceneViewport: document.getElementById("scene-viewport"),
  partCard: document.getElementById("part-card"),
  partCardIndex: document.getElementById("part-card-index"),
  partCardTitle: document.getElementById("part-card-title"),
  partCardQuestion: document.getElementById("part-card-question"),
  partCardDetail: document.getElementById("part-card-detail"),
  taskList: document.getElementById("task-list"),
  mentorSpeechText: document.getElementById("mentor-speech-text"),
  mentorTaskPanel: document.getElementById("mentor-task-panel"),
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
  elements.hintCard.addEventListener("click", startExploration);
  elements.startButton.addEventListener("click", handleStartButtonClick);
  elements.completionNextButton.addEventListener("click", unlockNextStage);
  elements.hotspotLayer.addEventListener("click", handleHotspotClick);
  elements.soundToggle.addEventListener("click", toggleSound);
  window.addEventListener("resize", handleViewportResize);

  document.querySelectorAll("[data-dialog-target]").forEach(function (button) {
    button.addEventListener("click", function () {
      const dialog = document.getElementById(button.dataset.dialogTarget);
      if (dialog && typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    });
  });
}

function startExploration() {
  if (!state.started) {
    state.started = true;
    elements.mentorSpeechText.textContent = mentorContent.opening;
  }

  syncUi();
}

function handleStartButtonClick() {
  startExploration();

  if (isAllExplored()) {
    unlockNextStage();
    return;
  }

  const nextPartId = getNextPartId();
  if (nextPartId) {
    setActivePart(nextPartId);
  }
}

function handleHotspotClick(event) {
  const hotspot = event.target.closest("[data-part-id]");
  if (!hotspot) {
    return;
  }

  if (!state.started) {
    startExploration();
  }

  setActivePart(hotspot.dataset.partId);
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  elements.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
}

function handleViewportResize() {
  if (state.activePart && !elements.partCard.hidden) {
    positionPartCard(partData[state.activePart]);
  }
}

function setActivePart(partId) {
  const part = partData[partId];

  state.activePart = partId;
  state.exploredParts[partId] = true;

  updatePartCard(partId);
  syncUi();
}

function updatePartCard(partId) {
  const part = partData[partId];

  elements.partCard.hidden = false;
  elements.partCardIndex.textContent = String(part.index);
  elements.partCardTitle.textContent = part.title;
  elements.partCardQuestion.textContent = part.question;
  elements.partCardDetail.textContent = part.detailText;
  elements.partCard.classList.remove("is-visible");
  positionPartCard(part);

  window.requestAnimationFrame(function () {
    elements.partCard.classList.add("is-visible");
  });
}

function positionPartCard(part) {
  const sceneRect = elements.explorationScene.getBoundingClientRect();
  elements.partCard.style.left = "0px";
  elements.partCard.style.top = "0px";
  elements.partCard.style.visibility = "hidden";

  const cardWidth = elements.partCard.offsetWidth;
  const cardHeight = elements.partCard.offsetHeight;
  const isDesktopDock = sceneRect.width >= 900;

  if (isDesktopDock) {
    positionPartCardInDock(part, sceneRect, cardWidth, cardHeight);
    return;
  }

  const anchor = getAnchorPoint(part.hotspotPosition, sceneRect);
  const margin = 18;
  const gap = 24;
  const placements = part.cardPlacement || ["right", "left", "top", "bottom"];

  let best = null;

  placements.forEach(function (side, index) {
    const candidate = getCardCandidate(side, anchor, cardWidth, cardHeight, gap);
    const clamped = clampCandidate(candidate, cardWidth, cardHeight, sceneRect, margin);
    const clampPenalty = Math.abs(clamped.x - candidate.x) + Math.abs(clamped.y - candidate.y);
    const score = clampPenalty + index * 12;

    if (!best || score < best.score) {
      best = { x: clamped.x, y: clamped.y, score: score };
    }
  });

  const offsetX = (part.cardOffsetX || 0) * cardWidth;
  const offsetY = (part.cardOffsetY || 0) * cardHeight;
  const offsetCandidate = {
    x: best.x + offsetX,
    y: best.y + offsetY
  };
  const offsetClamped = clampCandidate(offsetCandidate, cardWidth, cardHeight, sceneRect, margin);

  elements.partCard.style.left = offsetClamped.x + "px";
  elements.partCard.style.top = offsetClamped.y + "px";
  elements.partCard.style.visibility = "";
}

function positionPartCardInDock(part, sceneRect, cardWidth, cardHeight) {
  const questionRect = elements.questionBanner.getBoundingClientRect();
  const hintRect = elements.hintCard.getBoundingClientRect();
  const questionTop = questionRect.top - sceneRect.top;
  const hintBottom = hintRect.bottom - sceneRect.top;
  const margin = 18;
  const baseLeft = 42;
  const maxTop = sceneRect.height - cardHeight - margin;
  const minTop = hintBottom + 22;
  const preferredTop = questionTop - cardHeight - 18;
  const baseTop = Math.min(Math.max(preferredTop, minTop), maxTop);
  const offsetLeft = baseLeft + (part.cardOffsetX || 0) * cardWidth;
  const offsetTop = baseTop + (part.cardOffsetY || 0) * cardHeight;
  const maxLeft = sceneRect.width - cardWidth - margin;
  const left = Math.min(Math.max(offsetLeft, margin), maxLeft);
  const top = Math.min(Math.max(offsetTop, margin), maxTop);

  elements.partCard.style.left = left + "px";
  elements.partCard.style.top = top + "px";
  elements.partCard.style.visibility = "";
}

function getAnchorPoint(hotspotPosition, sceneRect) {
  return {
    x: sceneRect.width * parseFloat(hotspotPosition.left) / 100,
    y: sceneRect.height * parseFloat(hotspotPosition.top) / 100
  };
}

function getCardCandidate(side, anchor, cardWidth, cardHeight, gap) {
  if (side === "left") {
    return { x: anchor.x - cardWidth - gap, y: anchor.y - cardHeight / 2 };
  }

  if (side === "top") {
    return { x: anchor.x - cardWidth / 2, y: anchor.y - cardHeight - gap };
  }

  if (side === "bottom") {
    return { x: anchor.x - cardWidth / 2, y: anchor.y + gap };
  }

  return { x: anchor.x + gap, y: anchor.y - cardHeight / 2 };
}

function clampCandidate(candidate, cardWidth, cardHeight, sceneRect, margin) {
  return {
    x: Math.min(Math.max(candidate.x, margin), sceneRect.width - cardWidth - margin),
    y: Math.min(Math.max(candidate.y, margin), sceneRect.height - cardHeight - margin)
  };
}

function unlockNextStage() {
  window.location.href = "../结构拆解-装配关系/装配视频/index.html";
}

function syncUi() {
  syncHotspots();
  syncFocusOverlay();
  syncTasks();
  syncProgress();
  syncButtons();
  syncStageTrack();
  syncGuidance();
  syncSummary();
}

function syncHotspots() {
  const nextPartId = getNextPartId();

  elements.hotspotLayer.querySelectorAll("[data-part-id]").forEach(function (button) {
    const partId = button.dataset.partId;
    button.classList.toggle("is-active", partId === state.activePart);
    button.classList.toggle("is-complete", Boolean(state.exploredParts[partId]));
    button.classList.toggle("is-recommended", state.started && partId === nextPartId);
  });
}

function syncFocusOverlay() {
  const part = partData[state.activePart];

  if (!part) {
    elements.focusOverlayLayer.innerHTML = "";
    elements.sceneViewport.style.setProperty("--focus-x", "0%");
    elements.sceneViewport.style.setProperty("--focus-y", "0%");
    elements.sceneViewport.style.setProperty("--focus-scale", "1");
    elements.sceneViewport.classList.remove("is-focused");
    return;
  }

  elements.sceneViewport.classList.add("is-focused");
  elements.sceneViewport.style.setProperty("--focus-x", part.focus.x);
  elements.sceneViewport.style.setProperty("--focus-y", part.focus.y);
  elements.sceneViewport.style.setProperty("--focus-scale", part.focus.scale);

  elements.focusOverlayLayer.innerHTML = part.overlays.map(function (overlay) {
    if (overlay.type === "crop") {
      return [
        '<span class="focus-piece focus-piece--crop ', overlay.className, '"',
        ' style="', overlay.style, 'background-image:url(&quot;', overlay.src, '&quot;);"></span>'
      ].join("");
    }

    return [
      '<img class="focus-piece ', overlay.className, '"',
      ' style="', overlay.style, '" src="', overlay.src, '" alt="">'
    ].join("");
  }).join("");
}

function syncTasks() {
  const nextPartId = getNextPartId();

  elements.taskList.querySelectorAll("[data-task-id]").forEach(function (task) {
    const partId = task.dataset.taskId;
    task.classList.toggle("is-complete", Boolean(state.exploredParts[partId]));
    task.classList.toggle("is-current", state.started && partId === nextPartId);
  });
}

function syncProgress() {
  const completed = getCompletedCount();
  elements.mentorProgress.textContent = "已认识 " + completed + " / 8";
  elements.mentorProgressTrack.querySelectorAll("span").forEach(function (segment, index) {
    segment.classList.toggle("is-filled", index < completed);
  });

  if (!state.started) {
    elements.mentorProgressTip.textContent = "未开始";
    return;
  }

  if (completed === 8) {
    elements.mentorProgressTip.textContent = "已完成";
    return;
  }

  const activeTitle = state.activePart ? partData[state.activePart].title : partData[getNextPartId()].title;
  elements.mentorProgressTip.textContent = "当前聚焦：" + activeTitle;
}

function syncButtons() {
  const completed = getCompletedCount();

  if (completed < 8) {
    elements.startButton.textContent = state.started ? "继续探索" : "开始探索";
    return;
  }

  elements.startButton.textContent = "进入下一步";
}

function syncStageTrack() {
  const completed = isAllExplored();

  elements.stageTrack.querySelectorAll("[data-stage-id]").forEach(function (node) {
    const stageId = Number(node.dataset.stageId);
    node.classList.remove("is-active", "is-complete", "is-locked", "is-unlocked");

    if (stageId === 1) {
      node.classList.add("is-complete");
      return;
    }

    if (stageId === 2) {
      if (completed && state.currentStep === 3) {
        node.classList.add("is-complete");
      } else {
        node.classList.add("is-active");
      }
      return;
    }

    if (stageId === 3) {
      if (completed) {
        node.classList.add(state.currentStep === 3 ? "is-active" : "is-unlocked");
      } else {
        node.classList.add("is-locked");
      }
      return;
    }

    node.classList.add("is-locked");
  });
}

function syncGuidance() {
  if (isAllExplored()) {
    elements.mentorSpeechText.textContent = mentorContent.completed;
    elements.questionBannerTitle.textContent = "定子和转子之间并没有直接接触，为什么转子仍然能够旋转？";
    return;
  }

  const activePart = partData[state.activePart];

  if (!state.started) {
    elements.mentorSpeechText.textContent = mentorContent.opening;
    elements.questionBannerTitle.textContent = "电能进入接线盒以后，是如何最终让转轴旋转起来的？";
    return;
  }

  if (activePart) {
    elements.mentorSpeechText.textContent = activePart.mentorFeedback;
    elements.questionBannerTitle.textContent = activePart.question;
    return;
  }

  elements.questionBannerTitle.textContent = "请点击当前要探索的部件。";
}

function syncSummary() {
  const completed = isAllExplored();
  elements.completionCard.hidden = !completed;
  elements.completionCard.classList.toggle("is-visible", completed);
}

function getNextPartId() {
  return partOrder.find(function (partId) {
    return !state.exploredParts[partId];
  }) || "";
}

function getCompletedCount() {
  return Object.values(state.exploredParts).filter(Boolean).length;
}

function isAllExplored() {
  return getCompletedCount() === partOrder.length;
}
