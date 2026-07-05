let isSubmitting = false;

const state = {
  slots: mockSlots,
  bookings: [],
  filters: { date: "", trackType: "all", onlyAvailable: false },
  selectedSlotId: null,
  activeView: "slots",
  isLoading: true,
  error: null,
  apiMode: false,
  currentUser: null,
};

const elements = {
  tabs: document.querySelectorAll("[data-view]"),
  slotsView: document.getElementById("slotsView"),
  bookingsView: document.getElementById("bookingsView"),
  profileView: document.getElementById("profileView"),
  dateFilter: document.getElementById("dateFilter"),
  trackFilter: document.getElementById("trackFilter"),
  availableOnlyFilter: document.getElementById("availableOnlyFilter"),
  resetFiltersButton: document.getElementById("resetFiltersButton"),
  resetDemoButton: document.getElementById("resetDemoButton"),
  slotsList: document.getElementById("slotsList"),
  slotsCounter: document.getElementById("slotsCounter"),
  slotDetails: document.getElementById("slotDetails"),
  bookingOverlay: document.getElementById("bookingOverlay"),
  bookingPanel: document.getElementById("bookingPanel"),
  bookingForm: document.getElementById("bookingForm"),
  bookingSlotSummary: document.getElementById("bookingSlotSummary"),
  closeBookingButton: document.getElementById("closeBookingButton"),
  customerNameInput: document.getElementById("customerNameInput"),
  customerPhoneInput: document.getElementById("customerPhoneInput"),
  participantsCountInput: document.getElementById("participantsCountInput"),
  submitBookingButton: document.getElementById("submitBookingButton"),
  bookingTotal: document.getElementById("bookingTotal"),
  bookingSuccess: document.getElementById("bookingSuccess"),
  bookingsList: document.getElementById("bookingsList"),
  customerNameError: document.getElementById("customerNameError"),
  customerPhoneError: document.getElementById("customerPhoneError"),
  participantsCountError: document.getElementById("participantsCountError"),
  equipmentOptionError: document.getElementById("equipmentOptionError"),
  slotError: document.getElementById("slotError"),
  authPanel: document.getElementById("authPanel"),
  profilePanel: document.getElementById("profilePanel"),
  loginPhoneInput: document.getElementById("loginPhoneInput"),
  loginNameInput: document.getElementById("loginNameInput"),
  loginCodeInput: document.getElementById("loginCodeInput"),
  loginPhoneError: document.getElementById("loginPhoneError"),
  loginCodeError: document.getElementById("loginCodeError"),
  requestCodeButton: document.getElementById("requestCodeButton"),
  confirmLoginButton: document.getElementById("confirmLoginButton"),
  profileName: document.getElementById("profileName"),
  profilePhone: document.getElementById("profilePhone"),
  profileNameInput: document.getElementById("profileNameInput"),
  profileActiveCount: document.getElementById("profileActiveCount"),
  profileTotalCount: document.getElementById("profileTotalCount"),
  saveProfileButton: document.getElementById("saveProfileButton"),
  logoutButton: document.getElementById("logoutButton"),
};

async function initApp() {
  hydrateState();
  bindEvents();
  render();
  await loadSlots();
  if (state.currentUser) await loadBookingsForCurrentUser();
  state.isLoading = false;
  render();
}

function hydrateState() {
  state.currentUser = loadUserFromStorage();
  const saved = loadStateFromStorage();
  if (!saved) return;
  state.slots = Array.isArray(saved.slots) ? saved.slots : mockSlots;
  state.bookings = Array.isArray(saved.bookings) ? saved.bookings : [];
}

function persistLocalState() {
  if (!state.apiMode) saveStateToStorage(state);
}

async function loadSlots() {
  state.isLoading = true;
  state.error = null;
  render();
  try {
    state.slots = await fetchSlots(state.filters);
    state.apiMode = true;
    state.error = null;
  } catch (error) {
    state.apiMode = false;
    const saved = loadStateFromStorage();
    state.slots = Array.isArray(saved?.slots) ? saved.slots : mockSlots;
    state.error = "Сервис временно недоступен — включён демо-режим.";
  } finally {
    state.isLoading = false;
    render();
  }
}

