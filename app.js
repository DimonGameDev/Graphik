const tabButtons = document.querySelectorAll(".nav-btn");
const tabPanels = {
  grafik: document.getElementById("tab-grafik"),
  liudy: document.getElementById("tab-liudy"),
  vsi: document.getElementById("tab-vsi")
};
const appTitle = document.querySelector(".app-title");
const settingsToggleBtn = document.getElementById("settings-toggle");
const settingsBackdrop = document.getElementById("settings-backdrop");
const settingsMenu = document.getElementById("settings-menu");
const settingsDateLink = document.getElementById("settings-date-link");
const dateView = document.getElementById("view-date");
const closeDateViewBtn = document.getElementById("close-date-view");
const footerNav = document.querySelector(".footer-nav");
const calendarPrevBtn = document.getElementById("calendar-prev");
const calendarNextBtn = document.getElementById("calendar-next");
const calendarMonthLabel = document.getElementById("calendar-month-label");
const calendarDaysGrid = document.getElementById("calendar-days-grid");
const grafikModeSelect = document.getElementById("grafik-mode-select");
const startDayInput = document.getElementById("start-day-input");
const startMonthSelect = document.getElementById("start-month-select");
const startYearInput = document.getElementById("start-year-input");
const saveDateSettingsBtn = document.getElementById("save-date-settings");
const addStarshiBtn = document.getElementById("add-starshi");
const addMenshiBtn = document.getElementById("add-menshi");
const starshiFields = document.getElementById("starshi-fields");
const menshiFields = document.getElementById("menshi-fields");
const vsiTab = document.getElementById("tab-vsi");
const saveAllBtn = document.getElementById("save-all");
const savePeopleBtn = document.getElementById("save-people");
const rotateSergeantsBtn = document.getElementById("rotate-sergeants");
const saveGrafikBtn = document.getElementById("save-grafik");
const deleteToggleBtn = document.getElementById("toggle-delete");
const seniorPeopleGrid = document.getElementById("senior-people-grid");
const sergeantPeopleGrid = document.getElementById("sergeant-people-grid");
const grafikCyclesContainer = document.getElementById("grafik-cycles");
let openedMenu = null;
let isDeleteMode = false;
let activeView = "tabs";
let currentTab = "grafik";
const calendarCurrentDate = new Date();
let calendarYear = calendarCurrentDate.getFullYear();
let calendarMonth = calendarCurrentDate.getMonth();
const calendarMonthNames = [
  "січень",
  "лютий",
  "березень",
  "квітень",
  "травень",
  "червень",
  "липень",
  "серпень",
  "вересень",
  "жовтень",
  "листопад",
  "грудень"
];
const seniorList = [];
const sergeantList = [];
const seniorPlacesCount = 8;
const sergeantPlacesCount = 14;
const cycleCount = 7;
const postTitles = ["Рига", "Вроцлав", "Варшава", "Алжир", "Париж", "Відень", "Рим", "Краків"];
const postSlotCounts = [3, 3, 3, 3, 3, 3, 2, 2];
const cycleState = Array.from({ length: cycleCount }, () => ({
  seniorPlaces: Array(seniorPlacesCount).fill("0"),
  sergeantPlaces: Array(sergeantPlacesCount).fill("0")
}));

const tabTitleMap = {
  grafik: "Графік",
  liudy: "Люди",
  vsi: "Всі"
};
const grafikModeStorageKey = "grafikModeSetting";
const grafikStartDateStorageKey = "grafikStartDateSetting";
const sergeantRotationPairHistoryStorageKey = "sergeantRotationPairHistory";
const sergeantRotationPlaceHistoryStorageKey = "sergeantRotationPlaceHistory";
const sergeantLastPositionsHistoryStorageKey = "sergeantLastPositionsHistory";
const appStateStorageKey = "graphik_data";
const defaultGrafikMode = "1/3";
let workdayKeys = new Set();
let cycleLabelsByDateKey = new Map();
let appState = null;
let isApplyingAppState = false;

function createPersonFieldRow(maxPlaces) {
  const row = document.createElement("div");
  row.className = "field-row";

  const placeSelect = document.createElement("select");
  placeSelect.className = "place-select";
  placeSelect.setAttribute("aria-label", "Номер місця");
  placeSelect.dataset.maxPlaces = String(maxPlaces);
  placeSelect.disabled = true;

  const removeButton = document.createElement("button");
  removeButton.className = "remove-btn";
  removeButton.type = "button";
  removeButton.setAttribute("aria-label", "Видалити рядок");
  removeButton.textContent = "-";

  const input = document.createElement("input");
  input.className = "person-input";
  input.type = "text";
  input.placeholder = "Прізвище Ім'я По батькові";

  const menuButton = document.createElement("button");
  menuButton.className = "status-btn";
  menuButton.type = "button";
  menuButton.setAttribute("aria-label", "Статус");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "⋮";

  const menu = document.createElement("div");
  menu.className = "status-menu";
  menu.hidden = true;
  menu.innerHTML = [
    "<button type=\"button\" class=\"status-option status-option-present\" data-status=\"present\" data-color=\"#41d971\">Наявний</button>",
    "<button type=\"button\" class=\"status-option status-option-vacation\" data-status=\"vacation\" data-color=\"#4da3ff\">Відпустка</button>",
    "<button type=\"button\" class=\"status-option status-option-sick\" data-status=\"sick\" data-color=\"#ffffff\">Хворий</button>",
    "<button type=\"button\" class=\"status-option status-option-trip\" data-status=\"trip\" data-color=\"#f8db55\">Відрядження</button>"
  ].join("");

  row.append(placeSelect, removeButton, input, menuButton, menu);
  return row;
}

function closeOpenedMenu() {
  if (!openedMenu) {
    return;
  }

  const button = openedMenu.parentElement.querySelector(".status-btn");
  openedMenu.hidden = true;
  if (button) {
    button.setAttribute("aria-expanded", "false");
  }
  openedMenu = null;
}

function handleFieldsClick(event, container) {
  const removeButton = event.target.closest(".remove-btn");
  if (removeButton && container.contains(removeButton)) {
    const row = removeButton.closest(".field-row");
    if (openedMenu && row.contains(openedMenu)) {
      closeOpenedMenu();
    }
    row.remove();
    refreshPlaceOptions(container);
    saveAppState();
    return;
  }

  const statusButton = event.target.closest(".status-btn");
  if (statusButton && container.contains(statusButton)) {
    const row = statusButton.parentElement;
    const menu = row.querySelector(".status-menu");
    const shouldOpen = menu.hidden;
    closeOpenedMenu();
    if (shouldOpen) {
      menu.hidden = false;
      statusButton.setAttribute("aria-expanded", "true");
      openedMenu = menu;
    }
    return;
  }

  const option = event.target.closest(".status-option");
  if (option && container.contains(option)) {
    const row = option.closest(".field-row");
    const rowInput = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    rowInput.dataset.status = option.dataset.status;
    rowInput.style.color = option.dataset.color;
    if (option.dataset.status === "present") {
      placeSelect.disabled = false;
    } else {
      placeSelect.value = "0";
      placeSelect.disabled = true;
    }
    refreshPlaceOptions(container);
    closeOpenedMenu();
    saveAppState();
  }
}

