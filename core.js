const TRACK_TYPES = {
  SHORT: "short",
  LONG: "long",
};

const SLOT_STATUSES = {
  SCHEDULED: "scheduled",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

const EQUIPMENT_OPTIONS = {
  OWN: "own",
  RENTAL: "rental",
};

const BOOKING_STATUSES = {
  ACTIVE: "active",
  COMPLETED: "completed",
  CANCELLED_BY_CLIENT: "cancelled_by_client",
  CANCELLED_BY_CENTER: "cancelled_by_center",
};

const CLUB_TIME_ZONE = "Europe/Moscow";
const DEFAULT_NOW = "2026-07-05T00:00:00+03:00";
const DEFAULT_HORIZON_DAYS = 7;

const mockSlots = [
  {
    id: "slot-001",
    startAt: "2026-07-05T10:00:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Подходит для новичков, семейных заездов и первого знакомства с картингом.",
    },
    marshal: { id: "marshal-001", name: "Алексей" },
    totalKarts: 8,
    freeKarts: 8,
    totalRentalEquipment: 8,
    freeRentalEquipment: 8,
    price: 1400,
    rentalEquipmentPrice: 250,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-002",
    startAt: "2026-07-05T12:30:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Новичковый формат с ограничением скорости и подробным инструктажем.",
    },
    marshal: { id: "marshal-003", name: "Игорь" },
    totalKarts: 8,
    freeKarts: 3,
    totalRentalEquipment: 3,
    freeRentalEquipment: 2,
    price: 1500,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "шатёр инструктажа рядом с пит-лейном",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-003",
    startAt: "2026-07-06T15:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Быстрая конфигурация для клиентов, которые уже уверенно управляют картом.",
    },
    marshal: { id: "marshal-002", name: "Марина" },
    totalKarts: 12,
    freeKarts: 6,
    totalRentalEquipment: 8,
    freeRentalEquipment: 4,
    price: 2200,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-004",
    startAt: "2026-07-06T18:30:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Вечерний заезд на длинной трассе для опытных участников.",
    },
    marshal: { id: "marshal-004", name: "Денис" },
    totalKarts: 12,
    freeKarts: 0,
    totalRentalEquipment: 6,
    freeRentalEquipment: 2,
    price: 2300,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-005",
    startAt: "2026-07-07T11:00:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Утренний спокойный заезд для новичков.",
    },
    marshal: { id: "marshal-005", name: "Сергей" },
    totalKarts: 8,
    freeKarts: 5,
    totalRentalEquipment: 5,
    freeRentalEquipment: 5,
    price: 1400,
    rentalEquipmentPrice: 250,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "зона ожидания рядом с кассой",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-006",
    startAt: "2026-07-08T16:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Дневной заезд на полной конфигурации трассы.",
    },
    marshal: { id: "marshal-001", name: "Алексей" },
    totalKarts: 12,
    freeKarts: 9,
    totalRentalEquipment: 2,
    freeRentalEquipment: 1,
    price: 2200,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-007",
    startAt: "2026-07-09T13:00:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Заезд с мягким темпом и усиленным контролем маршала.",
    },
    marshal: { id: "marshal-003", name: "Игорь" },
    totalKarts: 8,
    freeKarts: 1,
    totalRentalEquipment: 0,
    freeRentalEquipment: 0,
    price: 1500,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "шатёр инструктажа рядом с пит-лейном",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-008",
    startAt: "2026-07-10T19:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Вечерний быстрый заезд для опытных клиентов.",
    },
    marshal: { id: "marshal-004", name: "Денис" },
    totalKarts: 12,
    freeKarts: 5,
    totalRentalEquipment: 5,
    freeRentalEquipment: 5,
    price: 2300,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.CANCELLED,
    cancelReason: "Сильный дождь, трасса небезопасна",
  },
  {
    id: "slot-009",
    startAt: "2026-07-11T14:00:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Будний заезд для первого опыта и спокойной практики.",
    },
    marshal: { id: "marshal-002", name: "Марина" },
    totalKarts: 8,
    freeKarts: 6,
    totalRentalEquipment: 6,
    freeRentalEquipment: 6,
    price: 1300,
    rentalEquipmentPrice: 250,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "зона ожидания рядом с кассой",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-010",
    startAt: "2026-07-12T17:30:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Заезд для тех, кто хочет проехать полную конфигурацию трассы.",
    },
    marshal: { id: "marshal-005", name: "Сергей" },
    totalKarts: 12,
    freeKarts: 10,
    totalRentalEquipment: 7,
    freeRentalEquipment: 7,
    price: 2100,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-011",
    startAt: "2026-07-13T20:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Поздний заезд за пределами дефолтного горизонта 7 дней.",
    },
    marshal: { id: "marshal-001", name: "Алексей" },
    totalKarts: 12,
    freeKarts: 4,
    totalRentalEquipment: 4,
    freeRentalEquipment: 4,
    price: 2400,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
];

