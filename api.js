const API_BASE_URL = window.APEX_API_BASE_URL ?? "";

function toCamelSlot(slot) {
  return {
    id: slot.id,
    startAt: slot.start_at,
    durationMinutes: slot.duration_minutes,
    briefingMinutes: slot.briefing_minutes,
    track: {
      id: slot.track.id,
      name: slot.track.name,
      type: slot.track.type,
      difficulty: slot.track.difficulty,
      capacityCap: slot.track.capacity_cap,
      description: slot.track.description,
    },
    marshal: {
      id: slot.marshal.id,
      name: slot.marshal.name,
    },
    totalKarts: slot.total_karts,
    freeKarts: slot.free_karts,
    totalRentalEquipment: slot.total_rental_equipment,
    freeRentalEquipment: slot.free_rental_equipment,
    price: slot.price,
    rentalEquipmentPrice: slot.rental_equipment_price,
    address: slot.address,
    meetingPoint: slot.meeting_point,
    status: slot.status,
    cancelReason: slot.cancel_reason,
  };
}

function toCamelBooking(booking) {
  return {
    id: booking.id,
    code: booking.code,
    slotId: booking.slot.id,
    customerName: booking.customer_name,
    customerPhone: booking.customer_phone,
    participantsCount: booking.participants_count,
    equipmentOption: booking.equipment_option,
    priceTotal: booking.price_total,
    status: booking.status,
    createdAt: booking.created_at,
    cancelledAt: booking.cancelled_at,
    cancelReason: booking.cancel_reason,
    slotSnapshot: {
      id: booking.slot.id,
      startAt: booking.slot.start_at,
      trackName: booking.slot.track_name,
      marshalName: booking.slot.marshal_name,
      address: booking.slot.address,
      meetingPoint: booking.slot.meeting_point,
    },
  };
}

async function parseApiError(response) {
  const payload = await response.json().catch(() => null);
  const message = payload?.message || payload?.detail || `API вернул ошибку ${response.status}`;
  const error = new Error(message);
  error.code = payload?.code || payload?.detail || `HTTP_${response.status}`;
  error.status = response.status;
  throw error;
}

async function apiFetch(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch (error) {
    const networkError = new Error("API недоступен. Проверьте, что backend запущен, а frontend обращается к правильному адресу API.");
    networkError.code = "NETWORK_ERROR";
    networkError.cause = error;
    throw networkError;
  }
  if (!response.ok) await parseApiError(response);
  return response.status === 204 ? null : response.json();
}

async function fetchSlots(filters = {}) {
  const params = new URLSearchParams();
  if (filters.date) {
    params.set("date_from", `${filters.date}T00:00:00+03:00`);
    params.set("date_to", `${filters.date}T23:59:59+03:00`);
  }
  if (filters.trackType && filters.trackType !== "all") params.set("track_type", filters.trackType);
  if (filters.onlyAvailable) params.set("only_available", "true");

  const data = await apiFetch(`/api/slots?${params.toString()}`);
  return data.map(toCamelSlot);
}

async function requestAuthCode(phone) {
  return apiFetch("/api/auth/request-code", {
    method: "POST",
    body: JSON.stringify({ phone }),
  });
}

async function confirmAuthCode({ phone, code, name }) {
  return apiFetch("/api/auth/confirm-code", {
    method: "POST",
    body: JSON.stringify({ phone, code, name }),
  });
}

async function fetchProfile(phone) {
  const params = new URLSearchParams({ phone });
  return apiFetch(`/api/profile?${params.toString()}`);
}

async function updateProfile(phone, payload) {
  const params = new URLSearchParams({ phone });
  return apiFetch(`/api/profile?${params.toString()}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

async function createBookingRequest(slot, formData) {
  const idempotencyKey = crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  const data = await apiFetch("/api/bookings", {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify({
      slot_id: slot.id,
      customer_name: formData.customerName,
      customer_phone: formData.customerPhone,
      participants_count: Number(formData.participantsCount),
      equipment_option: formData.equipmentOption,
    }),
  });
  return toCamelBooking(data);
}

async function fetchBookingsByPhone(phone) {
  const params = new URLSearchParams({ phone });
  const data = await apiFetch(`/api/bookings?${params.toString()}`);
  return data.map(toCamelBooking);
}

async function cancelBookingRequest(bookingId) {
  const data = await apiFetch(`/api/bookings/${bookingId}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason: "Отменено клиентом" }),
  });
  return toCamelBooking(data);
}

async function resetDemoDataRequest() {
  return apiFetch("/api/demo/reset", { method: "POST", body: JSON.stringify({}) });
}
