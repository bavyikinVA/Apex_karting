const TRACK_TYPES = {
  SHORT: "short",
  LONG: "long",
};

const SLOT_STATUSES = {
  SCHEDULED: "scheduled",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

const mockSlots = [
  {
    id: "slot-001",
    startAt: "2026-07-10T15:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Подходит для новичков и первого знакомства с картингом.",
    },
    marshal: {
      id: "marshal-001",
      name: "Алексей",
    },
    totalKarts: 8,
    freeKarts: 4,
    freeRentalEquipment: 6,
    price: 1500,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-002",
    startAt: "2026-07-10T18:30:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Более быстрая конфигурация для опытных участников.",
    },
    marshal: {
      id: "marshal-002",
      name: "Марина",
    },
    totalKarts: 12,
    freeKarts: 0,
    freeRentalEquipment: 2,
    price: 2200,
    rentalEquipmentPrice: 300,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "стойка регистрации у входа на трассу",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-003",
    startAt: "2026-07-11T12:00:00+03:00",
    durationMinutes: 15,
    briefingMinutes: 10,
    track: {
      id: "track-short",
      name: "Короткая трасса",
      type: TRACK_TYPES.SHORT,
      difficulty: "beginner",
      capacityCap: 8,
      description: "Спокойный заезд для новичков и семейного формата.",
    },
    marshal: {
      id: "marshal-003",
      name: "Игорь",
    },
    totalKarts: 8,
    freeKarts: 7,
    freeRentalEquipment: 3,
    price: 1400,
    rentalEquipmentPrice: 250,
    address: "г. Воронеж, ул. Окружная, 12",
    meetingPoint: "шатёр инструктажа рядом с пит-лейном",
    status: SLOT_STATUSES.SCHEDULED,
    cancelReason: null,
  },
  {
    id: "slot-004",
    startAt: "2026-07-12T19:00:00+03:00",
    durationMinutes: 20,
    briefingMinutes: 10,
    track: {
      id: "track-long",
      name: "Длинная трасса",
      type: TRACK_TYPES.LONG,
      difficulty: "experienced",
      capacityCap: 12,
      description: "Динамичный заезд для тех, кто уже катался раньше.",
    },
    marshal: {
      id: "marshal-004",
      name: "Денис",
    },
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