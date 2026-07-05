const test = require("node:test");
const assert = require("node:assert/strict");

const {
  TRACK_TYPES,
  EQUIPMENT_OPTIONS,
  BOOKING_STATUSES,
  mockSlots,
  filterSlots,
  isSlotAvailable,
  validateBookingForm,
  calculateBookingTotal,
  createBooking,
  applyBookingToSlot,
  canCancelBooking,
  cancelBooking,
  restoreSlotAfterBookingCancel,
} = require("../core.js");

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

test("filterSlots filters slots by short track type", () => {
  const result = filterSlots(mockSlots, {
    date: "",
    trackType: TRACK_TYPES.SHORT,
    onlyAvailable: false,
  });

  assert.ok(result.length > 0);
  assert.ok(result.every((slot) => slot.track.type === TRACK_TYPES.SHORT));
});

test("filterSlots hides full and cancelled slots when onlyAvailable=true", () => {
  const result = filterSlots(mockSlots, {
    date: "",
    trackType: "all",
    onlyAvailable: true,
  });

  assert.ok(result.length > 0);
  assert.ok(result.every((slot) => isSlotAvailable(slot)));
});

test("validateBookingForm rejects zero participants", () => {
  const slot = clone(mockSlots[0]);

  const errors = validateBookingForm(slot, {
    customerName: "Иван",
    customerPhone: "+79001234567",
    participantsCount: "0",
    equipmentOption: EQUIPMENT_OPTIONS.OWN,
  });

  assert.equal(
    errors.participantsCount,
    "Количество участников должно быть не меньше 1"
  );
});

test("validateBookingForm rejects participants count greater than free karts", () => {
  const slot = clone(mockSlots[1]);

  const errors = validateBookingForm(slot, {
    customerName: "Иван",
    customerPhone: "+79001234567",
    participantsCount: String(slot.freeKarts + 1),
    equipmentOption: EQUIPMENT_OPTIONS.OWN,
  });

  assert.equal(
    errors.participantsCount,
    `На этот заезд осталось мест: ${slot.freeKarts}`
  );
});

test("validateBookingForm rejects rental equipment when not enough kits", () => {
  const slot = clone(mockSlots[6]);

  const errors = validateBookingForm(slot, {
    customerName: "Иван",
    customerPhone: "+79001234567",
    participantsCount: "1",
    equipmentOption: EQUIPMENT_OPTIONS.RENTAL,
  });

  assert.equal(
    errors.equipmentOption,
    `Прокатной экипировки осталось комплектов: ${slot.freeRentalEquipment}`
  );
});

test("calculateBookingTotal calculates own equipment price", () => {
  const slot = clone(mockSlots[0]);

  const total = calculateBookingTotal(slot, 2, EQUIPMENT_OPTIONS.OWN);

  assert.equal(total, slot.price * 2);
});

test("calculateBookingTotal calculates rental equipment price", () => {
  const slot = clone(mockSlots[0]);

  const total = calculateBookingTotal(slot, 2, EQUIPMENT_OPTIONS.RENTAL);

  assert.equal(total, slot.price * 2 + slot.rentalEquipmentPrice * 2);
});

test("createBooking creates active booking with generated code", () => {
  const slot = clone(mockSlots[0]);

  const booking = createBooking(slot, {
    customerName: "Иван",
    customerPhone: "+79001234567",
    participantsCount: "2",
    equipmentOption: EQUIPMENT_OPTIONS.RENTAL,
  });

  assert.equal(booking.status, BOOKING_STATUSES.ACTIVE);
  assert.equal(booking.participantsCount, 2);
  assert.match(booking.code, /^APX-\d{6}$/);
});

test("applyBookingToSlot decreases free karts and rental equipment", () => {
  const slot = clone(mockSlots[0]);

  const booking = createBooking(slot, {
    customerName: "Иван",
    customerPhone: "+79001234567",
    participantsCount: "2",
    equipmentOption: EQUIPMENT_OPTIONS.RENTAL,
  });

  const updatedSlot = applyBookingToSlot(slot, booking);

  assert.equal(updatedSlot.freeKarts, slot.freeKarts - 2);
  assert.equal(updatedSlot.freeRentalEquipment, slot.freeRentalEquipment - 2);
});

test("canCancelBooking allows cancellation earlier than 30 minutes before start", () => {
  const booking = {
    status: BOOKING_STATUSES.ACTIVE,
    slotSnapshot: {
      startAt: "2026-07-10T10:00:00+03:00",
    },
  };

  const now = new Date("2026-07-10T09:00:00+03:00");

  assert.equal(canCancelBooking(booking, now), true);
});

test("canCancelBooking forbids cancellation less than 30 minutes before start", () => {
  const booking = {
    status: BOOKING_STATUSES.ACTIVE,
    slotSnapshot: {
      startAt: "2026-07-10T10:00:00+03:00",
    },
  };

  const now = new Date("2026-07-10T09:45:00+03:00");

  assert.equal(canCancelBooking(booking, now), false);
});

test("cancelBooking changes booking status", () => {
  const booking = {
    id: "booking-1",
    status: BOOKING_STATUSES.ACTIVE,
  };

  const cancelled = cancelBooking(booking);

  assert.equal(cancelled.status, BOOKING_STATUSES.CANCELLED_BY_CLIENT);
  assert.ok(cancelled.cancelledAt);
});

test("restoreSlotAfterBookingCancel returns seats and rental equipment", () => {
  const slot = clone(mockSlots[0]);

  const booking = createBooking(slot, {
    customerName: "Иван",
    customerPhone: "+79001234567",
    participantsCount: "2",
    equipmentOption: EQUIPMENT_OPTIONS.RENTAL,
  });

  const bookedSlot = applyBookingToSlot(slot, booking);
  const restoredSlot = restoreSlotAfterBookingCancel(bookedSlot, booking);

  assert.equal(restoredSlot.freeKarts, slot.freeKarts);
  assert.equal(restoredSlot.freeRentalEquipment, slot.freeRentalEquipment);
});