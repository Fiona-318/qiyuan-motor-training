(function () {
  "use strict";

  const STORAGE_KEYS = {
    music: "qiyuanSceneMusicEnabled",
    sfx: "qiyuanSceneSfxEnabled"
  };

  const DEFAULT_BGM_TARGET_VOLUME = 0.34;
  const BGM_FADE_IN_MS = 1800;
  const BGM_FADE_OUT_MS = 1200;

  document.addEventListener("DOMContentLoaded", initSceneControls);

  function initSceneControls() {
    const sceneRoot = document.querySelector("[data-scene-controls]");

    if (!sceneRoot) {
      return;
    }

    const elements = {
      bgmAudio: document.getElementById("bgm-audio"),
      sfxAudio: document.getElementById("sfx-audio"),
      musicButton: document.getElementById("music-button"),
      sfxButton: document.getElementById("sfx-button"),
      skipButton: document.getElementById("skip-button")
    };

    const state = {
      musicEnabled: readStoredSwitch(STORAGE_KEYS.music, true),
      sfxEnabled: readStoredSwitch(STORAGE_KEYS.sfx, true),
      musicAvailable: Boolean(elements.bgmAudio),
      sfxAvailable: Boolean(elements.sfxAudio),
      waitingForMusicRetry: false,
      bgmFadeRequestId: 0,
      sceneRoot: sceneRoot,
      bgmTargetVolume: readSceneVolume(sceneRoot.dataset.bgmVolume, DEFAULT_BGM_TARGET_VOLUME),
      skipTarget: sceneRoot.dataset.skipTarget || "",
      skipDisabled: sceneRoot.dataset.skipDisabled === "true",
      skipCustom: sceneRoot.dataset.skipCustom === "true"
    };

    bindEvents(elements, state);
    setupBackgroundMusic(elements, state);
    setupClickSound(elements, state);
    updateMusicButton(elements, state);
    updateSfxButton(elements, state);
    updateSkipButton(elements, state);
    attemptBackgroundMusic(elements, state);
  }

  function bindEvents(elements, state) {
    document.addEventListener("pointerdown", function (event) {
      handlePointerSound(event, elements, state);
    }, true);

    if (elements.musicButton) {
      elements.musicButton.addEventListener("click", function () {
        toggleBackgroundMusic(elements, state);
      });
    }

    if (elements.sfxButton) {
      elements.sfxButton.addEventListener("click", function () {
        toggleClickSound(elements, state);
      });
    }

    if (elements.skipButton) {
      elements.skipButton.addEventListener("click", function () {
        handleSkip(state);
      });
    }
  }

  function setupBackgroundMusic(elements, state) {
    if (!elements.bgmAudio) {
      return;
    }

    elements.bgmAudio.volume = 0;
    elements.bgmAudio.muted = true;
    elements.bgmAudio.addEventListener("error", function () {
      state.musicAvailable = false;
      state.musicEnabled = false;
      updateMusicButton(elements, state);
    });
  }

  function setupClickSound(elements, state) {
    if (!elements.sfxAudio) {
      return;
    }

    elements.sfxAudio.volume = 0.58;
    elements.sfxAudio.addEventListener("error", function () {
      state.sfxAvailable = false;
      state.sfxEnabled = false;
      updateSfxButton(elements, state);
    });
  }

  function attemptBackgroundMusic(elements, state) {
    if (!state.musicEnabled || !state.musicAvailable) {
      return;
    }

    const audio = elements.bgmAudio;

    state.waitingForMusicRetry = false;
    cancelAnimationFrame(state.bgmFadeRequestId);
    audio.volume = 0;
    audio.muted = true;

    audio.play().then(function () {
      audio.muted = false;
      fadeAudioTo(audio, state, state.bgmTargetVolume, BGM_FADE_IN_MS);
    }).catch(function () {
      state.waitingForMusicRetry = true;
      audio.muted = false;
      audio.volume = 0;
      registerMusicRetry(elements, state);
      updateMusicButton(elements, state);
    });
  }

  function registerMusicRetry(elements, state) {
    if (!state.waitingForMusicRetry) {
      return;
    }

    const retry = function () {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);

      if (state.musicEnabled && state.waitingForMusicRetry) {
        attemptBackgroundMusic(elements, state);
      }
    };

    window.addEventListener("pointerdown", retry, { once: true });
    window.addEventListener("keydown", retry, { once: true });
  }

  function toggleBackgroundMusic(elements, state) {
    if (!state.musicAvailable) {
      return;
    }

    state.musicEnabled = !state.musicEnabled;
    localStorage.setItem(STORAGE_KEYS.music, String(state.musicEnabled));
    updateMusicButton(elements, state);

    if (state.musicEnabled) {
      attemptBackgroundMusic(elements, state);
      return;
    }

    stopBackgroundMusic(elements, state, true);
  }

  function stopBackgroundMusic(elements, state, withFade) {
    const audio = elements.bgmAudio;

    if (!audio) {
      return;
    }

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

    fadeAudioTo(audio, state, 0, BGM_FADE_OUT_MS, function () {
      audio.pause();
      audio.currentTime = 0;
      state.waitingForMusicRetry = false;
    });
  }

  function toggleClickSound(elements, state) {
    if (!state.sfxAvailable) {
      return;
    }

    state.sfxEnabled = !state.sfxEnabled;
    localStorage.setItem(STORAGE_KEYS.sfx, String(state.sfxEnabled));
    updateSfxButton(elements, state);

    if (state.sfxEnabled) {
      playClickSound(elements, state, true);
    }
  }

  function handlePointerSound(event, elements, state) {
    if (event.button !== 0) {
      return;
    }

    if (event.pointerType && event.pointerType !== "mouse") {
      return;
    }

    playClickSound(elements, state, false);
  }

  function playClickSound(elements, state, forcePlay) {
    if (!state.sfxAvailable || !elements.sfxAudio) {
      return;
    }

    if (!forcePlay && !state.sfxEnabled) {
      return;
    }

    try {
      elements.sfxAudio.currentTime = 0;
      void elements.sfxAudio.play().catch(function () {
        return false;
      });
    } catch (error) {
      return;
    }
  }

  function updateMusicButton(elements, state) {
    if (!elements.musicButton) {
      return;
    }

    const isOn = state.musicEnabled && state.musicAvailable;
    elements.musicButton.classList.toggle("is-off", !isOn);
    elements.musicButton.classList.toggle("is-disabled", !state.musicAvailable);
    elements.musicButton.setAttribute("aria-label", isOn ? "关闭背景音乐" : "打开背景音乐");
  }

  function updateSfxButton(elements, state) {
    if (!elements.sfxButton) {
      return;
    }

    const isOn = state.sfxEnabled && state.sfxAvailable;
    elements.sfxButton.classList.toggle("is-off", !isOn);
    elements.sfxButton.classList.toggle("is-disabled", !state.sfxAvailable);
    elements.sfxButton.setAttribute("aria-label", isOn ? "关闭点击音效" : "打开点击音效");
  }

  function updateSkipButton(elements, state) {
    if (!elements.skipButton) {
      return;
    }

    const isDisabled = state.skipDisabled || (!state.skipTarget && !state.skipCustom);

    elements.skipButton.classList.toggle("is-disabled", isDisabled);
    elements.skipButton.setAttribute(
      "aria-label",
      isDisabled ? "下一幕暂未接入" : "跳过当前场景"
    );
  }

  function handleSkip(state) {
    if (state.skipDisabled) {
      return;
    }

    if (state.skipCustom && state.sceneRoot) {
      const customEvent = new CustomEvent("qiyuan:scene-skip", {
        bubbles: true,
        cancelable: true,
        detail: {
          skipTarget: state.skipTarget
        }
      });

      state.sceneRoot.dispatchEvent(customEvent);

      if (customEvent.defaultPrevented) {
        return;
      }
    }

    if (!state.skipTarget) {
      return;
    }

    window.location.href = state.skipTarget;
  }

  function fadeAudioTo(audio, state, targetVolume, duration, onComplete) {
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

  function readStoredSwitch(key, fallback) {
    const rawValue = localStorage.getItem(key);

    if (rawValue === null) {
      return fallback;
    }

    return rawValue === "true";
  }

  function readSceneVolume(rawValue, fallback) {
    const parsed = Number(rawValue);

    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
      return fallback;
    }

    return parsed;
  }
})();
