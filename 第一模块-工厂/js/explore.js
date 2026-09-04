(function () {
  "use strict";

  const elements = {
    scene: document.getElementById("explore-scene"),
    backButton: document.getElementById("back-button"),
    enterMapHotspot: document.getElementById("enter-map-hotspot"),
    stageShell: document.querySelector(".stage-shell"),
    panels: Array.from(document.querySelectorAll("[data-view-panel]")),
    mapHotspots: Array.from(document.querySelectorAll(".map-hotspot")),
    permissionCard: document.getElementById("permission-card"),
    permissionText: document.getElementById("permission-card-text"),
    mentorGuide: document.getElementById("mentor-guide"),
    workshopMentorText: document.getElementById("workshop-mentor-text"),
    workshopVideo: document.getElementById("workshop-video")
  };

  const state = {
    activeView: "landing",
    permissionTimer: 0,
    visitedRegions: new Set(),
    mentorGuideUnlocked: false,
    mentorTypingTimer: 0
  };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    bindEvents();
    updateView("landing");
  }

  function bindEvents() {
    elements.scene.addEventListener("qiyuan:scene-skip", function (event) {
      event.preventDefault();

      if (event.detail.skipTarget) {
        window.location.href = event.detail.skipTarget;
        return;
      }

      updateView("map");
    });

    elements.enterMapHotspot.addEventListener("click", function () {
      updateView("map");
    });

    elements.backButton.addEventListener("click", function () {
      updateView("map");
    });

    elements.mapHotspots.forEach(function (hotspot) {
      hotspot.addEventListener("click", function (event) {
        handleMapAction(hotspot, event);
      });
    });

    window.addEventListener("resize", function () {
      if (!elements.permissionCard.hidden) {
        hidePermissionCard();
      }
    });
  }

  function handleMapAction(hotspot, event) {
    const action = hotspot.dataset.action;
    const name = hotspot.dataset.name || "当前区域";

    markRegionVisited(hotspot);

    if (action === "command") {
      updateView("command");
      return;
    }

    if (action === "workshop") {
      updateView("workshop");
      return;
    }

    showPermissionCard(hotspot, name, event);
  }

  function markRegionVisited(hotspot) {
    const regionName = hotspot.dataset.name || hotspot.dataset.action || "";

    if (!regionName) {
      return;
    }

    state.visitedRegions.add(regionName);

    if (!state.mentorGuideUnlocked && state.visitedRegions.size >= elements.mapHotspots.length) {
      state.mentorGuideUnlocked = true;
      showMentorGuide();
    }
  }

  function updateView(nextView) {
    state.activeView = nextView;
    elements.scene.dataset.view = nextView;
    elements.backButton.hidden = nextView === "landing" || nextView === "map";

    elements.panels.forEach(function (panel) {
      panel.classList.toggle("is-active", panel.dataset.viewPanel === nextView);
    });

    hidePermissionCard();
    syncVideoPlayback(nextView);
    syncWorkshopMentor(nextView);
  }

  function syncVideoPlayback(nextView) {
    const video = elements.workshopVideo;

    if (!video) {
      return;
    }

    if (nextView === "workshop") {
      video.currentTime = 0;
      void video.play().catch(function () {
        return false;
      });
      return;
    }

    video.pause();
  }

  function syncWorkshopMentor(nextView) {
    const textNode = elements.workshopMentorText;

    if (!textNode) {
      return;
    }

    window.clearTimeout(state.mentorTypingTimer);

    if (nextView !== "workshop") {
      textNode.textContent = "";
      return;
    }

    playMentorTyping(textNode);
  }

  function playMentorTyping(textNode) {
    const fullText = textNode.dataset.fullText || "";
    let index = 0;

    textNode.textContent = "";

    const typeNext = function () {
      index += 1;
      textNode.textContent = fullText.slice(0, index);

      if (index < fullText.length) {
        state.mentorTypingTimer = window.setTimeout(typeNext, getTypingDelay(fullText.charAt(index - 1)));
      }
    };

    state.mentorTypingTimer = window.setTimeout(typeNext, 260);
  }

  function getTypingDelay(character) {
    if (/[,，、]/.test(character)) {
      return 120;
    }

    if (/[。！？；：]/.test(character)) {
      return 240;
    }

    return 42;
  }

  function showPermissionCard(hotspot, name, event) {
    const stageRect = elements.stageShell.getBoundingClientRect();
    const hotspotRect = hotspot.getBoundingClientRect();
    const card = elements.permissionCard;
    const clickX = event && typeof event.clientX === "number"
      ? event.clientX - stageRect.left
      : hotspotRect.left - stageRect.left + hotspotRect.width / 2;
    const clickY = event && typeof event.clientY === "number"
      ? event.clientY - stageRect.top
      : hotspotRect.top - stageRect.top + hotspotRect.height / 2;
    const spacing = 6;

    clearTimeout(state.permissionTimer);
    card.hidden = false;
    card.classList.remove("is-visible");
    elements.permissionText.textContent = name + " 暂未开放，您当前权限不够。";

    const cardWidth = getResponsiveCardWidth(stageRect.width);
    const cardHeight = cardWidth * (151 / 227);

    let left = clickX + spacing;
    let top = clickY - cardHeight / 2;

    if (left + cardWidth > stageRect.width - 6) {
      left = clickX - cardWidth - spacing;
    }

    if (left < 6) {
      left = clickX + spacing;
      top = clickY + spacing;
    }

    top = clamp(top, 6, stageRect.height - cardHeight - 6);
    left = clamp(left, 6, stageRect.width - cardWidth - 6);

    card.style.left = left + "px";
    card.style.top = top + "px";
    card.style.width = cardWidth + "px";

    requestAnimationFrame(function () {
      card.classList.add("is-visible");
    });

    state.permissionTimer = window.setTimeout(hidePermissionCard, 3200);
  }

  function hidePermissionCard() {
    clearTimeout(state.permissionTimer);
    elements.permissionCard.classList.remove("is-visible");

    window.setTimeout(function () {
      if (!elements.permissionCard.classList.contains("is-visible")) {
        elements.permissionCard.hidden = true;
      }
    }, 220);
  }

  function showMentorGuide() {
    if (!elements.mentorGuide) {
      return;
    }

    elements.mentorGuide.hidden = false;

    requestAnimationFrame(function () {
      elements.mentorGuide.classList.add("is-visible");
    });
  }

  function getResponsiveCardWidth(stageWidth) {
    const desktopWidth = Math.min(stageWidth * 0.18, 220);
    const mobileWidth = Math.min(stageWidth * 0.34, 160);
    return Math.max(stageWidth < 720 ? 120 : 170, stageWidth < 720 ? mobileWidth : desktopWidth);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }
})();
