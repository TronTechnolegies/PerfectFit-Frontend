import React, { useState, useEffect, useRef } from "react";

import {
  FiRefreshCw,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiMoreVertical,
  FiEye,
  FiScissors,
  FiPackage,
  FiCheckCircle,
  FiXCircle,
  FiX,
} from "react-icons/fi";

import ReturnRentalModal from "./ReturnRentalModal";

import {
  pickupRental,
  returnRental,
} from "../../api/rentalApi";

import api from "../../api/backendApi";

// CURRENCY FORMAT

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// CANCELLATION MODAL

function CancelRentalModal({
  rental,
  onClose,
  onSuccess,
}) {
  const advance = Number(rental.advance_paid || 0);

  const deposit = Number(rental.security_deposit || 0);

  const [refundAmount, setRefundAmount] = useState(
    advance.toFixed(2)
  );

  const [reason, setReason] = useState("");

  const [refundMethod, setRefundMethod] =
    useState("CASH");

  const [reference, setReference] = useState("");

  const [confirmed, setConfirmed] = useState(false);

  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");

  const submitting = useRef(false);

  const rentalRefund = Number(refundAmount);

  const validAmount =
    refundAmount !== "" &&
    Number.isFinite(rentalRefund) &&
    rentalRefund >= 0 &&
    rentalRefund <= advance &&
    /^\d+(\.\d{1,2})?$/.test(refundAmount);

  const totalRefund =
    Math.round(
      ((validAmount ? rentalRefund : 0) + deposit) * 100
    ) / 100;

  const retainedAmount =
    Math.max(
      0,
      advance - (validAmount ? rentalRefund : 0)
    );

  const hasAlterations =
    Number(rental.alterations_count || 0) > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting.current || hasAlterations) return;

    setError("");

    if (!validAmount) {
      setError(
        "Refund amount must be between zero and the advance paid."
      );
      return;
    }

    if (!reason.trim()) {
      setError("Cancellation reason is required.");
      return;
    }

    if (totalRefund > 0 && !confirmed) {
      setError("Please confirm the refund settlement.");
      return;
    }

    submitting.current = true;
    setProcessing(true);

    let result;

    try {
      const response = await api.post(
        `/orders/${rental.id}/cancel/`,
        {
          rental_refund_amount:
            rentalRefund.toFixed(2),

          deposit_refund_amount:
            deposit.toFixed(2),

          expected_advance_paid:
            advance.toFixed(2),

          reason: reason.trim(),

          refund_method: refundMethod,

          refund_reference: reference.trim(),
        }
      );

      result = response.data;

    } catch (err) {

      const data = err.response?.data;

      setError(
        typeof data?.error === "string"
          ? data.error
          : typeof data?.detail === "string"
            ? data.detail
            : Array.isArray(data)
              ? data.join(", ")
              : "Failed to cancel booking. Please refresh and try again."
      );

      return;

    } finally {
      submitting.current = false;
      setProcessing(false);
    }

    onSuccess(result);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">

      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >

        {/* HEADER */}

        <div className="flex justify-between items-center p-5 border-b border-gray-100">

          <div className="flex items-center gap-3">

            <div className="p-3 bg-red-50 text-red-500 rounded-xl">
              <FiXCircle size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Cancel Rental Booking
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                {rental.order_code} — {rental.customer_name}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-400"
          >
            <FiX size={20} />
          </button>

        </div>

        {/* CONTENT */}

        <div className="p-5 space-y-5 overflow-y-auto">

          {hasAlterations && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">
              Resolve the existing alterations before cancelling
              this booking.
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* PAYMENT SUMMARY */}

          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3">

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                Advance Paid
              </span>

              <span className="font-bold text-gray-800">
                ₹{formatMoney(advance)}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                Security Deposit
              </span>

              <span className="font-bold text-gray-800">
                ₹{formatMoney(deposit)}
              </span>
            </div>

            <div className="border-t border-gray-200 pt-3 flex justify-between">

              <span className="font-bold text-gray-800">
                Total Collected
              </span>

              <span className="text-lg font-black text-gray-800">
                ₹{formatMoney(advance + deposit)}
              </span>

            </div>

          </div>

          {/* RENTAL REFUND */}

          <div>

            <div className="flex justify-between items-center mb-2">

              <label className="text-sm font-semibold text-gray-700">
                Rental Advance Refund
              </label>

              <button
                type="button"
                disabled={processing}
                onClick={() => {
                  setRefundAmount(advance.toFixed(2));
                  setConfirmed(false);
                }}
                className="text-xs font-bold text-pink-600 hover:underline"
              >
                Full Refund
              </button>

            </div>

            <input
              type="number"
              min="0"
              max={advance}
              step="0.01"
              required
              disabled={processing}
              value={refundAmount}
              onChange={(e) => {
                setRefundAmount(e.target.value);
                setConfirmed(false);
              }}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-pink-400"
            />

            <p className="text-xs text-gray-400 mt-2">
              Maximum rental refund: ₹{formatMoney(advance)}
            </p>

          </div>

          {/* DEPOSIT REFUND */}

          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Security Deposit Refund
            </label>

            <input
              type="text"
              value={`₹${formatMoney(deposit)}`}
              readOnly
              className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-xl text-gray-500"
            />

            <p className="text-xs text-gray-400 mt-2">
              The full security deposit must be refunded.
            </p>

          </div>

          {/* REFUND METHOD */}

          {totalRefund > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Refund Method
                </label>

                <select
                  value={refundMethod}
                  disabled={processing}
                  onChange={(e) => {
                    setRefundMethod(e.target.value);
                    setConfirmed(false);
                  }}
                  className="w-full px-3 py-3 border border-gray-200 rounded-xl outline-none focus:border-pink-400"
                >
                  <option value="CASH">
                    Cash
                  </option>

                  <option value="UPI">
                    UPI
                  </option>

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
                  type="text"
                  maxLength={255}
                  disabled={processing}
                  value={reference}
                  onChange={(e) =>
                    setReference(e.target.value)
                  }
                  placeholder="Transaction ID"
                  className="w-full px-3 py-3 border border-gray-200 rounded-xl outline-none focus:border-pink-400"
                />

              </div>

            </div>
          )}

          {/* CANCELLATION REASON */}

          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Cancellation Reason
              <span className="text-red-500"> *</span>
            </label>

            <textarea
              required
              rows={3}
              maxLength={500}
              disabled={processing}
              value={reason}
              onChange={(e) =>
                setReason(e.target.value)
              }
              placeholder="Enter cancellation reason..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-pink-400 resize-none"
            />

          </div>

          {/* FINAL SUMMARY */}

          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3">

            <div className="flex justify-between">
              <span className="text-sm text-gray-500">
                Retained Advance
              </span>

              <span className="font-bold text-gray-800">
                ₹{formatMoney(retainedAmount)}
              </span>
            </div>

            <div className="flex justify-between border-t border-gray-200 pt-3">

              <span className="font-bold text-gray-800">
                Total Refund
              </span>

              <span className="text-2xl font-black text-green-600">
                ₹{formatMoney(totalRefund)}
              </span>

            </div>

          </div>

          {totalRefund > 0 && (
            <label className="flex gap-3 items-start text-sm text-gray-700">

              <input
                type="checkbox"
                checked={confirmed}
                disabled={processing}
                onChange={(e) =>
                  setConfirmed(e.target.checked)
                }
                className="mt-1 accent-pink-500"
              />

              <span>
                I confirm that the refund amount has been
                settled with the customer.
              </span>

            </label>
          )}

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
            This action records the cancellation and refund,
            releases the reserved dates and preserves payment
            history. It does not automatically transfer money.
          </div>

        </div>

        {/* FOOTER */}

        <div className="p-5 border-t border-gray-100 bg-gray-50 flex flex-wrap justify-end gap-3">

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            Go Back
          </button>

          <button
            type="submit"
            disabled={
              processing ||
              !validAmount ||
              !reason.trim() ||
              hasAlterations ||
              (totalRefund > 0 && !confirmed)
            }
            className="px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing
              ? "Cancelling..."
              : "Confirm Cancellation"}
          </button>

        </div>

      </form>

    </div>
  );
}

