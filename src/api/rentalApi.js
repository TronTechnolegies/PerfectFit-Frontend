import api from "./backendApi";

export function getRentals() {
  return api.get("/orders/");
}

export function createRental(data) {
  return api.post("/orders/create/", data);
}

export function returnRental(orderId, data = {}) {
  return api.post(`/orders/${orderId}/return/`, data);
}

export function pickupRental(orderId) {
  return api.post(`/orders/${orderId}/pickup/`);
}

export function deleteRentalBooking(orderId) {
  return api.delete(`/orders/${orderId}/delete/`);
}
export function cancelRentalBooking(orderId, data) {
  return api.post(`/orders/${orderId}/cancel/`, data);
}
export function checkItemAvailability(data) {
  return api.post("/items/check-availability/", data);
}

export function getItemHistory(itemId) {
  return api.get(`/items/${itemId}/history/`);
}

export function sendReminders() {
  return api.post("/reminders/run/");
}

export function getOverdueItems() {
  return api.get("/orders/overdue/");
}

// DATE-BASED PHYSICAL UNIT AVAILABILITY

export function getItemUnits(itemId, dates = {}) {
  return api.get(`/items/${itemId}/units/`, {
    params: dates,
  });
}

export function updateUnitStatus(unitId, data) {
  return api.post(
    `/units/${unitId}/update-status/`,
    data
  );
}

export function getDashboardStats() {
  return api.get("/dashboard/stats/");
}

export function getAlterationTypes() {
  return api.get("/alteration-types/");
}

export function createAlterationType(data) {
  return api.post("/alteration-types/create/", data);
}

export function getAlterations(bookingId = null) {
  const url = bookingId
    ? `/alterations/?booking_id=${bookingId}`
    : "/alterations/";

  return api.get(url);
}

export function createAlteration(data) {
  return api.post("/alterations/create/", data);
}

export function updateAlteration(alterationId, data) {
  return api.put(
    `/alterations/${alterationId}/update/`,
    data
  );
}

export function getUrgentAlerts() {
  return api.get("/dashboard/urgent-alerts/");
}

export function getUnitByBarcode(barcode) {
  return api.get(
    `/units/barcode/${encodeURIComponent(barcode)}/`
  );
}

export function getOrderByBarcode(barcode) {
  return api.get(
    `/orders/barcode/${encodeURIComponent(barcode)}/`
  );
}