function getDateValue(dateTimeString) {
  return dateTimeString.slice(0, 10);
}

function sortSlotsByStart(slots) {
  return [...slots].sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
}

function isSlotAvailable(slot) {
  return slot.status === SLOT_STATUSES.SCHEDULED && slot.freeKarts > 0;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isWithinDefaultHorizon(slot, now = new Date(DEFAULT_NOW)) {
  const slotDate = new Date(slot.startAt);
  const dateTo = addDays(now, DEFAULT_HORIZON_DAYS);
  return slotDate >= now && slotDate <= dateTo;
}

function filterSlots(slots, filters, now = new Date(DEFAULT_NOW)) {
  const { date = "", trackType = "all", onlyAvailable = false } = filters;

  return sortSlotsByStart(slots).filter((slot) => {
    const matchesDefaultHorizon = Boolean(date) || isWithinDefaultHorizon(slot, now);
    const matchesDate = !date || getDateValue(slot.startAt) === date;
    const matchesTrack = trackType === "all" || slot.track.type === trackType;
    const matchesAvailability = !onlyAvailable || isSlotAvailable(slot);

    return matchesDefaultHorizon && matchesDate && matchesTrack && matchesAvailability;
  });
}

function groupSlotsByDate(slots) {
  return slots.reduce((groups, slot) => {
    const key = getDateValue(slot.startAt);
    if (!groups[key]) groups[key] = [];
    groups[key].push(slot);
    return groups;
  }, {});
}

function getSlotStatusLabel(slot) {
  if (slot.status === SLOT_STATUSES.CANCELLED) return "Отменён центром";
  if (slot.status === SLOT_STATUSES.COMPLETED) return "Завершён";
  if (slot.freeKarts <= 0) return "Мест нет";
  if (slot.freeKarts <= 2) return `Осталось ${slot.freeKarts} место`;
  return "Есть места";
}

function getSlotStatusType(slot) {
  if (slot.status === SLOT_STATUSES.CANCELLED) return "danger";
  if (slot.freeKarts <= 2) return "warning";
  return "success";
}

function normalizePhone(phone) {
  const digits = phone.replace(/\D/g, "");

  if (!digits) return "+7";
  if (digits.length === 10) return `+7${digits}`;
  if (digits.length === 11 && digits.startsWith("8")) return `+7${digits.slice(1)}`;
  if (digits.length === 11 && digits.startsWith("7")) return `+${digits}`;
  if (phone.trim().startsWith("+7")) return phone.trim();
  return `+7${digits.slice(0, 10)}`;
}

function formatPhoneInput(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith("7")) digits = `7${digits}`;
  digits = digits.slice(0, 11);

  const rest = digits.slice(1);
  let result = "+7";
  if (rest.length > 0) result += ` ${rest.slice(0, 3)}`;
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

function isValidPhone(phone) {
  const normalized = normalizePhone(phone);
  const digits = normalized.replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("7");
}

function validateBookingForm(slot, formData, bookings = []) {
  const errors = {};

  const customerName = formData.customerName.trim();
  const customerPhone = formData.customerPhone.trim();
  const participantsCount = Number(formData.participantsCount);
  const equipmentOption = formData.equipmentOption;

  if (!customerName) errors.customerName = "Введите имя";

  if (!customerPhone || customerPhone === "+7") {
    errors.customerPhone = "Введите телефон";
  } else if (!isValidPhone(customerPhone)) {
    errors.customerPhone = "Телефон должен быть в формате +7 XXX XXX-XX-XX";
  }

  if (!Number.isInteger(participantsCount) || participantsCount < 1) {
    errors.participantsCount = "Количество участников должно быть не меньше 1";
  } else if (participantsCount > slot.freeKarts) {
    errors.participantsCount = `На этот заезд осталось мест: ${slot.freeKarts}`;
  }

  if (!equipmentOption) errors.equipmentOption = "Выберите вариант экипировки";

  if (equipmentOption === EQUIPMENT_OPTIONS.RENTAL && participantsCount > slot.freeRentalEquipment) {
    errors.equipmentOption = `Прокатной экипировки осталось комплектов: ${slot.freeRentalEquipment}`;
  }

  if (slot.status === SLOT_STATUSES.CANCELLED) errors.slot = "Этот заезд отменён центром";
  if (slot.freeKarts <= 0) errors.slot = "Места на этот заезд закончились";

  if (hasActiveBookingForSlot(bookings, slot.id, customerPhone)) {
    errors.slot = "На этот заезд уже есть активная бронь с этим телефоном";
  }

  return errors;
}

function hasValidationErrors(errors) {
  return Object.keys(errors).length > 0;
}

function hasActiveBookingForSlot(bookings, slotId, phone) {
  const normalizedPhone = normalizePhone(phone).replace(/\D/g, "");
  return bookings.some((booking) => {
    const bookingPhone = normalizePhone(booking.customerPhone).replace(/\D/g, "");
    return booking.slotId === slotId && bookingPhone === normalizedPhone && booking.status === BOOKING_STATUSES.ACTIVE;
  });
}

function calculateBookingTotal(slot, participantsCount, equipmentOption) {
  const baseTotal = slot.price * participantsCount;
  if (equipmentOption === EQUIPMENT_OPTIONS.RENTAL) {
    return baseTotal + slot.rentalEquipmentPrice * participantsCount;
  }
  return baseTotal;
}

function createBooking(slot, formData) {
  const participantsCount = Number(formData.participantsCount);
  const equipmentOption = formData.equipmentOption;

  return {
    id: `booking-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    code: generateBookingCode(),
    slotId: slot.id,
    customerName: formData.customerName.trim(),
    customerPhone: normalizePhone(formData.customerPhone),
    participantsCount,
    equipmentOption,
    priceTotal: calculateBookingTotal(slot, participantsCount, equipmentOption),
    status: BOOKING_STATUSES.ACTIVE,
    createdAt: new Date().toISOString(),
    cancelledAt: null,
    cancelReason: null,
    slotSnapshot: {
      startAt: slot.startAt,
      trackName: slot.track.name,
      trackType: slot.track.type,
      marshalName: slot.marshal.name,
      address: slot.address,
      meetingPoint: slot.meetingPoint,
    },
  };
}

function applyBookingToSlot(slot, booking) {
  const rentalCount = booking.equipmentOption === EQUIPMENT_OPTIONS.RENTAL ? booking.participantsCount : 0;
  return {
    ...slot,
    freeKarts: slot.freeKarts - booking.participantsCount,
    freeRentalEquipment: slot.freeRentalEquipment - rentalCount,
  };
}

function isBookingStarted(booking, now = new Date()) {
  return new Date(booking.slotSnapshot.startAt) <= now;
}

function getBookingDisplayStatus(booking, now = new Date()) {
  if (booking.status === BOOKING_STATUSES.ACTIVE && isBookingStarted(booking, now)) {
    return BOOKING_STATUSES.COMPLETED;
  }
  return booking.status;
}

function canCancelBooking(booking, now = new Date()) {
  if (booking.status !== BOOKING_STATUSES.ACTIVE) return false;
  if (isBookingStarted(booking, now)) return false;
  const startDate = new Date(booking.slotSnapshot.startAt);
  const diffMinutes = (startDate - now) / 1000 / 60;
  return diffMinutes >= 30;
}

function getCancelForbiddenReason(booking, now = new Date()) {
  if (booking.status !== BOOKING_STATUSES.ACTIVE) return "Эта бронь уже не активна";
  if (isBookingStarted(booking, now)) return "Заезд уже начался или завершился. Отмена недоступна";
  if (!canCancelBooking(booking, now)) return "До старта осталось меньше 30 минут. Для отмены свяжитесь с картинг-центром";
  return "";
}

function cancelBooking(booking) {
  return {
    ...booking,
    status: BOOKING_STATUSES.CANCELLED_BY_CLIENT,
    cancelledAt: new Date().toISOString(),
    cancelReason: "Отменено клиентом",
  };
}

function cancelBookingByCenter(booking, reason) {
  return {
    ...booking,
    status: BOOKING_STATUSES.CANCELLED_BY_CENTER,
    cancelledAt: new Date().toISOString(),
    cancelReason: reason,
  };
}

function restoreSlotAfterBookingCancel(slot, booking) {
  const rentalCount = booking.equipmentOption === EQUIPMENT_OPTIONS.RENTAL ? booking.participantsCount : 0;
  const maxRentalEquipment = slot.totalRentalEquipment ?? slot.totalKarts;

  return {
    ...slot,
    freeKarts: Math.min(slot.totalKarts, slot.freeKarts + booking.participantsCount),
    freeRentalEquipment: Math.min(maxRentalEquipment, slot.freeRentalEquipment + rentalCount),
  };
}

function cancelSlot(slot, reason) {
  return {
    ...slot,
    status: SLOT_STATUSES.CANCELLED,
    cancelReason: reason,
  };
}

function getBookingStatusLabel(status) {
  const labels = {
    active: "Активна",
    completed: "Завершена",
    cancelled_by_client: "Отменена клиентом",
    cancelled_by_center: "Отменена центром",
  };
  return labels[status] || status;
}

function getBookingStatusType(status) {
  if (status === BOOKING_STATUSES.CANCELLED_BY_CLIENT) return "warning";
  if (status === BOOKING_STATUSES.CANCELLED_BY_CENTER) return "danger";
  return "success";
}

function generateBookingCode() {
  const number = Math.floor(100000 + Math.random() * 900000);
  return `APX-${number}`;
}

function formatPrice(value) {
  return `${value.toLocaleString("ru-RU")} ₽`;
}

function formatDateTime(dateTimeString) {
  const date = new Date(dateTimeString);
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: CLUB_TIME_ZONE,
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDateHeading(dateString) {
  const date = new Date(`${dateString}T00:00:00+03:00`);
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: CLUB_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

function getDifficultyLabel(difficulty) {
  const labels = { beginner: "для новичков", experienced: "для опытных" };
  return labels[difficulty] || difficulty;
}

function getTrackTypeLabel(trackType) {
  const labels = { short: "короткая", long: "длинная" };
  return labels[trackType] || trackType;
}

function getEquipmentLabel(equipmentOption) {
  const labels = { own: "своя экипировка", rental: "прокатная экипировка" };
  return labels[equipmentOption] || equipmentOption;
}

if (typeof module !== "undefined") {
  module.exports = {
    TRACK_TYPES,
    SLOT_STATUSES,
    EQUIPMENT_OPTIONS,
    BOOKING_STATUSES,
    CLUB_TIME_ZONE,
    DEFAULT_NOW,
    DEFAULT_HORIZON_DAYS,
    mockSlots,
    getDateValue,
    sortSlotsByStart,
    isSlotAvailable,
    addDays,
    isWithinDefaultHorizon,
    filterSlots,
    groupSlotsByDate,
    getSlotStatusLabel,
    getSlotStatusType,
    normalizePhone,
    formatPhoneInput,
    isValidPhone,
    validateBookingForm,
    hasValidationErrors,
    hasActiveBookingForSlot,
    calculateBookingTotal,
    createBooking,
    applyBookingToSlot,
    isBookingStarted,
    getBookingDisplayStatus,
    canCancelBooking,
    getCancelForbiddenReason,
    cancelBooking,
    cancelBookingByCenter,
    restoreSlotAfterBookingCancel,
    cancelSlot,
    getBookingStatusLabel,
    getBookingStatusType,
    generateBookingCode,
    formatPrice,
    formatDateTime,
    formatDateHeading,
    getDifficultyLabel,
    getTrackTypeLabel,
    getEquipmentLabel,
  };
}
