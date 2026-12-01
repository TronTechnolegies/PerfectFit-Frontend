import React, { useState } from "react";
import { FiX, FiAlertCircle } from "react-icons/fi";
import { cancelRentalBooking } from "../../api/rentalApi";

export default function CancelRentalModal({
  rental,
  onClose,
  onSuccess,
}) {
  const advancePaid = Number(rental.advance_paid || 0);

  const securityDeposit = Number(
    rental.security_deposit || 0
  );

  const [rentalRefund, setRentalRefund] = useState(
    advancePaid.toFixed(2)
  );

  const [reason, setReason] = useState("");
  const [refundMethod, setRefundMethod] = useState("CASH");
  const [reference, setReference] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const refund = Number(rentalRefund);

  const validRefund =
    rentalRefund !== "" &&
    Number.isFinite(refund) &&
    refund >= 0 &&
    refund <= advancePaid &&
    /^\d+(\.\d{1,2})?$/.test(rentalRefund);

  const totalRefund = refund + securityDeposit;

  const retainedAmount = advancePaid - refund;

  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");

    if (!validRefund) {
      setError("Enter a valid rental refund amount.");
      return;
    }

    if (!reason.trim()) {
      setError("Cancellation reason is required.");
      return;
    }

    if (!confirmed) {
      setError("Please confirm the refund details.");
      return;
    }

    setSaving(true);

    try {
      const response = await cancelRentalBooking(
        rental.id,
        {
          expected_advance_paid: advancePaid.toFixed(2),
          rental_refund_amount: refund.toFixed(2),
          deposit_refund_amount: securityDeposit.toFixed(2),
          reason: reason.trim(),
          refund_method: refundMethod,
          refund_reference: reference.trim(),
        }
      );

      onSuccess(response.data);
    } catch (err) {
      const data = err.response?.data;

      const message =
        typeof data?.error === "string"
          ? data.error
          : typeof data?.detail === "string"
          ? data.detail
          : Array.isArray(data)
          ? data.join(", ")
          : data
          ? Object.entries(data)
              .map(([key, value]) => `${key}: ${value}`)
              .join(", ")
          : "Unable to cancel booking.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl w-full max-w-xl shadow-2xl flex flex-col max-h-[90vh]"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between p-5 border-b">

          <div className="flex items-center gap-3">

            <div className="bg-red-50 text-red-500 p-3 rounded-xl">
              <FiAlertCircle size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Cancel Rental Booking
              </h2>

              <p className="text-sm text-gray-500">
                {rental.order_code} — {rental.customer_name}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
          >
            <FiX size={20} />
          </button>

        </div>

        {/* BODY */}

        <div className="p-5 space-y-5 overflow-y-auto">

          {/* PAYMENT SUMMARY */}

          <div className="bg-gray-50 rounded-xl p-4 space-y-3">

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                Rental Amount
              </span>
              <strong>
                ₹{formatAmount(rental.rental_amount)}
              </strong>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                Advance Paid
              </span>
              <strong className="text-green-600">
                ₹{formatAmount(advancePaid)}
              </strong>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                Security Deposit
              </span>
              <strong>
                ₹{formatAmount(securityDeposit)}
              </strong>
            </div>

            <div className="border-t pt-3 flex justify-between">
              <span className="font-bold text-gray-700">
                Total Collected
              </span>
              <strong>
                ₹{formatAmount(advancePaid + securityDeposit)}
              </strong>
            </div>

          </div>

          {/* RENTAL REFUND */}

          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Rental Advance Refund
            </label>

            <input
              type="number"
              min="0"
              max={advancePaid}
              step="0.01"
              required
              disabled={saving}
              value={rentalRefund}
              onChange={(e) => {
                setRentalRefund(e.target.value);
                setConfirmed(false);
              }}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-pink-500"
            />

            <div className="flex gap-2 mt-2">

              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setRentalRefund(advancePaid.toFixed(2));
                  setConfirmed(false);
                }}
                className="text-xs font-bold bg-green-50 text-green-600 px-3 py-2 rounded-lg"
              >
                Full Advance Refund
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setRentalRefund("0.00");
                  setConfirmed(false);
                }}
                className="text-xs font-bold bg-gray-100 text-gray-600 px-3 py-2 rounded-lg"
              >
                No Advance Refund
              </button>

            </div>

          </div>

          {/* DEPOSIT REFUND */}

          <div className="flex justify-between items-center bg-green-50 border border-green-100 rounded-xl p-4">

            <div>
              <p className="text-sm font-bold text-green-700">
                Security Deposit Refund
              </p>
              <p className="text-xs text-green-600">
                Full security deposit must be refunded
              </p>
            </div>

            <strong className="text-green-700">
              ₹{formatAmount(securityDeposit)}
            </strong>

          </div>

          {/* REASON */}

          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Cancellation Reason *
            </label>

            <textarea
              required
              maxLength={500}
              rows={3}
              disabled={saving}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-pink-500 resize-none"
            />

          </div>

          {/* REFUND METHOD */}

          {validRefund && totalRefund > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Refund Method
                </label>

                <select
                  value={refundMethod}
                  disabled={saving}
                  onChange={(e) => {
                    setRefundMethod(e.target.value);
                    setConfirmed(false);
                  }}
                  className="w-full border border-gray-200 rounded-xl px-3 py-3"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="BANK_TRANSFER">
                    Bank Transfer
                  </option>
                </select>

              </div>

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reference (Optional)
                </label>

                <input
                  value={reference}
                  maxLength={255}
                  disabled={saving}
                  onChange={(e) =>
                    setReference(e.target.value)
                  }
                  placeholder="Transaction reference"
                  className="w-full border border-gray-200 rounded-xl px-3 py-3"
                />

              </div>

            </div>
          )}

          {/* FINAL SUMMARY */}

          {validRefund && (
            <div className="bg-gray-50 border rounded-xl p-4 space-y-3">

              <div className="flex justify-between text-sm">
                <span>Advance Refund</span>
                <strong>₹{formatAmount(refund)}</strong>
              </div>

              <div className="flex justify-between text-sm">
                <span>Security Deposit Refund</span>
                <strong>
                  ₹{formatAmount(securityDeposit)}
                </strong>
              </div>

              <div className="flex justify-between text-sm">
                <span>Retained Advance</span>
                <strong>
                  ₹{formatAmount(retainedAmount)}
                </strong>
              </div>

              <div className="border-t pt-3 flex justify-between items-center">

                <strong className="text-gray-800">
                  Total Refund
                </strong>

                <strong className="text-2xl text-green-600">
                  ₹{formatAmount(totalRefund)}
                </strong>

              </div>

            </div>
          )}

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-sm text-amber-700">
            This booking will be cancelled. Reserved dates
            will be released and payment history retained.
            Refunds must be completed manually.
          </div>

          <label className="flex items-start gap-3 text-sm text-gray-700">

            <input
              type="checkbox"
              checked={confirmed}
              disabled={saving}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 accent-pink-500"
            />

            {totalRefund > 0
              ? "I confirm the refund has been paid to the customer and the above amounts are correct."
              : "I confirm this booking can be cancelled without a refund."}

          </label>

          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">
              {error}
            </div>
          )}

        </div>

        {/* FOOTER */}

        <div className="p-4 border-t flex justify-end gap-3">

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-5 py-3 rounded-xl text-gray-600 hover:bg-gray-100"
          >
            Go Back
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              !validRefund ||
              !reason.trim() ||
              !confirmed
            }
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving
              ? "Cancelling..."
              : "Confirm Cancellation"}
          </button>

        </div>

      </form>

    </div>
  );
}