function collectPresentPeople(container, targetList, maxPlaces) {
  targetList.length = maxPlaces;
  targetList.fill("");
  if (!container) {
    return;
  }

  const rows = container.querySelectorAll(".field-row");
  rows.forEach((row) => {
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    const value = input.value.trim();
    const selectedPlace = Number(placeSelect.value || "0");
    if (
      input.dataset.status === "present" &&
      value &&
      selectedPlace >= 1 &&
      selectedPlace <= maxPlaces
    ) {
      targetList[selectedPlace - 1] = value;
    }
  });
}

function renderPeopleCards(grid, sourceList) {
  if (!grid) {
    return;
  }

  const cards = grid.querySelectorAll(".person-card");
  cards.forEach((card, index) => {
    const value = sourceList[index] || "Порожньо";
    const name = card.querySelector(".person-name");
    if (name) {
      name.textContent = value;
    }
    card.dataset.personName = value !== "Порожньо" ? value : "";
    card.classList.toggle("is-filled", value !== "Порожньо");
  });
}

function getLastThreePositions(history) {
  if (!Array.isArray(history)) {
    return [];
  }
  const normalizedHistory = history.filter((value) => Number.isInteger(value) && value > 0);
  return normalizedHistory.slice(-3);
}

function updatePositionHistory(assignmentMap) {
  const historyByName = loadJsonStorage(sergeantLastPositionsHistoryStorageKey, {});
  assignmentMap.forEach((place, name) => {
    const currentHistory = Array.isArray(historyByName[name]) ? historyByName[name] : [];
    currentHistory.push(place);
    historyByName[name] = getLastThreePositions(currentHistory);
  });
  saveJsonStorage(sergeantLastPositionsHistoryStorageKey, historyByName);
  return historyByName;
}

function applyShufflePositionsToAllTab(assignmentMap) {
  const rows = getSergeantRows();
  rows.forEach((row) => {
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    if (!input || !placeSelect) {
      return;
    }
    if (input.dataset.status === "present" && input.value.trim()) {
      placeSelect.value = "0";
    }
  });
  refreshPlaceOptions(menshiFields);

  rows.forEach((row) => {
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    if (!input || !placeSelect) {
      return;
    }
    const name = input.value.trim();
    if (input.dataset.status !== "present" || !name) {
      return;
    }
    const assignedPlace = assignmentMap.get(name);
    if (!assignedPlace) {
      return;
    }
    placeSelect.value = String(assignedPlace);
  });
  refreshPlaceOptions(menshiFields);
}

function sortSergeantRowsByCurrentPlace() {
  if (!menshiFields) {
    return;
  }
  const rows = getSergeantRows();
  const sortedRows = rows.slice().sort((rowA, rowB) => {
    const inputA = rowA.querySelector(".person-input");
    const inputB = rowB.querySelector(".person-input");
    const placeA = Number(rowA.querySelector(".place-select")?.value || "0");
    const placeB = Number(rowB.querySelector(".place-select")?.value || "0");
    const statusA = inputA?.dataset.status || "";
    const statusB = inputB?.dataset.status || "";
    const rankA = statusA === "present" && placeA > 0 ? 0 : 1;
    const rankB = statusB === "present" && placeB > 0 ? 0 : 1;
    if (rankA !== rankB) {
      return rankA - rankB;
    }
    if (placeA !== placeB) {
      return placeA - placeB;
    }
    const nameA = inputA ? inputA.value.trim() : "";
    const nameB = inputB ? inputB.value.trim() : "";
    return nameA.localeCompare(nameB);
  });
  sortedRows.forEach((row) => {
    menshiFields.appendChild(row);
  });
}

function syncSergeantPeopleTabFromAllTab() {
  collectPresentPeople(menshiFields, sergeantList, sergeantPlacesCount);
  renderPeopleCards(sergeantPeopleGrid, sergeantList);
  renderPositionHistory(
    sergeantPeopleGrid,
    loadJsonStorage(sergeantLastPositionsHistoryStorageKey, {})
  );
}

function renderPositionHistory(grid, historyByName) {
  if (!grid) {
    return;
  }
  const cards = grid.querySelectorAll(".person-card");
  cards.forEach((card) => {
    const historyElement = card.querySelector(".person-history");
    if (!historyElement) {
      return;
    }
    const personName = (card.dataset.personName || "").trim();
    if (!personName) {
      historyElement.textContent = "-";
      return;
    }
    const history = getLastThreePositions(historyByName[personName]);
    historyElement.textContent = history.length ? history.join(" → ") : "-";
  });
}

function getSlotNameElement(slot) {
  return slot.querySelector(".slot-name");
}

function getSlotPlaceSelect(slot) {
  return slot.querySelector(".slot-place-select");
}

function setSlotName(slot, value) {
  const nameElement = getSlotNameElement(slot);
  if (nameElement) {
    nameElement.textContent = value;
  }
}

function getSlotNameValue(slot) {
  const nameElement = getSlotNameElement(slot);
  return nameElement ? nameElement.textContent.trim() : "";
}

function setSlotPlaceValue(slot, value) {
  const select = getSlotPlaceSelect(slot);
  if (!select) {
    return false;
  }
  const targetValue = String(value);
  if (!select.querySelector(`option[value="${targetValue}"]`)) {
    const option = document.createElement("option");
    option.value = targetValue;
    option.textContent = targetValue === "0" ? "00" : targetValue;
    select.appendChild(option);
  }
  const changed = select.value !== targetValue;
  select.value = targetValue;
  return changed;
}

function createSlotElement(groupName, maxPlaces) {
  const slot = document.createElement("div");
  slot.className = "slot";
  slot.dataset.group = groupName;

  const content = document.createElement("div");
  content.className = "slot-content";

  const placeSelect = document.createElement("select");
  placeSelect.className = "slot-place-select";
  placeSelect.dataset.group = groupName;
  placeSelect.dataset.maxPlaces = String(maxPlaces);
  placeSelect.setAttribute("aria-label", "Номер місця");

  const name = document.createElement("span");
  name.className = "slot-name";
  name.textContent = "Порожньо";

  content.append(placeSelect, name);
  slot.appendChild(content);
  return slot;
}

function createCycleElement(index) {
  const cycle = document.createElement("section");
  cycle.className = "grafik-cycle";
  cycle.dataset.cycleIndex = String(index);

  const title = document.createElement("h2");
  title.className = "cycle-title";
  const titleLabel = document.createElement("span");
  titleLabel.className = "cycle-title-label";
  titleLabel.textContent = `Цикл ${index + 1}`;
  const titleDate = document.createElement("span");
  titleDate.className = "cycle-date";
  title.append(titleLabel, titleDate);
  cycle.appendChild(title);

  const grid = document.createElement("div");
  grid.className = "post-grid";

  postTitles.forEach((postTitle, postIndex) => {
    const postCard = document.createElement("article");
    postCard.className = "card post-card";

    const heading = document.createElement("h3");
    heading.className = "card-title";
    heading.textContent = postTitle;
    postCard.appendChild(heading);

    const slotsWrap = document.createElement("div");
    slotsWrap.className = `slots slots-${postSlotCounts[postIndex]}`;

    for (let slotIndex = 0; slotIndex < postSlotCounts[postIndex]; slotIndex += 1) {
      const isTopSlot = slotIndex === 0;
      const slot = createSlotElement(
        isTopSlot ? "senior" : "sergeant",
        isTopSlot ? seniorPlacesCount : sergeantPlacesCount
      );
      const select = getSlotPlaceSelect(slot);
      select.addEventListener("change", () => {
        refreshCyclePlaceOptions(cycle, isTopSlot ? "senior" : "sergeant");
      });
      slotsWrap.appendChild(slot);
    }

    postCard.appendChild(slotsWrap);
    grid.appendChild(postCard);
  });

  cycle.appendChild(grid);
  return cycle;
}

