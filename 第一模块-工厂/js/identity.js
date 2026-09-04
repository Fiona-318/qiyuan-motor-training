(function () {
  "use strict";

  const STORAGE_KEYS = {
    name: "qiyuanInternName",
    claimed: "qiyuanIdentityClaimed",
    title: "qiyuanEngineerTitle",
    department: "qiyuanEngineerDepartment",
    currentRecord: "qiyuanCurrentIdentityRecord",
    registry: "qiyuanIdentityRegistry"
  };

  const FIXED_INFO = {
    title: "设备运维实习工程师",
    department: "动力设备中心"
  };

  const elements = {
    scene: document.getElementById("identity-scene"),
    nameInput: document.getElementById("intern-name"),
    dateValue: document.getElementById("date-value"),
    claimButton: document.getElementById("claim-button"),
    promptLine: document.getElementById("prompt-line"),
    tipLine: document.getElementById("identity-tip")
  };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    const pageTime = getPageTime();

    bindEvents();
    setDateValue(pageTime.displayDate);
    hydrateIdentity(pageTime);
    updateClaimButtonState();
    exposeAdminApi();
  }

  function bindEvents() {
    elements.nameInput.addEventListener("input", updateClaimButtonState);
    elements.nameInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        claimIdentity();
      }
    });
    elements.claimButton.addEventListener("click", claimIdentity);
  }

  function hydrateIdentity(pageTime) {
    clearSessionIdentity();
    resetEditableState();
    elements.nameInput.value = "";
    updatePrompt("请输入姓名", pageTime.displayDate);
  }

  function updateClaimButtonState() {
    elements.claimButton.disabled = !getTrimmedName();
  }

  function claimIdentity() {
    const name = getTrimmedName();
    const pageTime = getPageTime();

    if (!name) {
      elements.nameInput.focus();
      return;
    }

    const record = createRecord(name, pageTime);

    localStorage.setItem(STORAGE_KEYS.name, name);
    localStorage.setItem(STORAGE_KEYS.claimed, "true");
    localStorage.setItem(STORAGE_KEYS.title, FIXED_INFO.title);
    localStorage.setItem(STORAGE_KEYS.department, FIXED_INFO.department);
    localStorage.setItem(STORAGE_KEYS.currentRecord, JSON.stringify(record));
    appendRegistry(record);

    applyClaimedState(name, pageTime, true);
  }

  function applyClaimedState(name, pageTime, focusPrompt) {
    elements.scene.classList.add("is-claimed");
    elements.nameInput.value = name;
    elements.nameInput.readOnly = true;
    elements.claimButton.disabled = true;
    updatePrompt(name, pageTime.displayDate);

    if (focusPrompt) {
      requestAnimationFrame(function () {
        elements.promptLine.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    }
  }

  function resetEditableState() {
    elements.scene.classList.remove("is-claimed");
    elements.nameInput.readOnly = false;
    elements.claimButton.disabled = false;
  }

  function updatePrompt(name, displayDate) {
    const displayName = sanitizeName(name);
    elements.promptLine.textContent = displayName + "工程师，请前往综合管理中心。";
    elements.tipLine.textContent =
      "岗位：设备运维实习工程师 / 部门：动力设备中心 / 日期：" + displayDate;
  }

  function setDateValue(displayDate) {
    elements.dateValue.textContent = displayDate;
  }

  function getPageTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1);
    const day = String(now.getDate());
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return {
      openedAt: now.toISOString(),
      displayDate: year + "年" + month + "月" + day + "日",
      displayTime: hours + ":" + minutes + ":" + seconds,
      timestamp: now.getTime()
    };
  }

  function createRecord(name, pageTime) {
    return {
      id: "badge-" + pageTime.timestamp,
      name: name,
      role: FIXED_INFO.title,
      department: FIXED_INFO.department,
      badgeDate: pageTime.displayDate,
      badgeTime: pageTime.displayTime,
      openedAt: pageTime.openedAt,
      claimedAt: new Date().toISOString()
    };
  }

  function appendRegistry(record) {
    const registry = readRegistry();
    registry.push(record);
    localStorage.setItem(STORAGE_KEYS.registry, JSON.stringify(registry));
  }

  function clearSessionIdentity() {
    localStorage.removeItem(STORAGE_KEYS.name);
    localStorage.removeItem(STORAGE_KEYS.claimed);
    localStorage.removeItem(STORAGE_KEYS.title);
    localStorage.removeItem(STORAGE_KEYS.department);
    localStorage.removeItem(STORAGE_KEYS.currentRecord);
  }

  function readRegistry() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.registry);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function exposeAdminApi() {
    window.qiyuanIdentityAdmin = {
      getRecords: function () {
        return readRegistry();
      },
      getLatestRecord: function () {
        const records = readRegistry();
        return records.length ? records[records.length - 1] : null;
      },
      clearRecords: function () {
        localStorage.removeItem(STORAGE_KEYS.registry);
        localStorage.removeItem(STORAGE_KEYS.currentRecord);
      }
    };
  }

  function sanitizeName(value) {
    return value.replace(/\s+/g, "").slice(0, 12) || "实习";
  }

  function getTrimmedName() {
    return elements.nameInput.value.replace(/\s+/g, "").slice(0, 12);
  }
})();