async function loadBookingsForCurrentUser() {
  if (!state.currentUser?.phone) return;
  if (!state.apiMode) return;
  try {
    state.bookings = await fetchBookingsByPhone(state.currentUser.phone);
  } catch (error) {
    showToast("Не удалось загрузить бронирования", "warning");
  }
}

function bindEvents() {
  elements.tabs.forEach((tab) => tab.addEventListener("click", () => switchView(tab.dataset.view)));

  elements.dateFilter.addEventListener("change", async (event) => {
    state.filters.date = event.target.value;
    state.selectedSlotId = null;
    hideBookingPanel();
    await loadSlots();
  });
  elements.trackFilter.addEventListener("change", async (event) => {
    state.filters.trackType = event.target.value;
    state.selectedSlotId = null;
    hideBookingPanel();
    await loadSlots();
  });
  elements.availableOnlyFilter.addEventListener("change", async (event) => {
    state.filters.onlyAvailable = event.target.checked;
    state.selectedSlotId = null;
    hideBookingPanel();
    await loadSlots();
  });

  elements.resetFiltersButton.addEventListener("click", resetFilters);
  elements.resetDemoButton.addEventListener("click", resetDemoData);
  elements.bookingForm.addEventListener("submit", handleBookingSubmit);
  elements.participantsCountInput.addEventListener("input", updateBookingTotal);
  elements.customerPhoneInput.addEventListener("focus", ensurePhonePrefix);
  elements.customerPhoneInput.addEventListener("input", handlePhoneInput);
  elements.loginPhoneInput.addEventListener("focus", () => ensurePhonePrefixFor(elements.loginPhoneInput));
  elements.loginPhoneInput.addEventListener("input", (event) => (event.target.value = formatPhoneInput(event.target.value)));
  elements.closeBookingButton.addEventListener("click", hideBookingPanel);
  elements.bookingOverlay.addEventListener("click", hideBookingPanel);
  elements.requestCodeButton.addEventListener("click", handleRequestCode);
  elements.confirmLoginButton.addEventListener("click", handleConfirmLogin);
  elements.saveProfileButton.addEventListener("click", handleSaveProfile);
  elements.logoutButton.addEventListener("click", handleLogout);

  document.querySelectorAll('input[name="equipmentOption"]').forEach((input) => input.addEventListener("change", updateBookingTotal));
}

function switchView(view) {
  state.activeView = view;
  elements.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
  elements.slotsView.classList.toggle("active-view", view === "slots");
  elements.bookingsView.classList.toggle("active-view", view === "bookings");
  elements.profileView.classList.toggle("active-view", view === "profile");
  renderProfile();
}

async function resetFilters() {
  state.filters = { date: "", trackType: "all", onlyAvailable: false };
  state.selectedSlotId = null;
  elements.dateFilter.value = "";
  elements.trackFilter.value = "all";
  elements.availableOnlyFilter.checked = false;
  hideBookingPanel();
  await loadSlots();
}

async function resetDemoData() {
  if (!window.confirm("Сбросить demo-данные и пересоздать расписание относительно сегодняшней даты?")) return;
  clearSavedState();
  state.selectedSlotId = null;

  if (state.apiMode) {
    try {
      await resetDemoDataRequest();
      await loadSlots();
      if (state.currentUser) await loadBookingsForCurrentUser();
      showToast("Demo-данные сброшены", "success");
      render();
      return;
    } catch (error) {
      showToast(error.message || "Не удалось сбросить demo-данные на backend", "warning");
    }
  }

  state.slots = mockSlots;
  state.bookings = [];
  state.apiMode = false;
  render();
}

function render() {
  const filteredSlots = state.apiMode ? state.slots : filterSlots(state.slots, state.filters);
  renderSlotsCounter();
  renderSlotsList(filteredSlots);
  renderSlotDetails();
  renderBookingsList();
  renderProfile();
}

function renderSlotsCounter() {
  if (state.isLoading) {
    elements.slotsCounter.textContent = "Загружаем расписание...";
    return;
  }
  elements.slotsCounter.textContent = "";
}

