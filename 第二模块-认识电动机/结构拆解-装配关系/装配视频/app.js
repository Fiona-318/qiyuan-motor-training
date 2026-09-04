const learningStages = [
  { id: 1, title: "整体认识", description: "观察电动机外观" },
  { id: 2, title: "部件探索", description: "探索各组成部件" },
  { id: 3, title: "装配关系", description: "先看示范，再做练习" },
  { id: 4, title: "工作原理", description: "了解基本工作原理" },
  { id: 5, title: "知识小结", description: "回顾本节要点" }
];

const elements = {
  video: document.getElementById("assembly-lesson-video"),
  lessonState: document.getElementById("lesson-state"),
  progressLabel: document.getElementById("progress-label"),
  timeLabel: document.getElementById("time-label"),
  progressFill: document.getElementById("watch-progress-fill"),
  watchControl: document.getElementById("watch-control"),
  mentorProgress: document.getElementById("mentor-progress"),
  mentorProgressTip: document.getElementById("mentor-progress-tip"),
  mentorSpeech: document.getElementById("mentor-speech"),
  nextCard: document.getElementById("lesson-next-card"),
  nextLock: document.getElementById("next-lock"),
  nextTitle: document.getElementById("next-title"),
  nextCopy: document.getElementById("next-copy"),
  enterAssembly: document.getElementById("enter-assembly"),
  soundToggle: document.getElementById("sound-toggle"),
  stageTrack: document.getElementById("stage-track")
};

let completed = readCompletion();

init();

function init() {
  renderStages();
  bindEvents();
  if (completed) unlockAssembly();
  syncProgress();
}

function bindEvents() {
  elements.video.addEventListener("loadedmetadata", syncProgress);
  elements.video.addEventListener("durationchange", syncProgress);
  elements.video.addEventListener("timeupdate", () => {
    syncProgress();
    if (elements.video.duration && elements.video.currentTime >= elements.video.duration - .2) completeLesson();
  });
  elements.video.addEventListener("play", syncPlaybackState);
  elements.video.addEventListener("pause", syncPlaybackState);
  elements.video.addEventListener("ended", completeLesson);
  elements.video.addEventListener("error", handleVideoError);
  elements.watchControl.addEventListener("click", togglePlayback);
  elements.enterAssembly.addEventListener("click", enterAssembly);
  elements.soundToggle.addEventListener("click", toggleSound);
  elements.stageTrack.addEventListener("click", handleStageNavigation);
  document.querySelectorAll("[data-dialog-target]").forEach((button) => button.addEventListener("click", () => {
    const dialog = document.getElementById(button.dataset.dialogTarget);
    if (dialog?.showModal) dialog.showModal();
  }));
}

function renderStages() {
  elements.stageTrack.innerHTML = learningStages.map((stage) => `<article class="stage-node ${stage.id < 3 ? "is-complete" : stage.id === 3 ? "is-active" : "is-locked"}" data-stage-id="${stage.id}"><div class="stage-number">${String(stage.id).padStart(2, "0")}</div><div><p class="stage-title">${stage.title}</p><p class="stage-desc">${stage.description}</p></div></article>`).join("");
}

function togglePlayback() {
  if (elements.video.paused) elements.video.play().catch(handlePlayFailure);
  else elements.video.pause();
}

function syncPlaybackState() {
  if (completed) return;
  const playing = !elements.video.paused;
  elements.watchControl.textContent = playing ? "暂停观看" : elements.video.currentTime > 0 ? "继续观看" : "开始观看";
  elements.lessonState.className = `lesson-state${playing ? " is-watching" : ""}`;
  elements.lessonState.querySelector("strong").textContent = playing ? "正在观看" : elements.video.currentTime > 0 ? "已暂停" : "等待观看";
  elements.mentorProgressTip.textContent = playing ? "请留意装配顺序" : "完成后解锁练习";
}

function syncProgress() {
  const duration = Number.isFinite(elements.video.duration) ? elements.video.duration : 0;
  const current = Math.min(elements.video.currentTime || 0, duration || Infinity);
  const percent = duration ? Math.min(100, Math.round(current / duration * 100)) : 0;
  elements.progressFill.style.width = `${percent}%`;
  elements.progressLabel.textContent = `观看进度 ${completed ? 100 : percent}%`;
  elements.timeLabel.textContent = `${formatTime(current)} / ${duration ? formatTime(duration) : "--:--"}`;
  if (!completed) elements.mentorProgress.textContent = percent ? `已观看 ${percent}%` : "未开始";
}

function completeLesson() {
  if (completed) return;
  completed = true;
  writeCompletion();
  unlockAssembly();
  syncProgress();
}

function unlockAssembly() {
  elements.nextCard.classList.add("is-unlocked");
  elements.nextLock.textContent = "✓";
  elements.nextTitle.textContent = "装配练习已解锁";
  elements.nextCopy.textContent = "现在请按刚才观察到的顺序完成装配。";
  elements.enterAssembly.disabled = false;
  elements.lessonState.className = "lesson-state is-complete";
  elements.lessonState.querySelector("strong").textContent = "观看完成";
  elements.watchControl.textContent = "重新观看";
  elements.mentorProgress.textContent = "已观看 100%";
  elements.mentorProgressTip.textContent = "装配练习已解锁";
  elements.mentorSpeech.textContent = "示范观看完成。接下来请按照“定子坐、转子钻、轴承扶、端盖关、风扇装、风罩扣”的顺序亲自完成装配。";
}

function enterAssembly() {
  if (!completed) return;
  window.location.href = "../index.html";
}

function toggleSound() {
  elements.video.muted = !elements.video.muted;
  elements.soundToggle.setAttribute("aria-pressed", String(!elements.video.muted));
}

function handleVideoError() {
  elements.lessonState.querySelector("strong").textContent = "视频加载失败";
  elements.mentorSpeech.textContent = "装配示范视频暂时无法读取，请检查“装配视频-1.mp4”是否仍在当前文件夹中。";
  elements.watchControl.disabled = true;
  elements.watchControl.textContent = "无法播放";
}

function handlePlayFailure() {
  elements.lessonState.querySelector("strong").textContent = "请点击视频播放";
}

function handleStageNavigation(event) {
  const node = event.target.closest("[data-stage-id]");
  if (!node) return;
  const id = Number(node.dataset.stageId);
  if (id === 1) window.location.href = "../../整机认知-整机观察/index.html";
  if (id === 2) window.location.href = "../../部件探索/index.html";
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "--:--";
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function readCompletion() {
  try { return sessionStorage.getItem("motorAssemblyVideoCompleted") === "true"; }
  catch (error) { return false; }
}

function writeCompletion() {
  try { sessionStorage.setItem("motorAssemblyVideoCompleted", "true"); }
  catch (error) { /* The current browser may block session storage. */ }
}