function getCycleElements() {
  return Array.from(document.querySelectorAll(".grafik-cycle"));
}

function getSeniorSlotsInCycle(cycleElement) {
  return Array.from(cycleElement.querySelectorAll('.slot[data-group="senior"]'));
}

function getSergeantSlotsInCycle(cycleElement) {
  return Array.from(cycleElement.querySelectorAll('.slot[data-group="sergeant"]'));
}

function refreshCyclePlaceOptions(cycleElement, groupName) {
  const selects = Array.from(
    cycleElement.querySelectorAll(`.slot-place-select[data-group="${groupName}"]`)
  );
  if (!selects.length) {
    return;
  }

  const maxPlaces = Number(selects[0].dataset.maxPlaces || "0");
  selects.forEach((currentSelect) => {
    const previousValue = currentSelect.value || "0";
    const occupiedByOthers = new Set(
      selects
        .filter((otherSelect) => otherSelect !== currentSelect)
        .map((otherSelect) => Number(otherSelect.value || "0"))
        .filter((value) => value > 0)
    );

    currentSelect.textContent = "";
    const zeroOption = document.createElement("option");
    zeroOption.value = "0";
    zeroOption.textContent = "00";
    currentSelect.appendChild(zeroOption);

    for (let place = 1; place <= maxPlaces; place += 1) {
      if (!occupiedByOthers.has(place) || String(place) === previousValue) {
        const option = document.createElement("option");
        option.value = String(place);
        option.textContent = String(place);
        currentSelect.appendChild(option);
      }
    }

    currentSelect.value = currentSelect.querySelector(`option[value="${previousValue}"]`)
      ? previousValue
      : "0";
  });
}

function refreshAllCyclesPlaceOptions() {
  getCycleElements().forEach((cycleElement) => {
    refreshCyclePlaceOptions(cycleElement, "senior");
    refreshCyclePlaceOptions(cycleElement, "sergeant");
  });
}

function captureCyclePlaces(cycleElement) {
  const cycleIndex = Number(cycleElement.dataset.cycleIndex || "0");
  const state = cycleState[cycleIndex];
  if (!state) {
    return;
  }

  getSeniorSlotsInCycle(cycleElement).forEach((slot, index) => {
    state.seniorPlaces[index] = getSlotPlaceSelect(slot)?.value || "0";
  });
  getSergeantSlotsInCycle(cycleElement).forEach((slot, index) => {
    state.sergeantPlaces[index] = getSlotPlaceSelect(slot)?.value || "0";
  });
}

function captureAllCyclePlaces() {
  getCycleElements().forEach((cycleElement) => {
    captureCyclePlaces(cycleElement);
  });
}

function applyCyclePlaces(cycleElement) {
  const cycleIndex = Number(cycleElement.dataset.cycleIndex || "0");
  const state = cycleState[cycleIndex];
  if (!state) {
    return;
  }

  getSeniorSlotsInCycle(cycleElement).forEach((slot, index) => {
    setSlotPlaceValue(slot, state.seniorPlaces[index] || "0");
  });
  getSergeantSlotsInCycle(cycleElement).forEach((slot, index) => {
    setSlotPlaceValue(slot, state.sergeantPlaces[index] || "0");
  });
  refreshCyclePlaceOptions(cycleElement, "senior");
  refreshCyclePlaceOptions(cycleElement, "sergeant");
}

function applyAllCyclePlaces() {
  getCycleElements().forEach((cycleElement) => {
    applyCyclePlaces(cycleElement);
  });
}

function getSelectedAssignments(container, maxPlaces) {
  const assignments = [];
  if (!container) {
    return assignments;
  }

  const rows = container.querySelectorAll(".field-row");
  rows.forEach((row) => {
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    const name = input.value.trim();
    const selectedPlace = Number(placeSelect.value || "0");
    if (
      input.dataset.status === "present" &&
      name &&
      selectedPlace >= 1 &&
      selectedPlace <= maxPlaces
    ) {
      assignments.push({ place: selectedPlace, name });
    }
  });

  return assignments;
}

function createSlotMapBySelectedPlace(slots, maxPlaces) {
  const slotByPlace = new Map();
  slots.forEach((slot) => {
    const place = Number(getSlotPlaceSelect(slot)?.value || "0");
    if (place >= 1 && place <= maxPlaces && !slotByPlace.has(place)) {
      slotByPlace.set(place, slot);
    }
  });
  return slotByPlace;
}

function syncGroupToCycle(assignments, slots, maxPlaces, clearBeforeSync) {
  const slotByPlace = createSlotMapBySelectedPlace(slots, maxPlaces);
  const expectedByPlace = new Map();
  assignments.forEach((assignment) => {
    expectedByPlace.set(assignment.place, assignment.name);
  });

  if (clearBeforeSync) {
    slots.forEach((slot) => {
      setSlotName(slot, "Порожньо");
    });
  } else {
    slots.forEach((slot) => {
      const currentName = getSlotNameValue(slot);
      if (!currentName || currentName === "Порожньо") {
        return;
      }
      const place = Number(getSlotPlaceSelect(slot)?.value || "0");
      const expectedName = expectedByPlace.get(place);
      if (!expectedName || expectedName !== currentName) {
        setSlotName(slot, "Порожньо");
      }
    });
  }

  expectedByPlace.forEach((name, place) => {
    const targetSlot = slotByPlace.get(place);
    if (!targetSlot) {
      return;
    }
    setSlotName(targetSlot, name);
  });
}

function updateGrafikSlotHighlights() {
  const allSlots = document.querySelectorAll("#tab-grafik .slot");
  allSlots.forEach((slot) => {
    const value = getSlotNameValue(slot);
    const isFilled = value !== "" && value !== "Порожньо";
    slot.classList.toggle("is-filled", isFilled);
  });
}

function syncAllCyclesBySelectedPlace(clearBeforeSync) {
  const seniorAssignments = getSelectedAssignments(starshiFields, seniorPlacesCount);
  const sergeantAssignments = getSelectedAssignments(menshiFields, sergeantPlacesCount);

  getCycleElements().forEach((cycleElement) => {
    const seniorSlots = getSeniorSlotsInCycle(cycleElement);
    const sergeantSlots = getSergeantSlotsInCycle(cycleElement);
    syncGroupToCycle(seniorAssignments, seniorSlots, seniorPlacesCount, clearBeforeSync);
    syncGroupToCycle(sergeantAssignments, sergeantSlots, sergeantPlacesCount, clearBeforeSync);
  });

  updateGrafikSlotHighlights();
}

function initializeGrafikCycles() {
  if (!grafikCyclesContainer) {
    return;
  }
  grafikCyclesContainer.textContent = "";
  for (let i = 0; i < cycleCount; i += 1) {
    grafikCyclesContainer.appendChild(createCycleElement(i));
  }
  refreshAllCyclesPlaceOptions();
  captureAllCyclePlaces();
  updateGrafikSlotHighlights();
}

