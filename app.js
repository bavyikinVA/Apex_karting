const state = {
  slots: mockSlots,
  bookings: [],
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

  bookingPanel: document.getElementById("bookingPanel"),
  bookingForm: document.getElementById("bookingForm"),
  bookingSlotSummary: document.getElementById("bookingSlotSummary"),
  customerNameInput: document.getElementById("customerNameInput"),
  customerPhoneInput: document.getElementById("customerPhoneInput"),
  participantsCountInput: document.getElementById("participantsCountInput"),
  bookingTotal: document.getElementById("bookingTotal"),
  bookingSuccess: document.getElementById("bookingSuccess"),

  bookingsList: document.getElementById("bookingsList"),

  customerNameError: document.getElementById("customerNameError"),
  customerPhoneError: document.getElementById("customerPhoneError"),
  participantsCountError: document.getElementById("participantsCountError"),
  equipmentOptionError: document.getElementById("equipmentOptionError"),
  slotError: document.getElementById("slotError"),
};

function initApp() {
  bindEvents();
  render();
}

function bindEvents() {
  elements.dateFilter.addEventListener("change", (event) => {
    state.filters.date = event.target.value;
    state.selectedSlotId = null;
    hideBookingPanel();
    render();
  });

  elements.trackFilter.addEventListener("change", (event) => {
    state.filters.trackType = event.target.value;
    state.selectedSlotId = null;
    hideBookingPanel();
    render();
  });

  elements.availableOnlyFilter.addEventListener("change", (event) => {
    state.filters.onlyAvailable = event.target.checked;
    state.selectedSlotId = null;
    hideBookingPanel();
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

    hideBookingPanel();
    render();
  });

  elements.bookingForm.addEventListener("submit", handleBookingSubmit);

  elements.participantsCountInput.addEventListener("input", updateBookingTotal);

  document
    .querySelectorAll('input[name="equipmentOption"]')
    .forEach((input) => {
      input.addEventListener("change", updateBookingTotal);
    });
}

