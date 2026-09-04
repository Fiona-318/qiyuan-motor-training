(function () {
  "use strict";

  /* 下面这组常量是最适合后续微调镜头节奏的位置。 */
  const TOTAL_DURATION = 45000;
  const CAPTION_FADE_MS = 520;
  const DEFAULT_ENTER_FADE_MS = 1500;
  const DEFAULT_EXIT_FADE_MS = 1200;
  const CAPTION_SAFE_WIDTH = 0.92;
  const BGM_TARGET_VOLUME = 0.34;
  const BGM_FADE_IN_MS = 2400;
  const BGM_FADE_OUT_MS = 1600;
  const STORAGE_KEYS = {
    music: "qiyuanSceneMusicEnabled",
    sfx: "qiyuanSceneSfxEnabled"
  };

  /* 所有镜头都集中在这里，后续修改字幕和顺序时主要改这个数组。 */
  const scenes = [
    {
      id: "aerial",
      image: "assets/images/01-aerial.jpg",
      duration: 7000,
      startDelay: 800,
      motion: {
        fromTransform: "scale(1) translate3d(0%, 0%, 0)",
        toTransform: "scale(1.06) translate3d(-1.4%, -0.9%, 0)",
        fromFilter: "brightness(0.88)",
        toFilter: "brightness(1)"
      },
      events: [
        {
          type: "location",
          at: 1500,
          duration: 2000,
          cn: "中国 · 启源智能驱动装备制造基地",
          en: "QIYUAN INTELLIGENT DRIVE EQUIPMENT MANUFACTURING BASE"
        },
        {
          type: "subtitle",
          at: 4000,
          duration: 2300,
          cn: "今天，是你来到启源基地实习的第一天。",
          en: "Today is your first day as an intern at Qiyuan Base."
        }
      ]
    },
    {
      id: "main-road",
      image: "assets/images/02-main-road.jpg",
      duration: 6000,
      motion: {
        fromTransform: "scale(1.03) translate3d(0%, 0%, 0)",
        toTransform: "scale(1.08) translate3d(0%, -0.8%, 0)",
        fromFilter: "brightness(0.94)",
        toFilter: "brightness(1)"
      },
      events: [
        {
          type: "subtitle",
          at: 1200,
          duration: 2000,
          cn: "这里有数十条自动化生产线，\n以及大量风机、水泵、输送设备和智能制造装备。",
          en: ""
        },
        {
          type: "subtitle",
          at: 3800,
          duration: 1800,
          cn: "而让这些设备持续运转的，\n是遍布厂区的工业驱动系统。",
          en: ""
        }
      ]
    },
    {
      id: "gate-intro",
      image: "assets/images/03-gate.jpg",
      duration: 5000,
      motion: {
        fromTransform: "scale(1.04) translate3d(0%, -1%, 0)",
        toTransform: "scale(1) translate3d(0%, 0%, 0)",
        fromFilter: "brightness(0.93)",
        toFilter: "brightness(1)"
      },
      events: [
        {
          type: "subtitle",
          at: 1100,
          duration: 1800,
          cn: "你的岗位：\n设备运维实习工程师",
          en: "EQUIPMENT MAINTENANCE INTERN"
        },
        {
          type: "subtitle",
          at: 3200,
          duration: 1400,
          cn: "今天先熟悉基地环境，\n跟随导师完成入厂安全确认与区域导览。",
          en: ""
        }
      ]
    },
    {
      id: "workshop",
      image: "assets/images/04-workshop.jpg",
      duration: 6000,
      motion: {
        fromTransform: "scale(1.03) translate3d(0%, 1.2%, 0)",
        toTransform: "scale(1.08) translate3d(0%, -1.2%, 0)",
        fromFilter: "brightness(0.92)",
        toFilter: "brightness(1)"
      },
      outgoing: {
        duration: 1600,
        toTransform: "scale(1.1) translate3d(0%, 0%, 0)",
        toFilter: "blur(5px) brightness(0.82)",
        exitOpacity: 0
      },
      events: [
        {
          type: "subtitle",
          at: 1200,
          duration: 1800,
          cn: "机械臂精准作业，\n输送线持续运行。",
          en: ""
        },
        {
          type: "subtitle",
          at: 3600,
          duration: 1700,
          cn: "生产设备按照既定节拍协同工作。",
          en: ""
        }
      ]
    },
    {
      id: "workshop-detail",
      image: "assets/images/05-workshop-detail.jpg",
      duration: 5000,
      motion: {
        fromTransform: "scale(1.02) translate3d(-1.2%, 0%, 0)",
        toTransform: "scale(1.03) translate3d(1.4%, 0%, 0)",
        fromFilter: "brightness(0.94)",
        toFilter: "brightness(0.85)"
      },
      events: [
        {
          type: "subtitle",
          at: 1000,
          duration: 1300,
          cn: "你看到的是一座智能工厂。",
          en: ""
        },
        {
          type: "subtitle",
          at: 2600,
          duration: 1800,
          cn: "但真正让这些机器“动起来”的，\n藏在设备内部。",
          en: ""
        }
      ]
    },
    {
      id: "motor-application",
      image: "assets/images/06-motor-application.jpg",
      duration: 6000,
      motion: {
        fromTransform: "scale(1.02) translate3d(0%, 0%, 0)",
        toTransform: "scale(1.09) translate3d(-0.8%, -0.8%, 0)",
        fromFilter: "brightness(0.88)",
        toFilter: "brightness(1)"
      },
      events: [
        {
          type: "subtitle",
          at: 700,
          duration: 800,
          cn: "风机需要它。",
          en: ""
        },
        {
          type: "subtitle",
          at: 1600,
          duration: 800,
          cn: "水泵需要它。",
          en: ""
        },
        {
          type: "subtitle",
          at: 2500,
          duration: 800,
          cn: "输送机需要它。",
          en: ""
        },
        {
          type: "subtitle",
          at: 3400,
          duration: 1000,
          cn: "生产设备同样离不开它。",
          en: ""
        },
        {
          type: "theme",
          at: 4400,
          duration: 1500,
          cn: "三相异步电动机",
          en: "THREE-PHASE INDUCTION MOTOR"
        }
      ]
    },
    {
      id: "power-center",
      image: "assets/images/07-power-center.jpg",
      duration: 5000,
      motion: {
        fromTransform: "scale(1.02) translate3d(0%, 0%, 0)",
        toTransform: "scale(1.07) translate3d(-0.8%, -0.5%, 0)",
        fromFilter: "brightness(0.9)",
        toFilter: "brightness(1)"
      },
      events: [
        {
          type: "subtitle",
          at: 900,
          duration: 1800,
          cn: "在启源基地，\n三相异步电动机承担着大量核心驱动任务。",
          en: ""
        },
        {
          type: "subtitle",
          at: 3100,
          duration: 1600,
          cn: "了解它、正确使用它、判断它的运行状态，\n是设备运维工程师的重要岗位能力。",
          en: ""
        }
      ]
    },
    {
      id: "gate-return",
      image: "assets/images/03-gate.jpg",
      duration: 5000,
      motion: {
        fromTransform: "scale(1.03) translate3d(0%, 0%, 0)",
        toTransform: "scale(1) translate3d(0%, 0%, 0)",
        fromFilter: "brightness(0.92)",
        toFilter: "brightness(1)"
      },
      events: [
        {
          type: "subtitle",
          at: 1000,
          duration: 1700,
          cn: "现在，\n属于你的第一次岗位实习即将开始。",
          en: ""
        },
        {
          type: "subtitle",
          at: 3200,
          duration: 900,
          cn: "准备好了吗？",
          en: ""
        }
      ]
    }
  ];

  const elements = {
    loading: document.getElementById("loading-screen"),
    startScreen: document.getElementById("start-screen"),
    startTrigger: document.getElementById("start-trigger"),
    bgmAudio: document.getElementById("bgm-audio"),
    sfxAudio: document.getElementById("sfx-audio"),
    musicButton: document.getElementById("music-button"),
    sfxButton: document.getElementById("sfx-button"),
    skipButton: document.getElementById("skip-button"),
    enterButton: document.getElementById("enter-button"),
    progressFill: document.getElementById("progress-fill"),
    finalPanel: document.getElementById("final-panel"),
    layers: [
      document.getElementById("layer-a"),
      document.getElementById("layer-b")
    ],
    captions: {
      location: document.getElementById("location-caption"),
      subtitle: document.getElementById("subtitle-caption"),
      theme: document.getElementById("theme-caption")
    }
  };

  const state = {
    activeLayerIndex: 0,
    runToken: 0,
    progressRequestId: 0,
    bgmFadeRequestId: 0,
    progressStartedAt: 0,
    pendingWaits: new Set(),
    isFinished: false,
    musicEnabled: readStoredSwitch(STORAGE_KEYS.music, true),
    musicAvailable: true,
    waitingForMusicRetry: false,
    hasStarted: false,
    sfxEnabled: readStoredSwitch(STORAGE_KEYS.sfx, true),
    sfxAvailable: true
  };

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    bindEvents();
    setupBackgroundMusic();
    setupClickSound();
    updateMusicButton();
    updateSfxButton();

    try {
      await preloadImages();
      hideLoading();
      showStartScreen();
    } catch (error) {
      console.error("Opening playback failed:", error);
      showFinalState();
    }
  }

  function bindEvents() {
    document.addEventListener("pointerdown", handlePointerSound, true);
    elements.skipButton.addEventListener("click", skipOpening);
    elements.musicButton.addEventListener("click", toggleBackgroundMusic);
    elements.sfxButton.addEventListener("click", toggleClickSound);
    elements.startTrigger.addEventListener("click", startOpeningSequence);
    elements.enterButton.addEventListener("click", function () {
      window.location.href = "identity.html";
    });
  }

  async function startOpeningSequence() {
    if (state.hasStarted) {
      return;
    }

    state.hasStarted = true;
    hideStartScreen();
    startProgress();
    void startBackgroundMusic();
    await playOpening();
  }

  function setupBackgroundMusic() {
    const audio = elements.bgmAudio;

    audio.volume = 0;
    audio.muted = true;
    audio.addEventListener("error", function () {
      state.musicAvailable = false;
      state.musicEnabled = false;
      updateMusicButton();
    });
  }

  function setupClickSound() {
    const audio = elements.sfxAudio;

    audio.volume = 0.58;
    audio.addEventListener("error", function () {
      state.sfxAvailable = false;
      state.sfxEnabled = false;
      updateSfxButton();
    });
  }

  async function startBackgroundMusic() {
    if (!state.musicEnabled || !state.musicAvailable) {
      return;
    }

    const audio = elements.bgmAudio;

    state.waitingForMusicRetry = false;
    cancelAnimationFrame(state.bgmFadeRequestId);
    audio.volume = 0;
    audio.muted = true;

    try {
      await audio.play();
      audio.muted = false;
      fadeAudioTo(BGM_TARGET_VOLUME, BGM_FADE_IN_MS);
    } catch (error) {
      state.waitingForMusicRetry = true;
      audio.muted = false;
      audio.volume = 0;
      registerMusicRetry();
      updateMusicButton();
    }
  }

  function handlePointerSound(event) {
    if (event.button !== 0) {
      return;
    }

    if (event.pointerType && event.pointerType !== "mouse") {
      return;
    }

    playClickSound(false);
  }

  function stopBackgroundMusic(withFade) {
    const audio = elements.bgmAudio;

    if (audio.paused) {
      audio.volume = 0;
      audio.currentTime = 0;
      return;
    }

    if (!withFade) {
      cancelAnimationFrame(state.bgmFadeRequestId);
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
      state.waitingForMusicRetry = false;
      return;
    }

    fadeAudioTo(0, BGM_FADE_OUT_MS, function () {
      audio.pause();
      audio.currentTime = 0;
      state.waitingForMusicRetry = false;
    });
  }

  function toggleBackgroundMusic() {
    if (!state.musicAvailable) {
      return;
    }

    state.musicEnabled = !state.musicEnabled;
    localStorage.setItem(STORAGE_KEYS.music, String(state.musicEnabled));
    updateMusicButton();

    if (state.musicEnabled) {
      void startBackgroundMusic();
      return;
    }

    stopBackgroundMusic(true);
  }

  function toggleClickSound() {
    if (!state.sfxAvailable) {
      return;
    }

    const nextEnabled = !state.sfxEnabled;
    state.sfxEnabled = nextEnabled;
    localStorage.setItem(STORAGE_KEYS.sfx, String(nextEnabled));
    updateSfxButton();

    if (nextEnabled) {
      playClickSound(true);
    }
  }

  function registerMusicRetry() {
    if (!state.waitingForMusicRetry) {
      return;
    }

    const retry = function () {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);

      if (state.musicEnabled && state.waitingForMusicRetry && !state.isFinished) {
        void startBackgroundMusic();
      }
    };

    window.addEventListener("pointerdown", retry, { once: true });
    window.addEventListener("keydown", retry, { once: true });
  }

  function updateMusicButton() {
    const isOn = state.musicEnabled && state.musicAvailable;
    elements.musicButton.classList.toggle("is-off", !isOn);
    elements.musicButton.setAttribute("aria-label", isOn ? "关闭背景音乐" : "打开背景音乐");
  }

  function updateSfxButton() {
    const isOn = state.sfxEnabled && state.sfxAvailable;
    elements.sfxButton.classList.toggle("is-off", !isOn);
    elements.sfxButton.setAttribute("aria-label", isOn ? "关闭点击音效" : "打开点击音效");
  }

  function playClickSound(forcePlay) {
    if (!state.sfxAvailable) {
      return;
    }

    if (!forcePlay && !state.sfxEnabled) {
      return;
    }

    const audio = elements.sfxAudio;

    try {
      audio.currentTime = 0;
      void audio.play().catch(function () {
        return false;
      });
    } catch (error) {
      return;
    }
  }

  function fadeAudioTo(targetVolume, duration, onComplete) {
    const audio = elements.bgmAudio;
    const startVolume = audio.volume;
    const startedAt = performance.now();

    cancelAnimationFrame(state.bgmFadeRequestId);

    const tick = function (now) {
      const progress = duration <= 0 ? 1 : Math.min((now - startedAt) / duration, 1);
      audio.volume = startVolume + (targetVolume - startVolume) * progress;

      if (progress < 1) {
        state.bgmFadeRequestId = requestAnimationFrame(tick);
        return;
      }

      audio.volume = targetVolume;

      if (typeof onComplete === "function") {
        onComplete();
      }
    };

    state.bgmFadeRequestId = requestAnimationFrame(tick);
  }

  function preloadImages() {
    const imageList = [...new Set(scenes.map(function (scene) {
      return scene.image;
    }))];

    return Promise.all(imageList.map(function (source) {
      return new Promise(function (resolve, reject) {
        const image = new Image();
        image.onload = resolve;
        image.onerror = function () {
          reject(new Error("图片加载失败：" + source));
        };
        image.src = source;
      });
    }));
  }

  async function playOpening() {
    state.runToken += 1;
    const token = state.runToken;

    for (const scene of scenes) {
      const shouldContinue = await playScene(scene, token);

      if (!shouldContinue || token !== state.runToken) {
        return;
      }
    }

    showFinalState();
  }

  async function playScene(scene, token) {
    scheduleSceneEvents(scene, token);

    if (scene.startDelay) {
      const canContinue = await wait(scene.startDelay, token);

      if (!canContinue) {
        return false;
      }
    }

    applyScene(scene);

    return wait(scene.duration - (scene.startDelay || 0), token);
  }

  function scheduleSceneEvents(scene, token) {
    scene.events.forEach(function (event) {
      void playSceneEvent(event, token);
    });
  }

  async function playSceneEvent(event, token) {
    const canShow = await wait(event.at, token);

    if (!canShow || token !== state.runToken) {
      return;
    }

    const block = elements.captions[event.type];
    fillCaption(block, event);
    block.classList.add("is-visible");

    const canHide = await wait(event.duration, token);

    if (!canHide || token !== state.runToken) {
      return;
    }

    block.classList.remove("is-visible");
  }

  function applyScene(scene) {
    const nextIndex = state.activeLayerIndex === 0 ? 1 : 0;
    const incomingLayer = elements.layers[nextIndex];
    const outgoingLayer = elements.layers[state.activeLayerIndex];
    const incomingImage = incomingLayer.querySelector("img");
    const outgoingImage = outgoingLayer.querySelector("img");
    const visibleDuration = Math.max(scene.duration - (scene.startDelay || 0), 1000);
    const enterFade = scene.enterFade || DEFAULT_ENTER_FADE_MS;
    const exitFade = (scene.outgoing && scene.outgoing.duration) || DEFAULT_EXIT_FADE_MS;

    incomingImage.src = scene.image;
    incomingImage.alt = "";

    resetLayer(incomingLayer, incomingImage);
    incomingImage.style.transform = scene.motion.fromTransform;
    incomingImage.style.filter = scene.motion.fromFilter;
    incomingLayer.style.opacity = "0";

    void incomingLayer.offsetWidth;

    requestAnimationFrame(function () {
      incomingLayer.style.transition = "opacity " + enterFade + "ms ease";
      incomingImage.style.transition =
        "transform " + visibleDuration + "ms linear, filter " + visibleDuration + "ms linear";
      incomingLayer.style.opacity = "1";
      incomingImage.style.transform = scene.motion.toTransform;
      incomingImage.style.filter = scene.motion.toFilter;

      if (outgoingImage.src) {
        if (scene.outgoing) {
          outgoingLayer.style.transition = "opacity " + scene.outgoing.duration + "ms ease";
          outgoingImage.style.transition =
            "transform " + scene.outgoing.duration + "ms ease, filter " + scene.outgoing.duration + "ms ease";
          outgoingLayer.style.opacity = String(
            typeof scene.outgoing.exitOpacity === "number" ? scene.outgoing.exitOpacity : 0
          );
          outgoingImage.style.transform = scene.outgoing.toTransform;
          outgoingImage.style.filter = scene.outgoing.toFilter;
        } else {
          outgoingLayer.style.transition = "opacity " + exitFade + "ms ease";
          outgoingLayer.style.opacity = "0";
        }
      }
    });

    incomingLayer.classList.add("is-active");
    outgoingLayer.classList.remove("is-active");
    state.activeLayerIndex = nextIndex;
  }

  function resetLayer(layer, image) {
    layer.style.transition = "none";
    layer.style.opacity = "0";
    image.style.transition = "none";
    image.style.transform = "scale(1)";
    image.style.filter = "none";
  }

  function fillCaption(block, event) {
    const chinese = block.querySelector(".caption-cn");
    const english = block.querySelector(".caption-en");

    chinese.textContent = event.cn || "";
    english.textContent = event.en || "";
    english.style.display = event.en ? "block" : "none";
    fitCaptionToSingleLine(block, chinese, english, event.type === "theme");
  }

  /* 根据当前屏幕宽度把字幕限制在一行内，避免自动换行。 */
  function fitCaptionToSingleLine(block, chinese, english, isTheme) {
    resetCaptionScale(chinese);
    resetCaptionScale(english);

    const blockWidth = Math.max(block.clientWidth * CAPTION_SAFE_WIDTH, 240);
    shrinkTextToWidth(chinese, blockWidth, isTheme ? 0.72 : 0.78);

    if (english.style.display !== "none") {
      shrinkTextToWidth(english, blockWidth, 0.82);
    }
  }

  function shrinkTextToWidth(element, maxWidth, minScale) {
    if (!element.textContent) {
      return;
    }

    const textWidth = element.scrollWidth;

    if (textWidth <= maxWidth || textWidth === 0) {
      return;
    }

    const scale = Math.max(maxWidth / textWidth, minScale);
    element.style.transform = "scale(" + scale.toFixed(3) + ")";
  }

  function resetCaptionScale(element) {
    element.style.transform = "scale(1)";
    element.style.transformOrigin = "center center";
  }

  function hideLoading() {
    elements.loading.classList.add("is-hidden");
  }

  function showStartScreen() {
    elements.startScreen.classList.add("is-visible");
  }

  function hideStartScreen() {
    elements.startScreen.classList.remove("is-visible");
    elements.startScreen.classList.add("is-hidden");
  }

  function startProgress() {
    state.progressStartedAt = performance.now();

    const tick = function (now) {
      const progress = Math.min((now - state.progressStartedAt) / TOTAL_DURATION, 1);
      elements.progressFill.style.width = (progress * 100).toFixed(3) + "%";

      if (progress < 1 && !state.isFinished) {
        state.progressRequestId = requestAnimationFrame(tick);
      }
    };

    state.progressRequestId = requestAnimationFrame(tick);
  }

  function stopProgress(forceComplete) {
    cancelAnimationFrame(state.progressRequestId);

    if (forceComplete) {
      elements.progressFill.style.width = "100%";
    }
  }

  function skipOpening() {
    if (state.isFinished) {
      return;
    }

    state.hasStarted = true;
    state.runToken += 1;
    clearPendingWaits();
    hideAllCaptions();
    hideStartScreen();
    stopBackgroundMusic(true);
    showFinalState();
  }

  function showFinalState() {
    if (state.isFinished) {
      return;
    }

    state.isFinished = true;
    stopProgress(true);
    hideAllCaptions();
    elements.skipButton.classList.add("is-hidden");
    elements.musicButton.classList.add("is-hidden");
    elements.sfxButton.classList.add("is-hidden");
    hideStartScreen();
    stopBackgroundMusic(true);
    renderStaticFinalGate();
    elements.finalPanel.classList.add("is-visible");
  }

  function renderStaticFinalGate() {
    const layer = elements.layers[state.activeLayerIndex];
    const otherLayer = elements.layers[state.activeLayerIndex === 0 ? 1 : 0];
    const image = layer.querySelector("img");
    const otherImage = otherLayer.querySelector("img");

    image.src = "assets/images/03-gate.jpg";
    image.style.transition = "none";
    image.style.transform = "scale(1)";
    image.style.filter = "brightness(1)";
    layer.style.transition = "none";
    layer.style.opacity = "1";
    layer.classList.add("is-active");

    otherLayer.style.transition = "none";
    otherLayer.style.opacity = "0";
    otherLayer.classList.remove("is-active");
    otherImage.style.transition = "none";
    otherImage.style.transform = "scale(1)";
    otherImage.style.filter = "none";
  }

  function hideAllCaptions() {
    Object.values(elements.captions).forEach(function (block) {
      block.classList.remove("is-visible");
    });
  }

  function clearPendingWaits() {
    state.pendingWaits.forEach(function (entry) {
      window.clearTimeout(entry.timerId);
      entry.resolve(false);
    });

    state.pendingWaits.clear();
  }

  function wait(ms, token) {
    if (token !== state.runToken) {
      return Promise.resolve(false);
    }

    if (ms <= 0) {
      return Promise.resolve(true);
    }

    return new Promise(function (resolve) {
      const entry = {
        timerId: 0,
        resolve: resolve
      };

      entry.timerId = window.setTimeout(function () {
        state.pendingWaits.delete(entry);
        resolve(token === state.runToken);
      }, ms);

      state.pendingWaits.add(entry);
    });
  }

  function readStoredSwitch(key, fallback) {
    const rawValue = localStorage.getItem(key);

    if (rawValue === null) {
      return fallback;
    }

    return rawValue === "true";
  }
})();