function refreshPlaceOptions(container) {
  if (!container) {
    return;
  }

  const rows = Array.from(container.querySelectorAll(".field-row"));
  rows.forEach((row) => {
    const rowInput = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    const maxPlaces = Number(placeSelect.dataset.maxPlaces || "0");
    const previousValue = placeSelect.value || "0";

    const occupiedByOthers = new Set(
      rows
        .filter((otherRow) => otherRow !== row)
        .map((otherRow) => {
          const otherInput = otherRow.querySelector(".person-input");
          const otherSelect = otherRow.querySelector(".place-select");
          const value = Number(otherSelect.value || "0");
          if (otherInput.dataset.status !== "present") {
            return 0;
          }
          return value;
        })
        .filter((value) => value > 0)
    );

    placeSelect.textContent = "";
    const zeroOption = document.createElement("option");
    zeroOption.value = "0";
    zeroOption.textContent = "00";
    placeSelect.appendChild(zeroOption);

    for (let place = 1; place <= maxPlaces; place += 1) {
      if (!occupiedByOthers.has(place) || String(place) === previousValue) {
        const option = document.createElement("option");
        option.value = String(place);
        option.textContent = String(place);
        placeSelect.appendChild(option);
      }
    }

    if (rowInput.dataset.status === "present") {
      placeSelect.disabled = false;
      placeSelect.value = placeSelect.querySelector(`option[value="${previousValue}"]`)
        ? previousValue
        : "0";
    } else {
      placeSelect.value = "0";
      placeSelect.disabled = true;
    }
  });
}

function setupFieldSection(container, addButton, maxPlaces) {
  if (!container || !addButton) {
    return;
  }

  container.appendChild(createPersonFieldRow(maxPlaces));
  refreshPlaceOptions(container);

  addButton.addEventListener("click", () => {
    container.appendChild(createPersonFieldRow(maxPlaces));
    refreshPlaceOptions(container);
    saveAppState();
  });

  container.addEventListener("click", (event) => {
    handleFieldsClick(event, container);
  });

  container.addEventListener("change", (event) => {
    if (event.target.matches(".place-select")) {
      refreshPlaceOptions(container);
      saveAppState();
    }
  });

  container.addEventListener("input", (event) => {
    if (event.target.matches(".person-input")) {
      saveAppState();
    }
  });
}

function initializePeopleCards(grid) {
  if (!grid) {
    return;
  }

  const cards = grid.querySelectorAll(".person-card");
  cards.forEach((card, index) => {
    card.textContent = "";
    const badge = document.createElement("span");
    badge.className = "person-number";
    badge.textContent = String(index + 1);
    const name = document.createElement("span");
    name.className = "person-name";
    name.textContent = "Порожньо";
    const history = document.createElement("span");
    history.className = "person-history";
    history.textContent = "-";
    card.append(badge, name, history);
    card.dataset.personName = "";
    card.classList.remove("is-filled");
  });
}

function activateTab(tabName) {
  activeView = "tabs";
  currentTab = tabName;
  if (dateView) {
    dateView.classList.remove("is-active");
    dateView.hidden = true;
  }

  Object.entries(tabPanels).forEach(([name, panel]) => {
    const isActive = name === tabName;
    panel.classList.toggle("is-active", isActive);
    panel.hidden = !isActive;
  });

  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === tabName;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  appTitle.textContent = tabTitleMap[tabName] || "Графік";
  if (footerNav) {
    footerNav.classList.remove("is-hidden");
  }
}

function openSettingsMenu() {
  if (!settingsBackdrop || !settingsToggleBtn) {
    return;
  }
  settingsBackdrop.hidden = false;
  settingsToggleBtn.setAttribute("aria-expanded", "true");
}

function closeSettingsMenu() {
  if (!settingsBackdrop || !settingsToggleBtn) {
    return;
  }
  settingsBackdrop.hidden = true;
  settingsToggleBtn.setAttribute("aria-expanded", "false");
}

function openDateView() {
  activeView = "date";
  closeSettingsMenu();

  Object.values(tabPanels).forEach((panel) => {
    panel.classList.remove("is-active");
    panel.hidden = true;
  });

  if (dateView) {
    dateView.hidden = false;
    dateView.classList.add("is-active");
  }

  appTitle.textContent = "Дата";
}

function getMonthStartOffset(year, monthIndex) {
  const day = new Date(year, monthIndex, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function getMonthDaysCount(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function formatDateForCycle(date) {
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
}

function buildCycleDates(mode, startDateSetting, count) {
  if (!mode || !startDateSetting) {
    return [];
  }
  const workStep = mode === "1/2" ? 3 : 4;
  const startDate = new Date(startDateSetting.year, startDateSetting.month, startDateSetting.day);
  const endDate = new Date(startDateSetting.year, 11, 31);
  const dates = [];

  for (
    let cursorDate = new Date(startDate);
    cursorDate <= endDate && dates.length < count;
    cursorDate.setDate(cursorDate.getDate() + workStep)
  ) {
    dates.push(new Date(cursorDate));
  }

  return dates;
}

function getTodayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function findActiveCycleIndex(cycleDates) {
  if (!cycleDates.length) {
    return -1;
  }
  const today = getTodayStart();
  return cycleDates.findIndex((date) => {
    const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return dateStart >= today;
  });
}

function updateCycleDateLabels(mode, startDateSetting) {
  const cycleDates = buildCycleDates(mode, startDateSetting, cycleCount);
  const activeCycleIndex = findActiveCycleIndex(cycleDates);
  cycleLabelsByDateKey = new Map();
  const cycles = getCycleElements();
  cycles.forEach((cycleElement, index) => {
    const dateLabel = cycleElement.querySelector(".cycle-date");
    if (!dateLabel) {
      return;
    }
    const cycleDate = cycleDates[index];
    if (cycleDate) {
      const cycleKey = `${cycleDate.getFullYear()}-${String(cycleDate.getMonth() + 1).padStart(2, "0")}-${String(cycleDate.getDate()).padStart(2, "0")}`;
      cycleLabelsByDateKey.set(cycleKey, `Цикл ${index + 1}`);
    }
    dateLabel.textContent = cycleDate ? `— ${formatDateForCycle(cycleDate)}` : "";
    cycleElement.classList.toggle("is-active-cycle", index === activeCycleIndex);
  });
}

function renderCalendar() {
  if (!calendarMonthLabel || !calendarDaysGrid) {
    return;
  }

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();

  calendarMonthLabel.textContent = `${calendarMonthNames[calendarMonth]} ${calendarYear}`;
  calendarDaysGrid.textContent = "";

  const offset = getMonthStartOffset(calendarYear, calendarMonth);
  const daysInMonth = getMonthDaysCount(calendarYear, calendarMonth);
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i += 1) {
    const dayCell = document.createElement("div");
    dayCell.className = "date-calendar-day";
    if (i < offset || i >= offset + daysInMonth) {
      dayCell.classList.add("is-empty");
      dayCell.textContent = "";
    } else {
      const dayNumber = i - offset + 1;
      dayCell.textContent = String(dayNumber);
      const dayKey = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
      if (workdayKeys.has(dayKey)) {
        dayCell.classList.add("is-workday");
        const cycleLabel = cycleLabelsByDateKey.get(dayKey);
        if (cycleLabel) {
          const cycleBadge = document.createElement("span");
          cycleBadge.className = "calendar-cycle-label";
          cycleBadge.textContent = cycleLabel;
          dayCell.appendChild(cycleBadge);
        }
      }
      if (
        calendarYear === todayYear &&
        calendarMonth === todayMonth &&
        dayNumber === todayDate
      ) {
        dayCell.classList.add("is-today");
      }
    }
    calendarDaysGrid.appendChild(dayCell);
  }
}

function getSavedGrafikMode() {
  const savedMode = localStorage.getItem(grafikModeStorageKey);
  return savedMode === "1/2" ? "1/2" : defaultGrafikMode;
}

function initializeGrafikModeSetting() {
  if (!grafikModeSelect) {
    return;
  }
  const mode = getSavedGrafikMode();
  grafikModeSelect.value = mode;
}

function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function normalizeStartDateInput() {
  if (!startDayInput || !startMonthSelect || !startYearInput) {
    return null;
  }

  const now = new Date();
  const monthValue = Number(startMonthSelect.value);
  const safeMonth = Number.isInteger(monthValue) && monthValue >= 0 && monthValue <= 11
    ? monthValue
    : now.getMonth();
  startMonthSelect.value = String(safeMonth);

  const yearValue = Number(startYearInput.value);
  const safeYear = Number.isInteger(yearValue) && yearValue >= 2000 && yearValue <= 2100
    ? yearValue
    : now.getFullYear();
  startYearInput.value = String(safeYear);

  const maxDay = getDaysInMonth(safeYear, safeMonth);
  const dayValue = Number(startDayInput.value);
  const safeDay = Number.isInteger(dayValue) && dayValue >= 1
    ? Math.min(dayValue, maxDay)
    : 1;
  startDayInput.value = String(safeDay);

  return { year: safeYear, month: safeMonth, day: safeDay };
}

function saveStartDateSetting(startDate) {
  localStorage.setItem(grafikStartDateStorageKey, JSON.stringify(startDate));
}

function loadStartDateSetting() {
  const raw = localStorage.getItem(grafikStartDateStorageKey);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Number.isInteger(parsed.year) &&
      Number.isInteger(parsed.month) &&
      Number.isInteger(parsed.day)
    ) {
      return parsed;
    }
  } catch (_) {
    /* ignore malformed local value */
  }
  return null;
}