function render() {
  const filteredSlots = filterSlots(state.slots, state.filters);

  renderSlotsCounter(filteredSlots.length);
  renderSlotsList(filteredSlots);
  renderSlotDetails();
  renderBookingsList();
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
      hideBookingPanel();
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
  const slot = getSelectedSlot();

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

    ${
      isSlotAvailable(slot)
        ? `<button id="openBookingButton" class="primary-button" type="button">Забронировать</button>`
        : ""
    }
  `;

  const openBookingButton = document.getElementById("openBookingButton");

  if (openBookingButton) {
    openBookingButton.addEventListener("click", () => {
      showBookingPanel(slot);
    });
  }
}

function showBookingPanel(slot) {
  elements.bookingPanel.classList.remove("hidden");
  elements.bookingSuccess.classList.add("hidden");
  elements.bookingSuccess.innerHTML = "";

  clearBookingErrors();

  elements.bookingForm.reset();
  elements.participantsCountInput.value = 1;

  elements.bookingSlotSummary.textContent = `${slot.track.name} · ${formatDateTime(slot.startAt)} · свободно мест: ${slot.freeKarts}`;

  updateBookingTotal();

  elements.bookingPanel.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function hideBookingPanel() {
  elements.bookingPanel.classList.add("hidden");
  elements.bookingSuccess.classList.add("hidden");
  elements.bookingSuccess.innerHTML = "";
}

function handleBookingSubmit(event) {
  event.preventDefault();

  const slot = getSelectedSlot();

  if (!slot) {
    return;
  }

  const formData = getBookingFormData();
  const errors = validateBookingForm(slot, formData);

  renderBookingErrors(errors);

  if (hasValidationErrors(errors)) {
    return;
  }

  const booking = createBooking(slot, formData);

  state.bookings.push(booking);

  state.slots = state.slots.map((item) => {
    if (item.id !== slot.id) {
      return item;
    }

    return applyBookingToSlot(item, booking);
  });

  state.selectedSlotId = slot.id;

  elements.bookingPanel.classList.add("hidden");
  renderBookingSuccess(booking);
  render();
}

function getBookingFormData() {
  const equipmentOptionInput = document.querySelector(
    'input[name="equipmentOption"]:checked'
  );

  return {
    customerName: elements.customerNameInput.value,
    customerPhone: elements.customerPhoneInput.value,
    participantsCount: elements.participantsCountInput.value,
    equipmentOption: equipmentOptionInput ? equipmentOptionInput.value : "",
  };
}

function renderBookingErrors(errors) {
  clearBookingErrors();

  elements.customerNameError.textContent = errors.customerName || "";
  elements.customerPhoneError.textContent = errors.customerPhone || "";
  elements.participantsCountError.textContent = errors.participantsCount || "";
  elements.equipmentOptionError.textContent = errors.equipmentOption || "";
  elements.slotError.textContent = errors.slot || "";
}

function clearBookingErrors() {
  elements.customerNameError.textContent = "";
  elements.customerPhoneError.textContent = "";
  elements.participantsCountError.textContent = "";
  elements.equipmentOptionError.textContent = "";
  elements.slotError.textContent = "";
}

function updateBookingTotal() {
  const slot = getSelectedSlot();

  if (!slot || elements.bookingPanel.classList.contains("hidden")) {
    return;
  }

  const formData = getBookingFormData();
  const participantsCount = Number(formData.participantsCount);

  if (!Number.isInteger(participantsCount) || participantsCount < 1) {
    elements.bookingTotal.textContent =
      "Итоговая стоимость появится после выбора количества участников";
    return;
  }

  if (participantsCount > slot.freeKarts) {
    elements.bookingTotal.textContent = `Нельзя забронировать ${participantsCount} мест: свободно только ${slot.freeKarts}`;
    return;
  }

  if (
    formData.equipmentOption === EQUIPMENT_OPTIONS.RENTAL &&
    participantsCount > slot.freeRentalEquipment
  ) {
    elements.bookingTotal.textContent = `Прокатной экипировки осталось комплектов: ${slot.freeRentalEquipment}`;
    return;
  }

  const total = calculateBookingTotal(
    slot,
    participantsCount,
    formData.equipmentOption
  );

  elements.bookingTotal.textContent = `Итого: ${formatPrice(total)}`;
}

function renderBookingSuccess(booking) {
  elements.bookingSuccess.classList.remove("hidden");

  elements.bookingSuccess.innerHTML = `
    <h2>Бронь создана</h2>
    <p>
      Код брони:
      <span class="success-code">${booking.code}</span>
    </p>
    <p>
      ${booking.slotSnapshot.trackName} · ${formatDateTime(booking.slotSnapshot.startAt)}<br />
      Участников: ${booking.participantsCount}<br />
      Экипировка: ${getEquipmentLabel(booking.equipmentOption)}<br />
      Итого: ${formatPrice(booking.priceTotal)}
    </p>
    <p class="muted">
      Оплата производится на месте: наличными или переводом.
    </p>
  `;

  elements.bookingSuccess.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function renderBookingsList() {
  if (state.bookings.length === 0) {
    elements.bookingsList.innerHTML = `
      <div class="empty-state">
        <h3>У вас пока нет бронирований</h3>
        <p>Выберите доступный заезд и оформите бронь.</p>
      </div>
    `;
    return;
  }

  const sortedBookings = [...state.bookings].sort(
    (a, b) => new Date(a.slotSnapshot.startAt) - new Date(b.slotSnapshot.startAt)
  );

  elements.bookingsList.innerHTML = sortedBookings
    .map(createBookingCardMarkup)
    .join("");

  document.querySelectorAll("[data-cancel-booking-id]").forEach((button) => {
    button.addEventListener("click", () => {
      handleCancelBooking(button.dataset.cancelBookingId);
    });
  });
}

function createBookingCardMarkup(booking) {
  const statusType = getBookingStatusType(booking.status);
  const isCancelled =
    booking.status === BOOKING_STATUSES.CANCELLED_BY_CLIENT ||
    booking.status === BOOKING_STATUSES.CANCELLED_BY_CENTER;

  const cancelAllowed = canCancelBooking(booking);
  const cancelReason = getCancelForbiddenReason(booking);

  return `
    <article class="booking-card ${isCancelled ? "cancelled" : ""}">
      <div class="booking-card-top">
        <div>
          <h3>${booking.slotSnapshot.trackName}</h3>
          <p class="slot-meta">
            ${formatDateTime(booking.slotSnapshot.startAt)} · код <span class="booking-code">${booking.code}</span>
          </p>
        </div>

        <span class="badge ${statusType === "danger" ? "danger" : statusType === "warning" ? "warning" : ""}">
          ${getBookingStatusLabel(booking.status)}
        </span>
      </div>

      <div class="slot-info">
        <div class="info-item">
          <span class="info-label">Участники</span>
          <span class="info-value">${booking.participantsCount}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Экипировка</span>
          <span class="info-value">${getEquipmentLabel(booking.equipmentOption)}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Маршал</span>
          <span class="info-value">${booking.slotSnapshot.marshalName}</span>
        </div>

        <div class="info-item">
          <span class="info-label">Итого</span>
          <span class="info-value">${formatPrice(booking.priceTotal)}</span>
        </div>
      </div>

      <p>
        <strong>Адрес:</strong> ${booking.slotSnapshot.address}<br />
        <strong>Место сбора:</strong> ${booking.slotSnapshot.meetingPoint}
      </p>

      ${
        booking.status === BOOKING_STATUSES.ACTIVE && !cancelAllowed
          ? `<div class="notice">${cancelReason}</div>`
          : ""
      }

      ${
        booking.status === BOOKING_STATUSES.CANCELLED_BY_CLIENT
          ? `<div class="notice">Бронь отменена клиентом. Места возвращены в доступные.</div>`
          : ""
      }

      <div class="booking-actions">
        ${
          booking.status === BOOKING_STATUSES.ACTIVE
            ? `
              <button
                class="danger-button"
                type="button"
                data-cancel-booking-id="${booking.id}"
                ${cancelAllowed ? "" : "disabled"}
              >
                Отменить бронь
              </button>
            `
            : ""
        }
      </div>
    </article>
  `;
}

function handleCancelBooking(bookingId) {
  const booking = state.bookings.find((item) => item.id === bookingId);

  if (!booking) {
    return;
  }

  if (!canCancelBooking(booking)) {
    render();
    return;
  }

  const confirmed = window.confirm(
    "Отменить бронь? Места снова станут доступными для других клиентов."
  );

  if (!confirmed) {
    return;
  }

  state.bookings = state.bookings.map((item) => {
    if (item.id !== bookingId) {
      return item;
    }

    return cancelBooking(item);
  });

  state.slots = state.slots.map((slot) => {
    if (slot.id !== booking.slotId) {
      return slot;
    }

    return restoreSlotAfterBookingCancel(slot, booking);
  });

  render();
}

function getSelectedSlot() {
  return state.slots.find((item) => item.id === state.selectedSlotId);
}

initApp();