function renderSlotsList(slots) {
  if (state.isLoading) {
    elements.slotsList.innerHTML = `<div class="skeleton-list">${Array.from({ length: 3 }).map(() => `<div class="skeleton-card"></div>`).join("")}</div>`;
    return;
  }
  if (state.error && !state.apiMode) {
    // soft warning: keep demo slots visible below the banner
  }
  if (slots.length === 0) {
    elements.slotsList.innerHTML = `<div class="empty-state">${icon("calendar")}<h3>Пока нет доступных заездов</h3><p>Попробуйте выбрать другую дату или сбросить фильтры.</p>${state.error ? `<p class="notice">${state.error}</p>` : ""}</div>`;
    return;
  }
  const grouped = groupSlotsByDate(slots);
  elements.slotsList.innerHTML = `${state.error ? `<div class="notice">${state.error}</div>` : ""}` + Object.entries(grouped)
    .map(([date, dateSlots]) => `
      <section class="date-group">
        <h3 class="date-heading">${formatDateHeading(date)}</h3>
        <div class="date-group-list">${dateSlots.map(createSlotCardMarkup).join("")}</div>
      </section>
    `)
    .join("");

  document.querySelectorAll("[data-slot-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSlotId = button.dataset.slotId;
      hideBookingPanel();
      renderSlotDetails();
      elements.slotDetails.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function createSlotCardMarkup(slot) {
  const statusType = getSlotStatusType(slot);
  const isDisabled = !isSlotAvailable(slot);
  const badgeClass = statusType === "danger" ? "danger" : statusType === "warning" ? "warning" : "";
  const cardClass = ["slot-card", slot.status === SLOT_STATUSES.CANCELLED ? "cancelled" : "", slot.freeKarts <= 0 ? "full" : ""].join(" ");
  return `
    <article class="${cardClass}">
      <div class="slot-top">
        <div class="slot-title-wrap">${icon(slot.track.type === TRACK_TYPES.LONG ? "flag" : "kart")}<div><h3 class="slot-title">${slot.track.name}</h3><p class="slot-meta">${formatDateTime(slot.startAt)} · ${getDifficultyLabel(slot.track.difficulty)}</p></div></div>
        <span class="badge ${badgeClass}">${getSlotStatusLabel(slot)}</span>
      </div>
      <div class="slot-info premium-info">
        ${infoItem("flag", "Трасса", getTrackTypeLabel(slot.track.type))}
        ${infoItem("user", "Маршал", slot.marshal.name)}
        ${infoItem("kart", "Карты", `${slot.freeKarts} из ${slot.totalKarts}`)}
        ${infoItem("ruble", "Цена", formatPrice(slot.price))}
      </div>
      <div class="slot-actions"><button class="primary-button" type="button" data-slot-id="${slot.id}" ${isDisabled ? "disabled" : ""}>Подробнее</button></div>
    </article>`;
}

function infoItem(iconName, label, value) {
  return `<div class="info-item">${icon(iconName)}<span class="info-label">${label}</span><span class="info-value">${value}</span></div>`;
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
    <div class="details-header"><div><p class="app-label">Детали заезда</p><h2>${slot.track.name}</h2></div><span class="badge ${getSlotStatusType(slot)}">${getSlotStatusLabel(slot)}</span></div>
    <div class="details-grid">
      ${infoItem("clock", "Дата и время", formatDateTime(slot.startAt))}
      ${infoItem("flag", "Сложность", getDifficultyLabel(slot.track.difficulty))}
      ${infoItem("user", "Маршал", slot.marshal.name)}
      ${infoItem("helmet", "Экипировка", `${slot.freeRentalEquipment} комплектов`)}
      ${infoItem("kart", "Свободные места", `${slot.freeKarts} из ${slot.totalKarts}`)}
      ${infoItem("ruble", "Прокат", formatPrice(slot.rentalEquipmentPrice))}
    </div>
    <p class="description-text">${slot.track.description}</p>
    <div class="location-card">${icon("pin")}<div><strong>${slot.address}</strong><br><span>${slot.meetingPoint}</span></div></div>
    ${slot.status === SLOT_STATUSES.CANCELLED ? `<p class="notice danger-notice">Причина отмены: ${slot.cancelReason}</p>` : ""}
    <div class="sticky-cta"><div><span class="muted">Стоимость от</span><strong>${formatPrice(slot.price)}</strong></div>${isSlotAvailable(slot) ? `<button id="openBookingButton" class="primary-button" type="button">Забронировать</button>` : `<button class="primary-button" disabled>Недоступно</button>`}</div>
    ${isSlotAvailable(slot) && !state.apiMode ? `<button id="centerCancelButton" class="link-button demo-action" type="button">Demo: отменить заезд центром</button>` : ""}
  `;
  const openBookingButton = document.getElementById("openBookingButton");
  if (openBookingButton) openBookingButton.addEventListener("click", () => showBookingPanel(slot));
  const centerCancelButton = document.getElementById("centerCancelButton");
  if (centerCancelButton) centerCancelButton.addEventListener("click", () => handleCenterCancel(slot.id));
}

function showBookingPanel(slot) {
  elements.bookingPanel.classList.remove("hidden");
  elements.bookingOverlay.classList.remove("hidden");
  elements.bookingOverlay.setAttribute("aria-hidden", "false");
  clearBookingErrors();
  elements.bookingForm.reset();
  elements.customerNameInput.value = state.currentUser?.name || "";
  elements.customerPhoneInput.value = formatPhoneInput(state.currentUser?.phone || "+7");
  elements.participantsCountInput.value = 1;
  elements.submitBookingButton.disabled = false;
  elements.bookingSlotSummary.textContent = `${slot.track.name} · ${formatDateTime(slot.startAt)} · свободно мест: ${slot.freeKarts}`;
  updateBookingTotal();
}

function hideBookingPanel() {
  elements.bookingPanel.classList.add("hidden");
  elements.bookingOverlay.classList.add("hidden");
  elements.bookingOverlay.setAttribute("aria-hidden", "true");
}

async function handleBookingSubmit(event) {
  event.preventDefault();
  if (isSubmitting) return;
  const slot = getSelectedSlot();
  if (!slot) return;
  const formData = getBookingFormData();
  const errors = validateBookingForm(slot, formData, state.apiMode ? [] : state.bookings);
  renderBookingErrors(errors);
  if (hasValidationErrors(errors)) return;

  isSubmitting = true;
  elements.submitBookingButton.disabled = true;
  try {
    let booking;
    if (state.apiMode) {
      booking = await createBookingRequest(slot, formData);
      state.currentUser = { name: booking.customerName, phone: booking.customerPhone };
      saveUserToStorage(state.currentUser);
      await loadSlots();
      await loadBookingsForCurrentUser();
    } else {
      booking = createBooking(slot, formData);
      state.bookings.push(booking);
      state.slots = state.slots.map((item) => (item.id === slot.id ? applyBookingToSlot(item, booking) : item));
      state.currentUser = { name: booking.customerName, phone: booking.customerPhone };
      saveUserToStorage(state.currentUser);
      persistLocalState();
    }
    hideBookingPanel();
    renderBookingSuccess(booking);
    switchView("bookings");
    render();
  } catch (error) {
    elements.slotError.textContent = error.message || "Не удалось создать бронь";
  } finally {
    isSubmitting = false;
    elements.submitBookingButton.disabled = false;
  }
}

function getBookingFormData() {
  const equipmentOptionInput = document.querySelector('input[name="equipmentOption"]:checked');
  return {
    customerName: elements.customerNameInput.value,
    customerPhone: normalizePhone(elements.customerPhoneInput.value),
    participantsCount: elements.participantsCountInput.value,
    equipmentOption: equipmentOptionInput ? equipmentOptionInput.value : "",
  };
}

function ensurePhonePrefix() { ensurePhonePrefixFor(elements.customerPhoneInput); }
function ensurePhonePrefixFor(input) { if (!input.value.trim()) input.value = "+7"; }
function handlePhoneInput(event) { event.target.value = formatPhoneInput(event.target.value); }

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
  if (!slot || elements.bookingPanel.classList.contains("hidden")) return;
  const formData = getBookingFormData();
  const participantsCount = Number(formData.participantsCount);
  if (!Number.isInteger(participantsCount) || participantsCount < 1) {
    elements.bookingTotal.textContent = "Итоговая стоимость появится после выбора количества участников";
    return;
  }
  if (participantsCount > slot.freeKarts) {
    elements.bookingTotal.textContent = `Нельзя забронировать ${participantsCount} мест: свободно только ${slot.freeKarts}`;
    return;
  }
  if (formData.equipmentOption === EQUIPMENT_OPTIONS.RENTAL && participantsCount > slot.freeRentalEquipment) {
    elements.bookingTotal.textContent = `Прокатной экипировки осталось комплектов: ${slot.freeRentalEquipment}`;
    return;
  }
  const total = calculateBookingTotal(slot, participantsCount, formData.equipmentOption);
  elements.bookingTotal.innerHTML = `${icon("ruble")}<span>Итого: ${formatPrice(total)}</span>`;
}

function renderBookingSuccess(booking) {
  showToast(`Бронь создана: ${booking.code}<br><span>${booking.slotSnapshot.trackName} · ${formatDateTime(booking.slotSnapshot.startAt)}</span>`, "success");
}

function showToast(message, type = "success") {
  elements.bookingSuccess.classList.remove("hidden");
  elements.bookingSuccess.classList.toggle("toast-warning", type === "warning");
  elements.bookingSuccess.innerHTML = `${icon(type === "warning" ? "filter" : "check")}<div><strong>${message}</strong></div>`;
  setTimeout(() => elements.bookingSuccess.classList.add("hidden"), 4500);
}

function renderBookingsList() {
  if (!state.currentUser) {
    elements.bookingsList.innerHTML = `<div class="empty-state">${icon("user")}<h3>Войдите, чтобы видеть бронирования</h3><p>Откройте вкладку «Профиль» и подтвердите телефон demo-кодом 1111.</p><button class="primary-button" type="button" onclick="document.querySelector('[data-view=profile]').click()">Перейти в профиль</button></div>`;
    return;
  }
  if (state.bookings.length === 0) {
    elements.bookingsList.innerHTML = `<div class="empty-state">${icon("calendar")}<h3>У вас пока нет бронирований</h3><p>Выберите доступный заезд и оформите бронь.</p></div>`;
    return;
  }
  const sortedBookings = [...state.bookings].sort((a, b) => new Date(a.slotSnapshot.startAt) - new Date(b.slotSnapshot.startAt));
  elements.bookingsList.innerHTML = sortedBookings.map(createBookingCardMarkup).join("");
  document.querySelectorAll("[data-cancel-booking-id]").forEach((button) => button.addEventListener("click", () => handleCancelBooking(button.dataset.cancelBookingId)));
}

function createBookingCardMarkup(booking) {
  const displayStatus = getBookingDisplayStatus(booking);
  const statusType = getBookingStatusType(displayStatus);
  const isCancelled = displayStatus === BOOKING_STATUSES.CANCELLED_BY_CLIENT || displayStatus === BOOKING_STATUSES.CANCELLED_BY_CENTER;
  const cancelAllowed = canCancelBooking(booking);
  const cancelReason = getCancelForbiddenReason(booking);
  const badgeClass = statusType === "danger" ? "danger" : statusType === "warning" ? "warning" : "";
  return `
    <article class="booking-card ${isCancelled ? "cancelled" : ""}">
      <div class="booking-card-top"><div class="slot-title-wrap">${icon("check")}<div><h3>${booking.slotSnapshot.trackName}</h3><p class="slot-meta">${formatDateTime(booking.slotSnapshot.startAt)} · код <span class="booking-code">${booking.code}</span></p></div></div><span class="badge ${badgeClass}">${getBookingStatusLabel(displayStatus)}</span></div>
      <div class="slot-info premium-info">${infoItem("user", "Участники", booking.participantsCount)}${infoItem("helmet", "Экипировка", getEquipmentLabel(booking.equipmentOption))}${infoItem("flag", "Маршал", booking.slotSnapshot.marshalName)}${infoItem("ruble", "Итого", formatPrice(booking.priceTotal))}</div>
      <div class="location-card">${icon("pin")}<div><strong>${booking.slotSnapshot.address}</strong><br><span>${booking.slotSnapshot.meetingPoint}</span></div></div>
      ${booking.cancelReason ? `<div class="notice ${booking.status === BOOKING_STATUSES.CANCELLED_BY_CENTER ? "danger-notice" : ""}">${booking.cancelReason}</div>` : ""}
      ${booking.status === BOOKING_STATUSES.ACTIVE && !cancelAllowed ? `<div class="notice">${cancelReason}</div>` : ""}
      <div class="booking-actions">${booking.status === BOOKING_STATUSES.ACTIVE ? `<button class="danger-button" type="button" data-cancel-booking-id="${booking.id}" ${cancelAllowed ? "" : "disabled"}>Отменить бронь</button>` : ""}</div>
    </article>`;
}

async function handleCancelBooking(bookingId) {
  const booking = state.bookings.find((item) => item.id === bookingId);
  if (!booking || !canCancelBooking(booking)) return render();
  if (!window.confirm("Отменить бронь? Места снова станут доступными для других клиентов.")) return;
  try {
    if (state.apiMode) {
      await cancelBookingRequest(bookingId);
      await loadSlots();
      await loadBookingsForCurrentUser();
    } else {
      state.bookings = state.bookings.map((item) => (item.id === bookingId ? cancelBooking(item) : item));
      state.slots = state.slots.map((slot) => (slot.id === booking.slotId ? restoreSlotAfterBookingCancel(slot, booking) : slot));
      persistLocalState();
    }
    render();
  } catch (error) {
    showToast(error.message || "Не удалось отменить бронь", "warning");
  }
}

function handleCenterCancel(slotId) {
  const reason = "Заезд отменён центром: погодные условия небезопасны";
  if (!window.confirm("Demo: отменить этот слот центром и обновить связанные брони?")) return;
  state.slots = state.slots.map((slot) => (slot.id === slotId ? cancelSlot(slot, reason) : slot));
  state.bookings = state.bookings.map((booking) => (booking.slotId === slotId && booking.status === BOOKING_STATUSES.ACTIVE ? cancelBookingByCenter(booking, reason) : booking));
  persistLocalState();
  render();
}

async function handleRequestCode() {
  elements.loginPhoneError.textContent = "";
  const phone = normalizePhone(elements.loginPhoneInput.value);
  if (!isValidPhone(phone)) {
    elements.loginPhoneError.textContent = "Введите телефон в формате +7 XXX XXX-XX-XX";
    return;
  }
  try {
    if (state.apiMode) await requestAuthCode(phone);
    elements.loginCodeInput.value = "1111";
    showToast("Demo-код 1111 подставлен в поле", "success");
  } catch (error) {
    elements.loginPhoneError.textContent = error.message || "Не удалось запросить код";
  }
}

async function handleConfirmLogin() {
  elements.loginPhoneError.textContent = "";
  elements.loginCodeError.textContent = "";
  const phone = normalizePhone(elements.loginPhoneInput.value);
  const name = elements.loginNameInput.value.trim() || "Клиент";
  const code = elements.loginCodeInput.value.trim();
  if (!isValidPhone(phone)) return (elements.loginPhoneError.textContent = "Введите телефон в формате +7 XXX XXX-XX-XX");
  if (code !== "1111") return (elements.loginCodeError.textContent = "Для demo используйте код 1111");
  try {
    state.currentUser = state.apiMode ? await confirmAuthCode({ phone, code, name }) : { name, phone };
    saveUserToStorage(state.currentUser);
    await loadBookingsForCurrentUser();
    render();
    showToast("Вы вошли в личный кабинет", "success");
  } catch (error) {
    elements.loginCodeError.textContent = error.message || "Не удалось войти";
  }
}

async function handleSaveProfile() {
  if (!state.currentUser) return;
  const name = elements.profileNameInput.value.trim();
  if (!name) return showToast("Введите имя профиля", "warning");
  try {
    state.currentUser = state.apiMode ? await updateProfile(state.currentUser.phone, { name }) : { ...state.currentUser, name };
    saveUserToStorage(state.currentUser);
    render();
    showToast("Профиль обновлён", "success");
  } catch (error) {
    showToast(error.message || "Не удалось сохранить профиль", "warning");
  }
}

function handleLogout() {
  clearUserStorage();
  state.currentUser = null;
  state.bookings = state.apiMode ? [] : state.bookings;
  render();
}

function renderProfile() {
  const loggedIn = Boolean(state.currentUser);
  elements.authPanel.classList.toggle("hidden", loggedIn);
  elements.profilePanel.classList.toggle("hidden", !loggedIn);
  if (!loggedIn) return;
  elements.profileName.textContent = state.currentUser.name || "Клиент";
  elements.profilePhone.textContent = state.currentUser.phone || "";
  elements.profileNameInput.value = state.currentUser.name || "";
  elements.profileActiveCount.textContent = state.bookings.filter((booking) => booking.status === BOOKING_STATUSES.ACTIVE).length;
  elements.profileTotalCount.textContent = state.bookings.length;
}

function getSelectedSlot() {
  return state.slots.find((item) => item.id === state.selectedSlotId);
}

initApp();