function parseStartDateFromInputs() {
  if (!startDayInput || !startMonthSelect || !startYearInput) {
    return null;
  }
  const rawDay = startDayInput.value.trim();
  const rawYear = startYearInput.value.trim();
  const monthValue = Number(startMonthSelect.value);
  if (!rawDay || !rawYear || !Number.isInteger(monthValue) || monthValue < 0 || monthValue > 11) {
    return null;
  }
  const day = Number(rawDay);
  const year = Number(rawYear);
  if (!Number.isInteger(day) || !Number.isInteger(year) || year < 2000 || year > 2100) {
    return null;
  }
  const maxDay = getDaysInMonth(year, monthValue);
  if (day < 1 || day > maxDay) {
    return null;
  }
  return { year, month: monthValue, day };
}

function recalculateWorkdays(mode, startDateSetting) {
  workdayKeys = new Set();
  updateCycleDateLabels(mode, startDateSetting);
  if (!mode || !startDateSetting) {
    renderCalendar();
    return;
  }
  const workStep = mode === "1/2" ? 3 : 4;
  const startDate = new Date(startDateSetting.year, startDateSetting.month, startDateSetting.day);
  const endDate = new Date(startDateSetting.year, 11, 31);

  for (
    let cursorDate = new Date(startDate);
    cursorDate <= endDate;
    cursorDate.setDate(cursorDate.getDate() + workStep)
  ) {
    const key = `${cursorDate.getFullYear()}-${String(cursorDate.getMonth() + 1).padStart(2, "0")}-${String(cursorDate.getDate()).padStart(2, "0")}`;
    workdayKeys.add(key);
  }

  renderCalendar();
}

function initializeStartDateSetting() {
  if (!startDayInput || !startMonthSelect || !startYearInput) {
    return;
  }
  const saved = loadStartDateSetting();
  if (!saved) {
    return;
  }
  startDayInput.value = String(saved.day);
  startMonthSelect.value = String(saved.month);
  startYearInput.value = String(saved.year);
}