// RENTAL TABLE

export default function RentalTable({
  rentals,
  loading,
  onRefresh,
  onNewRentalClick,
  setToast,
  onDetailClick,
  onAlterationClick,
}) {

  const [showConfirm, setShowConfirm] = useState(false);

  const [selectedRental, setSelectedRental] =
    useState(null);

  const [cancelRental, setCancelRental] =
    useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [activeTab, setActiveTab] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);

  const [openDropdown, setOpenDropdown] =
    useState(null);

  const dropdownRef = useRef(null);

  const itemsPerPage = 10;

  // CLOSE DROPDOWN

  useEffect(() => {

    function handleClickOutside(event) {

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () =>
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

  }, []);

  const formatDateStr = (dateStr) => {

    if (!dateStr) return "-";

    return new Date(dateStr).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
      }
    );
  };

  const statusStyle = {

    OVERDUE: "bg-red-100 text-red-500",

    ACTIVE: "bg-green-100 text-green-600",

    PRE_BOOKED: "bg-blue-100 text-blue-600",

    READY_FOR_PICKUP: "bg-purple-100 text-purple-600",

    RETURNED: "bg-gray-100 text-gray-500",

    CANCELLED: "bg-red-100 text-red-600",
  };

  // FILTERING

  const filteredRentals = (rentals || []).filter(
    (r) => {

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        r.customer_name?.toLowerCase().includes(search) ||
        r.order_code?.toLowerCase().includes(search);

      if (!matchesSearch) return false;

      if (activeTab === "On Rental") {

        return (
          ["ACTIVE", "OVERDUE"].includes(r.status) &&
          !r.is_returned
        );
      }

      if (activeTab === "Upcoming") {

        return [
          "PRE_BOOKED",
          "READY_FOR_PICKUP",
        ].includes(r.status);
      }

      if (activeTab === "Returned") {

        return (
          r.status === "RETURNED" ||
          r.is_returned
        );
      }

      if (activeTab === "Cancelled") {

        return r.status === "CANCELLED";
      }

      return true;
    }
  );

  // PAGINATION

  const totalPages = Math.ceil(
    filteredRentals.length / itemsPerPage
  );

  useEffect(() => {

    setCurrentPage((page) =>
      Math.max(
        1,
        Math.min(page, totalPages || 1)
      )
    );

  }, [totalPages]);

  const indexOfLastItem =
    currentPage * itemsPerPage;

  const indexOfFirstItem =
    indexOfLastItem - itemsPerPage;

  const currentItems = filteredRentals.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  // PICKUP

  const handlePickup = async (r) => {

    setOpenDropdown(null);

    if (
      !window.confirm(
        "Mark this pre-booking as collected?"
      )
    ) return;

    try {

      await pickupRental(r.id);

      setToast({
        message: "Rental activated.",
        type: "success",
      });

      onRefresh();

    } catch (err) {

      setToast({
        message:
          err.response?.data?.error ||
          "Failed to activate rental.",
        type: "error",
      });

    }
  };

  // CANCEL BOOKING

  const handleCancel = (r) => {

    setOpenDropdown(null);

    setCancelRental(r);
  };

  const handleCancellationSuccess = (data) => {

    setCancelRental(null);

    setToast({
      message:
        Number(data.total_refund || 0) > 0
          ? `Booking cancelled. Refund recorded: ₹${formatMoney(data.total_refund)}`
          : "Booking cancelled successfully.",

      type: "success",
    });

    onRefresh();
  };

  const menuClass =
    "w-full text-left px-4 py-2 text-sm font-medium transition-colors";

  return (
    <div className="bg-white rounded-xl border border-[#00000014] overflow-visible">

      {/* TABS */}

      <div className="flex border-b border-[#00000014] px-2 sm:px-4 bg-gray-50/50 overflow-x-auto whitespace-nowrap">

        {[
          "All",
          "On Rental",
          "Upcoming",
          "Returned",
          "Cancelled",
        ].map((tab) => (

          <button
            key={tab}

            onClick={() => {
              setActiveTab(tab);
              setCurrentPage(1);
              setOpenDropdown(null);
            }}

            className={`px-3.5 sm:px-4 py-3 text-xs font-bold border-b-2 transition-all shrink-0 ${
              activeTab === tab
                ? "border-pink-500 text-pink-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab}
          </button>

        ))}

      </div>

      {/* TOP BAR */}

      <div className="flex flex-col sm:flex-row justify-between gap-3 p-4 border-b border-[#00000014]">

        <div className="flex items-center gap-3 w-full sm:max-w-md">

          <div className="relative w-full">

            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              placeholder="Search by customer, order ID..."

              value={searchTerm}

              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}

              className="border border-gray-200 pl-10 pr-4 py-2 rounded-lg w-full outline-none text-sm focus:border-pink-300"
            />

          </div>

          <button
            onClick={onRefresh}
            className="p-2 hover:bg-gray-100 rounded-lg"
            title="Refresh"
          >
            <FiRefreshCw
              className={
                loading
                  ? "animate-spin text-pink-500"
                  : "text-gray-400"
              }
            />
          </button>

        </div>

        <button
          onClick={onNewRentalClick}
          className="w-full sm:w-auto bg-pink-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-pink-600 shadow-lg shadow-pink-100"
        >
          + New Rental
        </button>

      </div>

      {/* TABLE */}

      <div className="overflow-x-auto min-w-0 min-h-[300px]">

        {loading && (!rentals || rentals.length === 0) ? (

          <div className="p-10 text-center text-gray-400 text-sm flex flex-col items-center gap-2">

            <FiRefreshCw className="animate-spin text-pink-500 text-xl" />

            Loading rentals...

          </div>

        ) : (

          <table className="w-full text-sm min-w-[750px]">

            <thead className="text-gray-400 bg-gray-50/50 border-b border-gray-100">

              <tr>

                {[
                  "ORDER ID",
                  "CUSTOMER",
                  "ITEMS",
                  "ALTS",
                  "STATUS",
                  "PICKUP",
                  "RETURN",
                  "ACTION",
                ].map((head) => (

                  <th
                    key={head}
                    className={`p-4 font-bold text-[10px] uppercase tracking-wider ${
                      ["ITEMS", "ALTS"].includes(head)
                        ? "text-center"
                        : head === "ACTION"
                          ? "text-right"
                          : "text-left"
                    }`}
                  >
                    {head}
                  </th>

                ))}

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-100">

              {currentItems.length === 0 ? (

                <tr>
                  <td
                    colSpan={8}
                    className="p-10 text-center text-gray-400 italic"
                  >
                    No rentals found
                  </td>
                </tr>

              ) : (

                currentItems.map((r) => {

                  const canCancel =

                    [
                      "PRE_BOOKED",
                      "READY_FOR_PICKUP",
                    ].includes(r.status) &&
                    !r.collected_at &&
                    !r.is_returned;

                  return (

                    <tr
                      key={r.id}
                      className="hover:bg-gray-50/50 transition"
                    >

                      {/* ORDER ID */}

                      <td
                        onClick={() =>
                          onDetailClick?.(r)
                        }
                        className="p-4 font-mono text-[11px] text-pink-600 font-bold cursor-pointer hover:underline"
                      >
                        {r.order_code}
                      </td>

                      {/* CUSTOMER */}

                      <td className="p-4">

                        <p className="font-bold text-gray-800">
                          {r.customer_name}
                        </p>

                      </td>

                      {/* ITEMS */}

                      <td className="p-4 text-center">

                        <span className="font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md">
                          {r.items?.length ?? 1}
                        </span>

                      </td>

                      {/* ALTERATIONS */}

                      <td className="p-4 text-center">

                        {r.alterations_count > 0 ? (

                          <span className="font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">

                            <FiScissors className="inline mr-1" />

                            {r.alterations_count}

                          </span>

                        ) : (

                          <span className="text-gray-300">
                            -
                          </span>

                        )}

                      </td>

                      {/* STATUS */}

                      <td className="p-4">

                        <span
                          className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${
                            statusStyle[r.status] ||
                            "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {r.status.replace(/_/g, " ")}
                        </span>

                      </td>

                      {/* PICKUP */}

                      <td className="p-4 font-bold text-gray-700">
                        {formatDateStr(r.rental_date)}
                      </td>

                      {/* RETURN */}

                      <td
                        className={`p-4 font-bold ${
                          r.status === "CANCELLED"
                            ? "text-gray-400"
                            : "text-red-500"
                        }`}
                      >
                        {formatDateStr(r.return_date)}
                      </td>

                      {/* ACTION */}

                      <td className="p-4 text-right pr-6 relative">

                        <div
                          ref={
                            openDropdown === r.id
                              ? dropdownRef
                              : null
                          }
                          className="inline-block"
                        >

                          <button
                            onClick={(e) => {

                              e.stopPropagation();

                              setOpenDropdown(
                                openDropdown === r.id
                                  ? null
                                  : r.id
                              );
                            }}

                            className="p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-md"
                          >
                            <FiMoreVertical />
                          </button>

                          {openDropdown === r.id && (

                            <div className="absolute right-8 top-10 w-52 bg-white rounded-xl shadow-xl border border-gray-100 z-50 text-left py-2">

                              <button
                                onClick={() => {
                                  setOpenDropdown(null);
                                  onDetailClick?.(r);
                                }}
                                className={`${menuClass} text-gray-700 hover:bg-gray-50`}
                              >
                                <FiEye className="inline mr-2" />
                                View Details
                              </button>

                              {r.status !== "CANCELLED" && (

                                <button
                                  onClick={() => {
                                    setOpenDropdown(null);
                                    onAlterationClick?.(r);
                                  }}
                                  className={`${menuClass} text-gray-700 hover:bg-purple-50`}
                                >
                                  <FiScissors className="inline mr-2" />
                                  Manage Alterations
                                </button>

                              )}

                              {canCancel && (

                                <button
                                  onClick={() =>
                                    handlePickup(r)
                                  }
                                  className={`${menuClass} text-gray-700 hover:bg-blue-50`}
                                >
                                  <FiPackage className="inline mr-2" />
                                  Mark as Collected
                                </button>

                              )}

                              {[
                                "ACTIVE",
                                "OVERDUE",
                              ].includes(r.status) &&
                                !r.is_returned && (

                                <button
                                  onClick={() => {

                                    setOpenDropdown(null);

                                    setSelectedRental(r);

                                    setShowConfirm(true);
                                  }}
                                  className={`${menuClass} text-green-600 hover:bg-green-50`}
                                >
                                  <FiCheckCircle className="inline mr-2" />
                                  Mark Returned
                                </button>

                              )}

                              {canCancel && (

                                <>

                                  <div className="h-px bg-gray-100 my-1" />

                                  <button
                                    onClick={() =>
                                      handleCancel(r)
                                    }
                                    className={`${menuClass} text-red-600 hover:bg-red-50`}
                                  >
                                    <FiXCircle className="inline mr-2" />
                                    Cancel Booking
                                  </button>

                                </>

                              )}

                            </div>

                          )}

                        </div>

                      </td>

                    </tr>

                  );

                })

              )}

            </tbody>

          </table>

        )}

      </div>

      {/* PAGINATION */}

      {filteredRentals.length > 0 && (

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4 border-t border-gray-100 bg-gray-50/30">

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">

            Showing {indexOfFirstItem + 1} to{" "}

            {Math.min(
              indexOfLastItem,
              filteredRentals.length
            )}{" "}

            of {filteredRentals.length} rentals

          </p>

          <div className="flex items-center gap-1 flex-wrap">

            <button
              disabled={currentPage === 1}

              onClick={() =>
                setCurrentPage((p) => p - 1)
              }

              className="p-2 border border-gray-200 rounded-lg disabled:opacity-30"
            >
              <FiChevronLeft size={16} />
            </button>

            {Array.from(
              { length: totalPages },
              (_, i) => (

                <button
                  key={i}

                  onClick={() =>
                    setCurrentPage(i + 1)
                  }

                  className={`w-8 h-8 rounded-lg text-xs font-bold ${
                    currentPage === i + 1
                      ? "bg-pink-500 text-white"
                      : "bg-gray-50 text-gray-400"
                  }`}
                >
                  {i + 1}
                </button>

              )
            )}

            <button
              disabled={currentPage >= totalPages}

              onClick={() =>
                setCurrentPage((p) => p + 1)
              }

              className="p-2 border border-gray-200 rounded-lg disabled:opacity-30"
            >
              <FiChevronRight size={16} />
            </button>

          </div>

        </div>

      )}

      {/* RETURN MODAL */}

      {showConfirm && selectedRental && (

        <ReturnRentalModal

          rental={selectedRental}

          onClose={() => {
            setShowConfirm(false);
            setSelectedRental(null);
          }}

          onConfirm={async (returnParams) => {

            try {

              await returnRental(
                selectedRental.id,
                returnParams
              );

              setToast({
                message:
                  "Return processed successfully!",
                type: "success",
              });

              setShowConfirm(false);

              setSelectedRental(null);

              onRefresh();

            } catch (err) {

              setToast({
                message:
                  err.response?.data?.error ||
                  "Failed to process return.",
                type: "error",
              });

            }
          }}

        />

      )}

      {/* CANCELLATION MODAL */}

      {cancelRental && (

        <CancelRentalModal

          rental={cancelRental}

          onClose={() =>
            setCancelRental(null)
          }

          onSuccess={
            handleCancellationSuccess
          }

        />

      )}

    </div>
  );
}