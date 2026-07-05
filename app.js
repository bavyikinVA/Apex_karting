const state = {
  slots: mockSlots,
  filters: {
    date: "",
    trackType: "all",
    onlyAvailable: false,
  },
  selectedSlotId: null,
};

const elements = {
  dateFilter: document.getElementById("dateFilter"),
  trackFilter: document.getElementById("trackFilter"),
  availableOnlyFilter: document.getElementById("availableOnlyFilter"),
  resetFiltersButton: document.getElementById("resetFiltersButton"),
  slotsList: document.getElementById("slotsList"),
  slotsCounter: document.getElementById("slotsCounter"),
  slotDetails: document.getElementById("slotDetails"),
};

function initApp() {
  bindEvents();
  render();
}

function bindEvents() {
  elements.dateFilter.addEventListener("change", (event) => {
    state.filters.date = event.target.value;
    state.selectedSlotId = null;
    render();
  });

  elements.trackFilter.addEventListener("change", (event) => {
    state.filters.trackType = event.target.value;
    state.selectedSlotId = null;
    render();
  });

  elements.availableOnlyFilter.addEventListener("change", (event) => {
    state.filters.onlyAvailable = event.target.checked;
    state.selectedSlotId = null;
    render();
  });

  elements.resetFiltersButton.addEventListener("click", () => {
    state.filters = {
      date: "",
      trackType: "all",
      onlyAvailable: false,
    };

    state.selectedSlotId = null;

    elements.dateFilter.value = "";
    elements.trackFilter.value = "all";
    elements.availableOnlyFilter.checked = false;

    render();
  });
}

function render() {
  const filteredSlots = filterSlots(state.slots, state.filters);

  renderSlotsCounter(filteredSlots.length);
  renderSlotsList(filteredSlots);
  renderSlotDetails();
}

function renderSlotsCounter(count) {
  if (count === 0) {
    elements.slotsCounter.textContent = "Нет подходящих заездов";
    return;
  }

  elements.slotsCounter.textContent = `Найдено заездов: ${count}`;
}

function renderSlotsList(slots) {
  if (slots.length === 0) {
    elements.slotsList.innerHTML = `
      <div class="empty-state">
        <h3>Пока нет доступных заездов</h3>
        <p>Попробуйте выбрать другую дату или сбросить фильтры.</p>
      </div>
    `;
    return;
  }

  elements.slotsList.innerHTML = slots.map(createSlotCardMarkup).join("");

  document.querySelectorAll("[data-slot-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSlotId = button.dataset.slotId;
      renderSlotDetails();

      elements.slotDetails.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  });
}

function createSlotCardMarkup(slot) {
  const statusType = getSlotStatusType(slot);
  const isDisabled = !isSlotAvailable(slot);
  const cardClass = [
    "slot-card",
    slot.status === SLOT_STATUSES.CANCELLED ? "cancelled" : "",
    slot.freeKarts <= 0 ? "full" : "",
  ].join(" ");

  return `
    <article class="${cardClass}">
      <div class="slot-top">
        <div>
          <h3 class="slot-title">${slot.track.name}</h3>
          <p class="slot-meta">
            ${formatDateTime(slot.startAt)} · ${getDifficultyLabel(slot.track.difficulty)}
          </p>
        </div>

        <span class="badge ${statusType === "danger" ? "danger" : statusType === "warning" ? "warning" : ""}">
          ${getSlotStatusLabel(slot)}
        </span>
      </div>

      <div class="slot-info">
        <div class="info-item">
          <span class="info-label">Трасса</span>
          <span class="info-value">${getTrackTypeLabel(slot.track.type)}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Маршал</span>
          <span class="info-value">${slot.marshal.name}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Свободно картов</span>
          <span class="info-value">${slot.freeKarts} из ${slot.totalKarts}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Цена</span>
          <span class="info-value">${formatPrice(slot.price)}</span>
        </div>
      </div>

      <div class="slot-actions">
        <button
          class="primary-button"
          type="button"
          data-slot-id="${slot.id}"
          ${isDisabled ? "disabled" : ""}
        >
          Подробнее
        </button>
      </div>
    </article>
  `;
}

function renderSlotDetails() {
  const slot = state.slots.find((item) => item.id === state.selectedSlotId);

  if (!slot) {
    elements.slotDetails.classList.add("hidden");
    elements.slotDetails.innerHTML = "";
    return;
  }

  elements.slotDetails.classList.remove("hidden");

  elements.slotDetails.innerHTML = `
    <h2>Детали заезда</h2>

    <div class="details-grid">
      <div class="info-item">
        <span class="info-label">Дата и время</span>
        <span class="info-value">${formatDateTime(slot.startAt)}</span>
      </div>

      <div class="info-item">
        <span class="info-label">Трасса</span>
        <span class="info-value">${slot.track.name}</span>
      </div>

      <div class="info-item">
        <span class="info-label">Сложность</span>
        <span class="info-value">${getDifficultyLabel(slot.track.difficulty)}</span>
      </div>

      <div class="info-item">
        <span class="info-label">Маршал</span>
        <span class="info-value">${slot.marshal.name}</span>
      </div>

      <div class="info-item">
        <span class="info-label">Заезд</span>
        <span class="info-value">${slot.durationMinutes} мин + инструктаж ${slot.briefingMinutes} мин</span>
      </div>

      <div class="info-item">
        <span class="info-label">Свободные места</span>
        <span class="info-value">${slot.freeKarts} из ${slot.totalKarts}</span>
      </div>

      <div class="info-item">
        <span class="info-label">Прокатная экипировка</span>
        <span class="info-value">${slot.freeRentalEquipment} комплектов</span>
      </div>

      <div class="info-item">
        <span class="info-label">Цена</span>
        <span class="info-value">${formatPrice(slot.price)}</span>
      </div>
    </div>

    <p>${slot.track.description}</p>

    <p>
      <strong>Адрес:</strong> ${slot.address}<br />
      <strong>Место сбора:</strong> ${slot.meetingPoint}
    </p>

    ${
      slot.status === SLOT_STATUSES.CANCELLED
        ? `<p class="badge danger">Причина отмены: ${slot.cancelReason}</p>`
        : ""
    }
  `;
}

initApp();