function loadJsonStorage(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    return fallback;
  }
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (_) {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getStatusColorByStatus(status) {
  const statusColorMap = {
    present: "#41d971",
    vacation: "#4da3ff",
    sick: "#ffffff",
    trip: "#f8db55"
  };
  return statusColorMap[status] || "";
}

function serializeFieldRows(container) {
  if (!container) {
    return [];
  }
  return Array.from(container.querySelectorAll(".field-row")).map((row) => {
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    return {
      name: input ? input.value.trim() : "",
      status: input ? input.dataset.status || "" : "",
      color: input ? input.style.color || "" : "",
      place: Number(placeSelect ? placeSelect.value || "0" : "0")
    };
  });
}

function applyFieldRowsState(container, rowsState, maxPlaces) {
  if (!container) {
    return;
  }
  const safeRows = Array.isArray(rowsState) && rowsState.length
    ? rowsState
    : [{ name: "", status: "", color: "", place: 0 }];

  container.textContent = "";
  safeRows.forEach((rowState) => {
    const row = createPersonFieldRow(maxPlaces);
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    const status = rowState.status || "";
    const color = rowState.color || getStatusColorByStatus(status);
    input.value = rowState.name || "";
    input.dataset.status = status;
    input.style.color = color;
    if (status === "present") {
      placeSelect.disabled = false;
    } else {
      placeSelect.disabled = true;
      placeSelect.value = "0";
    }
    container.appendChild(row);
  });

  refreshPlaceOptions(container);

  Array.from(container.querySelectorAll(".field-row")).forEach((row, index) => {
    const input = row.querySelector(".person-input");
    const placeSelect = row.querySelector(".place-select");
    const rowState = safeRows[index] || {};
    const place = Number(rowState.place || 0);
    if (input.dataset.status === "present" && Number.isInteger(place) && place >= 1 && place <= maxPlaces) {
      if (placeSelect.querySelector(`option[value="${String(place)}"]`)) {
        placeSelect.value = String(place);
      }
    }
  });

  refreshPlaceOptions(container);
}

function applyCycleStateSnapshot(savedCycleState) {
  if (!Array.isArray(savedCycleState)) {
    return;
  }
  for (let i = 0; i < cycleCount; i += 1) {
    const target = cycleState[i];
    const source = savedCycleState[i];
    if (!target || !source) {
      continue;
    }
    target.seniorPlaces = Array.isArray(source.seniorPlaces)
      ? source.seniorPlaces.slice(0, seniorPlacesCount)
      : Array(seniorPlacesCount).fill("0");
    target.sergeantPlaces = Array.isArray(source.sergeantPlaces)
      ? source.sergeantPlaces.slice(0, sergeantPlacesCount)
      : Array(sergeantPlacesCount).fill("0");
    while (target.seniorPlaces.length < seniorPlacesCount) {
      target.seniorPlaces.push("0");
    }
    while (target.sergeantPlaces.length < sergeantPlacesCount) {
      target.sergeantPlaces.push("0");
    }
  }
}

function createDefaultAppState() {
  return {
    people: {
      seniors: serializeFieldRows(starshiFields),
      sergeants: serializeFieldRows(menshiFields)
    },
    lists: {
      seniorList: seniorList.slice(),
      sergeantList: sergeantList.slice()
    },
    rotation: {
      pairHistory: loadJsonStorage(sergeantRotationPairHistoryStorageKey, []),
      placeHistoryByName: loadJsonStorage(sergeantRotationPlaceHistoryStorageKey, {}),
      lastPositionsHistory: loadJsonStorage(sergeantLastPositionsHistoryStorageKey, {})
    },
    grafik: {
      mode: getSavedGrafikMode(),
      startDate: loadStartDateSetting(),
      cycleState: cycleState.map((cycle) => ({
        seniorPlaces: cycle.seniorPlaces.slice(),
        sergeantPlaces: cycle.sergeantPlaces.slice()
      }))
    }
  };
}

function saveAppState() {
  if (isApplyingAppState) {
    return;
  }
  captureAllCyclePlaces();
  collectPresentPeople(starshiFields, seniorList, seniorPlacesCount);
  collectPresentPeople(menshiFields, sergeantList, sergeantPlacesCount);
  appState = {
    people: {
      seniors: serializeFieldRows(starshiFields),
      sergeants: serializeFieldRows(menshiFields)
    },
    lists: {
      seniorList: seniorList.slice(),
      sergeantList: sergeantList.slice()
    },
    rotation: {
      pairHistory: loadJsonStorage(sergeantRotationPairHistoryStorageKey, []),
      placeHistoryByName: loadJsonStorage(sergeantRotationPlaceHistoryStorageKey, {}),
      lastPositionsHistory: loadJsonStorage(sergeantLastPositionsHistoryStorageKey, {})
    },
    grafik: {
      mode: grafikModeSelect && grafikModeSelect.value === "1/2" ? "1/2" : defaultGrafikMode,
      startDate: parseStartDateFromInputs() || loadStartDateSetting(),
      cycleState: cycleState.map((cycle) => ({
        seniorPlaces: cycle.seniorPlaces.slice(),
        sergeantPlaces: cycle.sergeantPlaces.slice()
      }))
    }
  };
  localStorage.setItem(appStateStorageKey, JSON.stringify(appState));
}

function loadAppState() {
  const rawState = localStorage.getItem(appStateStorageKey);
  if (!rawState) {
    appState = createDefaultAppState();
    localStorage.setItem(appStateStorageKey, JSON.stringify(appState));
    return;
  }

  try {
    const parsedState = JSON.parse(rawState);
    appState = parsedState && typeof parsedState === "object" ? parsedState : createDefaultAppState();
  } catch (_) {
    appState = createDefaultAppState();
  }

  isApplyingAppState = true;
  const safePeople = appState.people || {};
  applyFieldRowsState(starshiFields, safePeople.seniors, seniorPlacesCount);
  applyFieldRowsState(menshiFields, safePeople.sergeants, sergeantPlacesCount);

  const safeGrafik = appState.grafik || {};
  const mode = safeGrafik.mode === "1/2" ? "1/2" : defaultGrafikMode;
  localStorage.setItem(grafikModeStorageKey, mode);
  if (grafikModeSelect) {
    grafikModeSelect.value = mode;
  }
  if (safeGrafik.startDate) {
    saveStartDateSetting(safeGrafik.startDate);
    if (startDayInput) {
      startDayInput.value = String(safeGrafik.startDate.day);
    }
    if (startMonthSelect) {
      startMonthSelect.value = String(safeGrafik.startDate.month);
    }
    if (startYearInput) {
      startYearInput.value = String(safeGrafik.startDate.year);
    }
  }

  const safeRotation = appState.rotation || {};
  saveJsonStorage(sergeantRotationPairHistoryStorageKey, safeRotation.pairHistory || []);
  saveJsonStorage(sergeantRotationPlaceHistoryStorageKey, safeRotation.placeHistoryByName || {});
  saveJsonStorage(sergeantLastPositionsHistoryStorageKey, safeRotation.lastPositionsHistory || {});

  applyCycleStateSnapshot(safeGrafik.cycleState);
  applyAllCyclePlaces();
  syncAllCyclesBySelectedPlace(false);
  collectPresentPeople(starshiFields, seniorList, seniorPlacesCount);
  collectPresentPeople(menshiFields, sergeantList, sergeantPlacesCount);
  renderPeopleCards(seniorPeopleGrid, seniorList);
  renderPeopleCards(sergeantPeopleGrid, sergeantList);
  renderPositionHistory(
    sergeantPeopleGrid,
    loadJsonStorage(sergeantLastPositionsHistoryStorageKey, {})
  );
  recalculateWorkdays(mode, safeGrafik.startDate || loadStartDateSetting());
  isApplyingAppState = false;
  saveAppState();
}

function getSergeantRows() {
  if (!menshiFields) {
    return [];
  }
  return Array.from(menshiFields.querySelectorAll(".field-row"));
}

function collectSergeantsForRotation() {
  return getSergeantRows()
    .map((row) => {
      const input = row.querySelector(".person-input");
      const placeSelect = row.querySelector(".place-select");
      const name = input ? input.value.trim() : "";
      const status = input ? input.dataset.status : "";
      const place = Number(placeSelect ? placeSelect.value || "0" : "0");
      return { row, input, placeSelect, name, status, place };
    })
    .filter((item) => item.name && item.status === "present");
}

function getParity(value) {
  return value % 2 === 0 ? "even" : "odd";
}

function getRequiredParity(placeHistory) {
  if (!Array.isArray(placeHistory) || placeHistory.length < 2) {
    return null;
  }
  const lastTwo = placeHistory.slice(-2);
  if (lastTwo.every((place) => getParity(place) === "even")) {
    return "odd";
  }
  if (lastTwo.every((place) => getParity(place) === "odd")) {
    return "even";
  }
  return null;
}

function buildPairKey(nameA, nameB) {
  return [nameA, nameB].sort((a, b) => a.localeCompare(b)).join("|");
}

function getPairSlotGroup(place) {
  return Math.floor((place - 1) / 2);
}

function extractPairsFromAssignment(assignmentMap) {
  const groupMembers = new Map();
  assignmentMap.forEach((place, name) => {
    const group = getPairSlotGroup(place);
    if (!groupMembers.has(group)) {
      groupMembers.set(group, []);
    }
    groupMembers.get(group).push(name);
  });
  const pairKeys = [];
  groupMembers.forEach((names) => {
    if (names.length >= 2) {
      pairKeys.push(buildPairKey(names[0], names[1]));
    }
  });
  return pairKeys;
}

function shuffleArray(source) {
  const result = source.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function checkParityConstraint(name, place, placeHistoryByName, enforceParity) {
  if (!enforceParity) {
    return true;
  }
  const requiredParity = getRequiredParity(placeHistoryByName[name]);
  if (!requiredParity) {
    return true;
  }
  return getParity(place) === requiredParity;
}

function checkPairRepetitionConstraint(assignmentMap, forbiddenPairSet) {
  const pairKeys = extractPairsFromAssignment(assignmentMap);
  return !pairKeys.some((pairKey) => forbiddenPairSet.has(pairKey));
}

function generateCandidateAssignment(sergeants) {
  const places = Array.from({ length: sergeantPlacesCount }, (_, index) => index + 1);
  const shuffledSergeants = shuffleArray(sergeants);
  const shuffledPlaces = shuffleArray(places).slice(0, shuffledSergeants.length);
  const assignmentMap = new Map();
  shuffledSergeants.forEach((sergeant, index) => {
    assignmentMap.set(sergeant.name, shuffledPlaces[index]);
  });
  return assignmentMap;
}

function validateRotation(assignmentMap, placeHistoryByName, forbiddenPairSet, enforceParity) {
  for (const [name, place] of assignmentMap.entries()) {
    if (!checkParityConstraint(name, place, placeHistoryByName, enforceParity)) {
      return false;
    }
  }
  return checkPairRepetitionConstraint(assignmentMap, forbiddenPairSet);
}

function hasThreeSameParityInRow(name, currentPlace, placeHistoryByName) {
  const history = Array.isArray(placeHistoryByName[name]) ? placeHistoryByName[name] : [];
  if (history.length < 2) {
    return false;
  }
  const recentPlaces = history.slice(-2);
  const firstParity = getParity(recentPlaces[0]);
  const secondParity = getParity(recentPlaces[1]);
  const currentParity = getParity(currentPlace);
  return firstParity === secondParity && secondParity === currentParity;
}

function getParityConflictType(name, currentPlace, placeHistoryByName) {
  const history = Array.isArray(placeHistoryByName[name]) ? placeHistoryByName[name] : [];
  if (history.length < 2) {
    return null;
  }
  const recentPlaces = history.slice(-2);
  const firstParity = getParity(recentPlaces[0]);
  const secondParity = getParity(recentPlaces[1]);
  const currentParity = getParity(currentPlace);
  if (firstParity === secondParity && secondParity === currentParity) {
    return currentParity === "even" ? "evenStreak" : "oddStreak";
  }
  return null;
}

function collectParityConflictNames(assignmentMap, placeHistoryByName) {
  const conflictNames = [];
  assignmentMap.forEach((place, name) => {
    if (hasThreeSameParityInRow(name, place, placeHistoryByName)) {
      conflictNames.push(name);
    }
  });
  return conflictNames;
}

function collectParityConflictsDetailed(assignmentMap, placeHistoryByName) {
  const conflicts = [];
  assignmentMap.forEach((place, name) => {
    const type = getParityConflictType(name, place, placeHistoryByName);
    if (!type) {
      return;
    }
    conflicts.push({
      name,
      place,
      placeParity: getParity(place),
      type
    });
  });
  return conflicts;
}

function swapAssignmentPlaces(assignmentMap, firstName, secondName) {
  const swappedMap = new Map(assignmentMap);
  const firstPlace = swappedMap.get(firstName);
  const secondPlace = swappedMap.get(secondName);
  if (!firstPlace || !secondPlace) {
    return swappedMap;
  }
  swappedMap.set(firstName, secondPlace);
  swappedMap.set(secondName, firstPlace);
  return swappedMap;
}

function hasNewParityConflicts(previousConflicts, nextConflicts) {
  const previousConflictSet = new Set(previousConflicts);
  return nextConflicts.some((name) => !previousConflictSet.has(name));
}

function fixParityConflictsAfterShuffle(assignmentMap, placeHistoryByName, forbiddenPairSet) {
  let fixedMap = new Map(assignmentMap);
  const allNames = Array.from(fixedMap.keys());
  const maxPasses = allNames.length * allNames.length;

  for (let passIndex = 0; passIndex < maxPasses; passIndex += 1) {
    const currentConflicts = collectParityConflictsDetailed(fixedMap, placeHistoryByName);
    if (!currentConflicts.length) {
      console.log("[fixParity] Конфліктів не залишилось, завершено.");
      return fixedMap;
    }

    console.log("[fixParity] Поточні конфлікти:", currentConflicts);
    const currentConflictNameSet = new Set(currentConflicts.map((conflict) => conflict.name));
    let hasAppliedSwap = false;

    for (const conflicted of currentConflicts) {
      const targetParity = conflicted.type === "evenStreak" ? "odd" : "even";
      const oppositeConflictType = conflicted.type === "evenStreak" ? "oddStreak" : "evenStreak";
      console.log(
        `[fixParity] Обробка конфлікту: ${conflicted.name}, place=${conflicted.place}, type=${conflicted.type}, шукаю цільову парність=${targetParity}`
      );

      const prioritizedCandidates = currentConflicts
        .filter((candidate) => {
          if (candidate.name === conflicted.name) {
            return false;
          }
          if (candidate.type !== oppositeConflictType) {
            return false;
          }
          return candidate.placeParity === targetParity;
        })
        .map((candidate) => candidate.name);

      const fallbackCandidates = allNames.filter((candidateName) => {
        if (candidateName === conflicted.name) {
          return false;
        }
        const candidatePlace = fixedMap.get(candidateName);
        return getParity(candidatePlace) === targetParity;
      });

      const candidateNames = [];
      [...prioritizedCandidates, ...fallbackCandidates].forEach((candidateName) => {
        if (!candidateNames.includes(candidateName)) {
          candidateNames.push(candidateName);
        }
      });

      for (const candidateName of candidateNames) {
        const conflictedCurrentPlace = fixedMap.get(conflicted.name);
        const candidateCurrentPlace = fixedMap.get(candidateName);
        console.log(
          `[fixParity] Пробую swap: ${conflicted.name}(${conflictedCurrentPlace}) <-> ${candidateName}(${candidateCurrentPlace})`
        );

        const swappedMap = swapAssignmentPlaces(fixedMap, conflicted.name, candidateName);
        const conflictedSwappedPlace = swappedMap.get(conflicted.name);
        const candidateSwappedPlace = swappedMap.get(candidateName);

        if (hasThreeSameParityInRow(conflicted.name, conflictedSwappedPlace, placeHistoryByName)) {
          console.log(
            `[fixParity] Swap відхилено: ${conflicted.name} після swap має 3 однакові парності підряд`
          );
          continue;
        }

        if (hasThreeSameParityInRow(candidateName, candidateSwappedPlace, placeHistoryByName)) {
          console.log(
            `[fixParity] Swap відхилено: ${candidateName} після swap має 3 однакові парності підряд`
          );
          continue;
        }

        if (!checkPairRepetitionConstraint(swappedMap, forbiddenPairSet)) {
          console.log("[fixParity] Swap відхилено: порушення правила повторення пар");
          continue;
        }

        const nextConflictNames = collectParityConflictNames(swappedMap, placeHistoryByName);
        if (hasNewParityConflicts(Array.from(currentConflictNameSet), nextConflictNames)) {
          console.log(
            "[fixParity] Swap відхилено: створює нові parity-конфлікти для інших людей",
            nextConflictNames
          );
          continue;
        }

        console.log(
          `[fixParity] Swap успішний: ${conflicted.name}(${conflictedCurrentPlace} -> ${conflictedSwappedPlace}), ${candidateName}(${candidateCurrentPlace} -> ${candidateSwappedPlace})`
        );
        fixedMap = swappedMap;
        hasAppliedSwap = true;
        break;
      }

      if (hasAppliedSwap) {
        break;
      }
      console.log(`[fixParity] Для ${conflicted.name} валідний swap не знайдено на цьому проході.`);
    }

    if (!hasAppliedSwap) {
      console.log("[fixParity] Немає більше валідних swap, завершую з поточним станом.");
      return fixedMap;
    }
  }

  console.log("[fixParity] Досягнуто ліміт проходів, завершую з поточним станом.");
  return fixedMap;
}

function buildCandidateAssignment(sergeants, placeHistoryByName, forbiddenPairSet, enforceParity) {
  const maxGenerationAttempts = 4000;
  for (let attempt = 0; attempt < maxGenerationAttempts; attempt += 1) {
    const assignmentMap = generateCandidateAssignment(sergeants);
    if (validateRotation(assignmentMap, placeHistoryByName, forbiddenPairSet, enforceParity)) {
      return assignmentMap;
    }
  }
  return null;
}

function applySergeantAssignment(sergeants, assignmentMap) {
  sergeants.forEach((sergeant) => {
    if (!sergeant.placeSelect || !sergeant.input) {
      return;
    }
    const place = assignmentMap.get(sergeant.name);
    if (!place) {
      return;
    }
    sergeant.input.dataset.status = "present";
    sergeant.placeSelect.disabled = false;
    sergeant.placeSelect.value = String(place);
  });
}

function updateSergeantRotationHistory(assignmentMap) {
  const pairHistory = loadJsonStorage(sergeantRotationPairHistoryStorageKey, []);
  const placeHistoryByName = loadJsonStorage(sergeantRotationPlaceHistoryStorageKey, {});
  const pairKeys = extractPairsFromAssignment(assignmentMap);

  pairHistory.push(pairKeys);
  while (pairHistory.length > 2) {
    pairHistory.shift();
  }

  assignmentMap.forEach((place, name) => {
    const current = Array.isArray(placeHistoryByName[name]) ? placeHistoryByName[name] : [];
    current.push(place);
    placeHistoryByName[name] = current.slice(-2);
  });

  saveJsonStorage(sergeantRotationPairHistoryStorageKey, pairHistory);
  saveJsonStorage(sergeantRotationPlaceHistoryStorageKey, placeHistoryByName);
}

function rotateSergeants() {
  const sergeants = collectSergeantsForRotation();
  if (!sergeants.length) {
    return;
  }

  const pairHistory = loadJsonStorage(sergeantRotationPairHistoryStorageKey, []);
  const forbiddenPairSet = new Set(pairHistory.flat());
  const placeHistoryByName = loadJsonStorage(sergeantRotationPlaceHistoryStorageKey, {});

  let assignmentMap = buildCandidateAssignment(sergeants, placeHistoryByName, forbiddenPairSet, true);
  if (!assignmentMap) {
    assignmentMap = buildCandidateAssignment(sergeants, placeHistoryByName, forbiddenPairSet, false);
  }
  if (!assignmentMap) {
    return;
  }

  assignmentMap = fixParityConflictsAfterShuffle(assignmentMap, placeHistoryByName, forbiddenPairSet);

  applyShufflePositionsToAllTab(assignmentMap);
  sortSergeantRowsByCurrentPlace();
  refreshPlaceOptions(menshiFields);
  updateSergeantRotationHistory(assignmentMap);
  updatePositionHistory(assignmentMap);

  collectPresentPeople(starshiFields, seniorList, seniorPlacesCount);
  renderPeopleCards(seniorPeopleGrid, seniorList);
  syncSergeantPeopleTabFromAllTab();
  saveAppState();
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activateTab(button.dataset.tab);
  });
});

