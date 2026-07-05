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

const mockSlots = [
  {
    id: "slot-001",
    startAt: "2026-07-10T10:00:00+03:00",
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
    startAt: "2026-07-10T12:30:00+03:00",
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
    startAt: "2026-07-10T15:00:00+03:00",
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
    startAt: "2026-07-10T18:30:00+03:00",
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
    startAt: "2026-07-11T11:00:00+03:00",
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
    startAt: "2026-07-11T16:00:00+03:00",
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
    startAt: "2026-07-12T13:00:00+03:00",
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
    startAt: "2026-07-12T19:00:00+03:00",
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
    startAt: "2026-07-13T14:00:00+03:00",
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
    startAt: "2026-07-14T17:30:00+03:00",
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
    startAt: "2026-07-15T20:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Поздний заезд для опытных клиентов.",
    },
    marshal: { id: "marshal-001", name: "Алексей" },
    totalKarts: 12,
    freeKarts: 4,
    freeRentalEquipment: 4,
    price: 2400,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-012",
    startAt: "2026-07-16T12:00:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Заезд для новичков с подробным инструктажем.",
    },
    marshal: { id: "marshal-003", name: "Игорь" },
    totalKarts: 8,
    freeKarts: 0,
    freeRentalEquipment: 0,
    price: 1500,
    rentalEquipmentPrice: 250,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "шатёр инструктажа рядом с пит-лейном",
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

function filterSlots(slots, filters) {
  const {
    date = "",
    trackType = "all",
    onlyAvailable = false,
  } = filters;

  return sortSlotsByStart(slots).filter((slot) => {
    const matchesDate = !date || getDateValue(slot.startAt) === date;
    const matchesTrack = trackType === "all" || slot.track.type === trackType;
    const matchesAvailability = !onlyAvailable || isSlotAvailable(slot);

    return matchesDate && matchesTrack && matchesAvailability;
  });
}

function getSlotStatusLabel(slot) {
  if (slot.status === SLOT_STATUSES.CANCELLED) {
    return "Отменён центром";
  }

  if (slot.status === SLOT_STATUSES.COMPLETED) {
    return "Завершён";
  }

  if (slot.freeKarts <= 0) {
    return "Мест нет";
  }

  return "Есть места";
}

function getSlotStatusType(slot) {
  if (slot.status === SLOT_STATUSES.CANCELLED) {
    return "danger";
  }

  if (slot.freeKarts <= 0) {
    return "warning";
  }

  return "success";
}

function validateBookingForm(slot, formData) {
  const errors = {};

  const customerName = formData.customerName.trim();
  const customerPhone = formData.customerPhone.trim();
  const participantsCount = Number(formData.participantsCount);
  const equipmentOption = formData.equipmentOption;

  if (!customerName) {
    errors.customerName = "Введите имя";
  }

  if (!customerPhone) {
    errors.customerPhone = "Введите телефон";
  } else if (!isValidPhone(customerPhone)) {
    errors.customerPhone = "Телефон должен содержать 10–11 цифр";
  }

  if (!Number.isInteger(participantsCount) || participantsCount < 1) {
    errors.participantsCount = "Количество участников должно быть не меньше 1";
  } else if (participantsCount > slot.freeKarts) {
    errors.participantsCount = `На этот заезд осталось мест: ${slot.freeKarts}`;
  }

  if (!equipmentOption) {
    errors.equipmentOption = "Выберите вариант экипировки";
  }

  if (
    equipmentOption === EQUIPMENT_OPTIONS.RENTAL &&
    participantsCount > slot.freeRentalEquipment
  ) {
    errors.equipmentOption = `Прокатной экипировки осталось комплектов: ${slot.freeRentalEquipment}`;
  }

  if (slot.status === SLOT_STATUSES.CANCELLED) {
    errors.slot = "Этот заезд отменён центром";
  }

  if (slot.freeKarts <= 0) {
    errors.slot = "Места на этот заезд закончились";
  }

  return errors;
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 11;
}

function hasValidationErrors(errors) {
  return Object.keys(errors).length > 0;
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
    id: `booking-${Date.now()}`,
    code: generateBookingCode(),
    slotId: slot.id,
    customerName: formData.customerName.trim(),
    customerPhone: formData.customerPhone.trim(),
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
  const rentalCount =
    booking.equipmentOption === EQUIPMENT_OPTIONS.RENTAL
      ? booking.participantsCount
      : 0;

  return {
    ...slot,
    freeKarts: slot.freeKarts - booking.participantsCount,
    freeRentalEquipment: slot.freeRentalEquipment - rentalCount,
  };
}

function canCancelBooking(booking, now = new Date()) {
  if (booking.status !== BOOKING_STATUSES.ACTIVE) {
    return false;
  }

  const startDate = new Date(booking.slotSnapshot.startAt);
  const diffMs = startDate - now;
  const diffMinutes = diffMs / 1000 / 60;

  return diffMinutes >= 30;
}

function getCancelForbiddenReason(booking, now = new Date()) {
  if (booking.status !== BOOKING_STATUSES.ACTIVE) {
    return "Эта бронь уже не активна";
  }

  if (!canCancelBooking(booking, now)) {
    return "До старта осталось меньше 30 минут. Для отмены свяжитесь с картинг-центром";
  }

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

function restoreSlotAfterBookingCancel(slot, booking) {
  const rentalCount =
    booking.equipmentOption === EQUIPMENT_OPTIONS.RENTAL
      ? booking.participantsCount
      : 0;

  const maxRentalEquipment = slot.totalRentalEquipment || slot.totalKarts;

  return {
    ...slot,
    freeKarts: Math.min(
      slot.totalKarts,
      slot.freeKarts + booking.participantsCount
    ),
    freeRentalEquipment: Math.min(
      maxRentalEquipment,
      slot.freeRentalEquipment + rentalCount
    ),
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
  if (status === BOOKING_STATUSES.CANCELLED_BY_CLIENT) {
    return "warning";
  }

  if (status === BOOKING_STATUSES.CANCELLED_BY_CENTER) {
    return "danger";
  }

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
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getDifficultyLabel(difficulty) {
  const labels = {
    beginner: "для новичков",
    experienced: "для опытных",
  };

  return labels[difficulty] || difficulty;
}

function getTrackTypeLabel(trackType) {
  const labels = {
    short: "короткая",
    long: "длинная",
  };

  return labels[trackType] || trackType;
}

function getEquipmentLabel(equipmentOption) {
  const labels = {
    own: "своя экипировка",
    rental: "прокатная экипировка",
  };

 
  return labels[equipmentOption] || equipmentOption;
}


if (typeof module !== "undefined") {
  module.exports = {
    TRACK_TYPES,
    SLOT_STATUSES,
    EQUIPMENT_OPTIONS,
    BOOKING_STATUSES,
    mockSlots,
    getDateValue,
    sortSlotsByStart,
    isSlotAvailable,
    filterSlots,
    getSlotStatusLabel,
    getSlotStatusType,
    validateBookingForm,
    isValidPhone,
    hasValidationErrors,
    calculateBookingTotal,
    createBooking,
    applyBookingToSlot,
    canCancelBooking,
    getCancelForbiddenReason,
    cancelBooking,
    restoreSlotAfterBookingCancel,
    getBookingStatusLabel,
    getBookingStatusType,
    generateBookingCode,
    formatPrice,
    formatDateTime,
    getDifficultyLabel,
    getTrackTypeLabel,
    getEquipmentLabel,
  };
}