if (settingsToggleBtn) {
  settingsToggleBtn.addEventListener("click", () => {
    if (!settingsBackdrop || settingsBackdrop.hidden) {
      openSettingsMenu();
    } else {
      closeSettingsMenu();
    }
  });
}

if (settingsDateLink) {
  settingsDateLink.addEventListener("click", () => {
    openDateView();
  });
}

if (closeDateViewBtn) {
  closeDateViewBtn.addEventListener("click", () => {
    activateTab(currentTab);
  });
}

if (calendarPrevBtn) {
  calendarPrevBtn.addEventListener("click", () => {
    calendarMonth -= 1;
    if (calendarMonth < 0) {
      calendarMonth = 11;
      calendarYear -= 1;
    }
    renderCalendar();
  });
}

if (calendarNextBtn) {
  calendarNextBtn.addEventListener("click", () => {
    calendarMonth += 1;
    if (calendarMonth > 11) {
      calendarMonth = 0;
      calendarYear += 1;
    }
    renderCalendar();
  });
}

if (grafikModeSelect) {
  grafikModeSelect.addEventListener("change", () => {
    const mode = grafikModeSelect.value === "1/2" ? "1/2" : defaultGrafikMode;
    grafikModeSelect.value = mode;
  });
}

if (saveDateSettingsBtn) {
  saveDateSettingsBtn.addEventListener("click", () => {
    const mode = grafikModeSelect && grafikModeSelect.value === "1/2" ? "1/2" : defaultGrafikMode;
    const startDateSetting = parseStartDateFromInputs();
    if (!startDateSetting) {
      return;
    }
    localStorage.setItem(grafikModeStorageKey, mode);
    saveStartDateSetting(startDateSetting);
    recalculateWorkdays(mode, startDateSetting);
    saveAppState();
  });
}

if (rotateSergeantsBtn) {
  rotateSergeantsBtn.addEventListener("click", () => {
    rotateSergeants();
  });
}

setupFieldSection(starshiFields, addStarshiBtn, seniorPlacesCount);
setupFieldSection(menshiFields, addMenshiBtn, sergeantPlacesCount);
initializePeopleCards(seniorPeopleGrid);
initializePeopleCards(sergeantPeopleGrid);
syncSergeantPeopleTabFromAllTab();
initializeGrafikCycles();
renderCalendar();
loadAppState();

if (deleteToggleBtn && vsiTab) {
  deleteToggleBtn.addEventListener("click", () => {
    isDeleteMode = !isDeleteMode;
    vsiTab.classList.toggle("delete-mode", isDeleteMode);
    deleteToggleBtn.classList.toggle("is-active", isDeleteMode);
    if (!isDeleteMode) {
      closeOpenedMenu();
    }
  });
}

if (saveAllBtn) {
  saveAllBtn.addEventListener("click", () => {
    sortSergeantRowsByCurrentPlace();
    refreshPlaceOptions(menshiFields);
    collectPresentPeople(starshiFields, seniorList, seniorPlacesCount);
    collectPresentPeople(menshiFields, sergeantList, sergeantPlacesCount);
    renderPeopleCards(seniorPeopleGrid, seniorList);
    renderPeopleCards(sergeantPeopleGrid, sergeantList);
    renderPositionHistory(
      sergeantPeopleGrid,
      loadJsonStorage(sergeantLastPositionsHistoryStorageKey, {})
    );
    saveAppState();
  });
}

if (savePeopleBtn) {
  savePeopleBtn.addEventListener("click", () => {
    syncAllCyclesBySelectedPlace(true);
    captureAllCyclePlaces();
    saveAppState();
  });
}

if (saveGrafikBtn) {
  saveGrafikBtn.addEventListener("click", () => {
    captureAllCyclePlaces();
    applyAllCyclePlaces();
    syncAllCyclesBySelectedPlace(false);
    captureAllCyclePlaces();
    saveAppState();
  });
}

document.addEventListener("click", (event) => {
  const clickedInMenu = event.target.closest(".status-menu");
  const clickedMenuButton = event.target.closest(".status-btn");
  if (!clickedInMenu && !clickedMenuButton) {
    closeOpenedMenu();
  }

  if (activeView === "tabs") {
    return;
  }

  const clickedHeaderGear = event.target.closest("#settings-toggle");
  if (clickedHeaderGear) {
    return;
  }

  if (event.target.closest(".footer-nav")) {
    activateTab(currentTab);
  }
});

if (settingsBackdrop) {
  settingsBackdrop.addEventListener("click", (event) => {
    const clickedInsideMenu = settingsMenu && settingsMenu.contains(event.target);
    if (!clickedInsideMenu) {
      closeSettingsMenu();
    }
  });
}

if (settingsMenu) {
  settingsMenu.addEventListener("click", (event) => {
    event.stopPropagation();
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      /* no-op for visual prototype */
    });
  });
}
