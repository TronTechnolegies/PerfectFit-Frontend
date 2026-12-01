import React, { useState } from "react";

import {
  FiX,
  FiUser,
  FiCalendar,
  FiDollarSign,
  FiShoppingBag,
  FiTruck,
  FiCheckCircle,
  FiScissors,
  FiXCircle,
} from "react-icons/fi";

import {
  pickupRental,
  returnRental,
} from "../../api/rentalApi";

import ReturnRentalModal from "./ReturnRentalModal";

import RecordPaymentModal from "../billing/RecordPaymentModal";

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function RentalDetailModal({
  order,
  onClose,
  onRefresh,
  onAlterationClick,
}) {

  const [loading, setLoading] = useState(false);

  const [showReturnModal, setShowReturnModal] =
    useState(false);

  const [showPaymentModal, setShowPaymentModal] =
    useState(false);

  if (!order) return null;

  // ORDER STATUS

  const isCancelled =
    order.status === "CANCELLED";

  const isReturned =
    order.status === "RETURNED" ||
    order.is_returned;

  const isPreBooked = [
    "PRE_BOOKED",
    "READY_FOR_PICKUP",
  ].includes(order.status);

  const isActive = [
    "ACTIVE",
    "OVERDUE",
  ].includes(order.status);

  // FINANCIAL DETAILS

  const payments = order.payments || [];

  const balance = isCancelled
    ? 0
    : Math.max(
        0,
        Number(order.due_amount || 0)
      );

  const rentalRefund = payments
    .filter(
      (p) =>
        p.payment_type === "REFUND" &&
        p.expense_category !== "deposit"
    )
    .reduce(
      (total, p) =>
        total + Number(p.amount || 0),
      0
    );

  const depositRefund = Number(
    order.refunded_amount || 0
  );

  const totalRefund =
    rentalRefund + depositRefund;

  const retainedAmount = Math.max(
    0,
    Number(order.advance_paid || 0)
  );

  const originalAdvance =
    retainedAmount + rentalRefund;

  // PICKUP HANDLER

  const handlePickup = async () => {

    if (loading || isCancelled) return;

    if (
      !window.confirm(
        "Mark this pre-booking as collected?"
      )
    ) return;

    setLoading(true);

    try {

      await pickupRental(order.id);

      onRefresh();

      onClose();

    } catch (err) {

      alert(
        err.response?.data?.error ||
        "Failed to mark order as collected."
      );

    } finally {

      setLoading(false);

    }
  };

  // STATUS COLOR

  const getStatusColor = (status) => {

    switch (status) {

      case "PRE_BOOKED":
        return "bg-blue-100 text-blue-800 border-blue-200";

      case "READY_FOR_PICKUP":
        return "bg-purple-100 text-purple-800 border-purple-200";

      case "ACTIVE":
        return "bg-green-100 text-green-800 border-green-200";

      case "RETURNED":
        return "bg-gray-100 text-gray-700 border-gray-200";

      case "OVERDUE":
        return "bg-red-100 text-red-800 border-red-200";

      case "CANCELLED":
        return "bg-red-100 text-red-700 border-red-200";

      default:
        return "bg-gray-100 text-gray-800 border-gray-200";

    }
  };

  const statusColor =
    getStatusColor(order.status);

  return (
    <>

      <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6 backdrop-blur-sm overflow-hidden">

        <div className="bg-white w-full max-w-2xl rounded-2xl max-h-[90vh] shadow-2xl overflow-hidden border border-gray-100 flex flex-col">

          {/* HEADER */}

          <div className="flex justify-between items-center px-4 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/50 shrink-0">

            <div>

              <h2 className="text-lg sm:text-xl font-bold text-gray-800 flex items-center gap-2 flex-wrap">

                Order{" "}

                {order.order_code ||
                  `ORD-${String(order.id).padStart(4, "0")}`}

                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold border ${statusColor}`}
                >
                  {order.status.replace(/_/g, " ")}
                </span>

              </h2>

              <p className="text-xs text-gray-500 mt-1 font-medium">

                {order.booking_type?.replace(/_/g, " ")}

              </p>

            </div>

            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 rounded-full bg-white shadow-sm border border-gray-100"
            >
              <FiX className="text-gray-500" />
            </button>

          </div>

          {/* CONTENT */}

          <div className="p-4 sm:p-6 space-y-6 flex-1 overflow-y-auto">

            {/* CANCELLATION ALERT */}

            {isCancelled && (

              <div className="bg-red-50 border border-red-100 rounded-xl p-4">

                <div className="flex gap-3 items-start">

                  <FiXCircle
                    size={22}
                    className="text-red-500 shrink-0"
                  />

                  <div>

                    <h3 className="text-sm font-bold text-red-700">
                      Booking Cancelled
                    </h3>

                    <p className="text-xs text-red-600 mt-2">

                      Reason:{" "}

                      {order.cancellation_reason ||
                        "Not specified"}

                    </p>

                    {order.cancelled_at && (

                      <p className="text-xs text-red-500 mt-1">

                        Cancelled On:{" "}

                        {new Date(
                          order.cancelled_at
                        ).toLocaleString()}

                      </p>

                    )}

                    <p className="text-xs text-red-500 mt-2">
                      This booking's reservation has been released.
                    </p>

                  </div>

                </div>

              </div>

            )}

            {/* ACTION BAR */}

            {!isCancelled && (

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">

                <button
                  onClick={() =>
                    onAlterationClick?.(order)
                  }
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg text-sm font-bold hover:bg-purple-100 border border-purple-200"
                >

                  <FiScissors />

                  Alterations

                  {order.alterations_count > 0 && (

                    <span className="bg-purple-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                      {order.alterations_count}
                    </span>

                  )}

                </button>

                <div className="hidden sm:block flex-1" />

                {isPreBooked && !isReturned && (

                  <button
                    onClick={handlePickup}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 disabled:opacity-50"
                  >
                    <FiTruck />

                    {loading
                      ? "Processing..."
                      : "Mark as Collected"}
                  </button>

                )}

                {isActive && !isReturned && (

                  <button
                    onClick={() =>
                      setShowReturnModal(true)
                    }
                    className="flex items-center justify-center gap-2 px-5 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700"
                  >

                    <FiCheckCircle />

                    Process Return

                  </button>

                )}

              </div>

            )}

            {/* DETAILS GRID */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              {/* CUSTOMER DETAILS */}

              <div className="space-y-3">

                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

                  <FiUser />

                  Customer

                </h3>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">

                  <p className="font-bold text-gray-800 text-lg">
                    {order.customer_name}
                  </p>

                  <p className="text-sm text-gray-600 mt-1">
                    Phone: {order.customer_phone}
                  </p>

                </div>

              </div>

              {/* RENTAL PERIOD */}

              <div className="space-y-3">

                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

                  <FiCalendar />

                  Rental Period

                </h3>

                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm grid grid-cols-2 gap-4">

                  <div>

                    <p className="text-[10px] font-bold text-gray-400 uppercase">
                      Pickup Date
                    </p>

                    <p className="font-bold text-gray-800 text-sm mt-1">
                      {order.rental_date}
                    </p>

                  </div>

                  <div>

                    <p className="text-[10px] font-bold text-gray-400 uppercase">
                      Return Date
                    </p>

                    <p className="font-bold text-red-500 text-sm mt-1">
                      {order.return_date}
                    </p>

                  </div>

                </div>

              </div>

              {/* RENTAL ITEMS */}

              <div className="space-y-3 sm:col-span-2">

                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

                  <FiShoppingBag />

                  Items Rented

                </h3>

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">

                  {(order.items || []).map(
                    (item, index) => (

                      <div
                        key={index}
                        className="p-4 border-b border-gray-50 last:border-0 flex justify-between gap-3 items-center"
                      >

                        <div>

                          <p className="font-bold text-gray-800">
                            {item.product_name}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">

                            Code: {item.product_code}

                            {" | "}

                            Unit: {item.unit_id}

                          </p>

                        </div>

                        <span
                          className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${
                            isCancelled

                              ? "bg-gray-100 text-gray-500"

                              : item.unit_status === "available"

                                ? "bg-green-100 text-green-600"

                                : item.unit_status === "rented"

                                  ? "bg-blue-100 text-blue-600"

                                  : "bg-gray-100 text-gray-500"
                          }`}
                        >

                          {isCancelled
                            ? "Reservation Released"
                            : item.unit_status || "Unknown"}

                        </span>

                      </div>

                    )
                  )}

                </div>

              </div>

              {/* TIMELINE */}

              <div className="space-y-3 sm:col-span-2">

                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

                  <FiCheckCircle />

                  Timeline & Notes

                </h3>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-5">

                  {/* BOOKING DATE */}

                  <div className="flex items-center gap-4">

                    <div className="w-3 h-3 rounded-full bg-green-500 shrink-0" />

                    <div>

                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        Booked On
                      </p>

                      <p className="text-sm font-bold text-gray-800">

                        {new Date(
                          order.booking_date ||
                          order.created_at ||
                          order.rental_date
                        ).toLocaleString()}

                      </p>

                    </div>

                  </div>

                  {!isCancelled && (

                    <>

                      {/* COLLECTION DATE */}

                      <div className="flex items-center gap-4">

                        <div
                          className={`w-3 h-3 rounded-full shrink-0 ${
                            order.collected_at
                              ? "bg-blue-500"
                              : "bg-gray-300"
                          }`}
                        />

                        <div>

                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">

                            {order.collected_at
                              ? "Collected On (Actual)"
                              : "Pickup Date (Planned)"}

                          </p>

                          <p className="text-sm font-bold text-gray-800">

                            {order.collected_at
                              ? new Date(
                                  order.collected_at
                                ).toLocaleString()
                              : order.rental_date}

                          </p>

                        </div>

                      </div>

                      {/* RETURN DATE */}

                      <div className="flex items-center gap-4">

                        <div
                          className={`w-3 h-3 rounded-full shrink-0 ${
                            order.returned_at ||
                            order.is_returned
                              ? "bg-purple-500"
                              : "bg-gray-300"
                          }`}
                        />

                        <div>

                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">

                            {order.returned_at ||
                            order.is_returned
                              ? "Returned On (Actual)"
                              : "Return Date (Planned)"}

                          </p>

                          <p className="text-sm font-bold text-gray-800">

                            {order.returned_at
                              ? new Date(
                                  order.returned_at
                                ).toLocaleString()
                              : order.return_date}

                          </p>

                        </div>

                      </div>

                    </>

                  )}

                  {/* CANCELLED DATE */}

                  {isCancelled && (

                    <div className="flex items-center gap-4">

                      <div className="w-3 h-3 rounded-full bg-red-500 shrink-0" />

                      <div>

                        <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">
                          Cancelled On
                        </p>

                        <p className="text-sm font-bold text-red-600">

                          {order.cancelled_at

                            ? new Date(
                                order.cancelled_at
                              ).toLocaleString()

                            : "-"}

                        </p>

                      </div>

                    </div>

                  )}

                  {order.notes && (

                    <div className="pt-4 border-t border-gray-100">

                      <p className="text-xs font-bold text-gray-400 uppercase">
                        Booking Notes
                      </p>

                      <p className="text-sm text-gray-700 mt-2 bg-gray-50 p-3 rounded-lg">
                        {order.notes}
                      </p>

                    </div>

                  )}

                </div>

              </div>

              {/* FINANCIAL DETAILS */}

              <div className="space-y-3 sm:col-span-2">

                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

                  <FiDollarSign />

                  Payment Details

                </h3>

                <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    <div>

                      <p className="text-[10px] font-bold text-gray-400 uppercase">
                        Rental Amount
                      </p>

                      <p className="font-black text-gray-800 text-xl mt-1">
                        ₹{formatMoney(order.rental_amount)}
                      </p>

                    </div>

                    <div>

                      <p className="text-[10px] font-bold text-gray-400 uppercase">

                        {isCancelled
                          ? "Original Advance"
                          : "Advance Paid"}

                      </p>

                      <p className="font-black text-green-600 text-xl mt-1">

                        ₹{formatMoney(
                          isCancelled
                            ? originalAdvance
                            : order.advance_paid
                        )}

                      </p>

                    </div>

                    <div
                      className={`px-4 py-3 rounded-xl border ${
                        balance > 0

                          ? "bg-red-50 border-red-100"

                          : "bg-green-50 border-green-100"
                      }`}
                    >

                      <p className="text-[10px] font-bold text-gray-500 uppercase">
                        Balance Due
                      </p>

                      <p
                        className={`font-black text-xl mt-1 ${
                          balance > 0
                            ? "text-red-600"
                            : "text-green-600"
                        }`}
                      >
                        ₹{formatMoney(balance)}
                      </p>

                    </div>

                  </div>

                  {/* COUPON DETAILS */}

                  {order.coupon_code && (

                    <div className="pt-4 border-t border-gray-100">

                      <span className="bg-pink-50 text-pink-600 text-xs font-bold px-3 py-1 rounded">

                        Coupon: {order.coupon_code}

                        {" — Saved ₹"}

                        {formatMoney(order.discount_amount)}

                      </span>

                    </div>

                  )}

                  {/* SECURITY DEPOSIT */}

                  {(Number(order.security_deposit) > 0 ||
                    isReturned ||
                    isCancelled) && (

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-100">

                      <div>

                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          Security Deposit
                        </p>

                        <p className="font-bold text-gray-800 mt-1">
                          ₹{formatMoney(order.security_deposit)}
                        </p>

                      </div>

                      <div>

                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          Deposit Status
                        </p>

                        <span
                          className={`inline-block text-[9px] font-black uppercase px-2 py-1 rounded mt-1 ${
                            order.deposit_status === "held"

                              ? "bg-yellow-100 text-yellow-700"

                              : order.deposit_status === "refunded"

                                ? "bg-green-100 text-green-700"

                                : "bg-red-100 text-red-700"
                          }`}
                        >

                          {order.deposit_status?.replace(
                            /_/g,
                            " "
                          ) || "-"}

                        </span>

                      </div>

                      <div>

                        <p className="text-[10px] font-bold text-gray-400 uppercase">
                          Deposit Refunded
                        </p>

                        <p className="font-bold text-green-600 mt-1">
                          ₹{formatMoney(depositRefund)}
                        </p>

                      </div>

                      {Number(order.deducted_amount) > 0 && (

                        <div>

                          <p className="text-[10px] font-bold text-gray-400 uppercase">
                            Deducted
                          </p>

                          <p className="font-bold text-red-600 mt-1">
                            ₹{formatMoney(order.deducted_amount)}
                          </p>

                        </div>

                      )}

                    </div>

                  )}

                  {/* CANCELLATION REFUND SUMMARY */}

                  {isCancelled && (

                    <div className="bg-green-50 border border-green-100 rounded-xl p-4 space-y-3">

                      <h4 className="text-xs font-bold text-green-700 uppercase tracking-wider">
                        Cancellation Settlement
                      </h4>

                      <div className="flex justify-between text-sm">

                        <span className="text-gray-600">
                          Rental Refund
                        </span>

                        <span className="font-bold text-gray-800">
                          ₹{formatMoney(rentalRefund)}
                        </span>

                      </div>

                      <div className="flex justify-between text-sm">

                        <span className="text-gray-600">
                          Security Deposit Refund
                        </span>

                        <span className="font-bold text-gray-800">
                          ₹{formatMoney(depositRefund)}
                        </span>

                      </div>

                      <div className="flex justify-between text-sm">

                        <span className="text-gray-600">
                          Retained Advance
                        </span>

                        <span className="font-bold text-gray-800">
                          ₹{formatMoney(retainedAmount)}
                        </span>

                      </div>

                      <div className="border-t border-green-200 pt-3 flex justify-between items-center">

                        <span className="font-bold text-green-800">
                          Total Refunded
                        </span>

                        <span className="text-2xl font-black text-green-600">
                          ₹{formatMoney(totalRefund)}
                        </span>

                      </div>

                    </div>

                  )}

                  {/* DAMAGE NOTES */}

                  {order.damage_notes && (

                    <div className="bg-red-50 p-3 rounded-lg border border-red-100 text-sm text-red-700">

                      <strong className="block text-xs mb-1">
                        Damage Notes
                      </strong>

                      {order.damage_notes}

                    </div>

                  )}

                </div>

              </div>

              {/* PAYMENT HISTORY */}

              <div className="space-y-3 sm:col-span-2">

                <div className="flex justify-between items-center flex-wrap gap-3">

                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">

                    <FiDollarSign />

                    Payment History

                  </h3>

                  {!isCancelled &&
                    !isReturned &&
                    balance > 0 && (

                    <button
                      onClick={() =>
                        setShowPaymentModal(true)
                      }
                      className="text-[10px] font-black uppercase bg-green-50 text-green-600 px-3 py-2 rounded-lg hover:bg-green-100"
                    >
                      + Record Payment
                    </button>

                  )}

                </div>

                {payments.length > 0 ? (

                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">

                    <table className="w-full text-left text-sm min-w-[550px]">

                      <thead className="bg-gray-50 text-[10px] uppercase text-gray-500 font-black tracking-wider">

                        <tr>
                          <th className="px-4 py-3">
                            Date
                          </th>

                          <th className="px-4 py-3">
                            Type
                          </th>

                          <th className="px-4 py-3">
                            Amount
                          </th>

                          <th className="px-4 py-3">
                            Method
                          </th>

                          <th className="px-4 py-3">
                            Reference
                          </th>
                        </tr>

                      </thead>

                      <tbody className="divide-y divide-gray-100 text-xs">

                        {payments.map((p, index) => {

                          const isRefund =
                            p.payment_type === "REFUND";

                          const isDeposit =
                            p.expense_category === "deposit";

                          const paymentLabel = isRefund

                            ? isDeposit

                              ? "Deposit Refund"

                              : "Rental Refund"

                            : isDeposit

                              ? "Deposit"

                              : "Payment";

                          return (

                            <tr
                              key={p.id || index}
                              className="hover:bg-gray-50"
                            >

                              <td className="px-4 py-3 font-medium text-gray-600">

                                {p.date

                                  ? new Date(
                                      p.date
                                    ).toLocaleDateString()

                                  : "-"}

                              </td>

                              <td className="px-4 py-3">

                                <span
                                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                                    isRefund

                                      ? "bg-red-100 text-red-600"

                                      : isDeposit

                                        ? "bg-blue-100 text-blue-600"

                                        : "bg-green-100 text-green-600"
                                  }`}
                                >
                                  {paymentLabel}
                                </span>

                              </td>

                              <td
                                className={`px-4 py-3 font-bold whitespace-nowrap ${
                                  isRefund
                                    ? "text-red-600"
                                    : "text-gray-800"
                                }`}
                              >

                                {isRefund ? "- " : ""}

                                ₹{formatMoney(p.amount)}

                              </td>

                              <td className="px-4 py-3">

                                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-[10px] font-bold">

                                  {p.method?.replace(
                                    /_/g,
                                    " "
                                  ) || "-"}

                                </span>

                              </td>

                              <td className="px-4 py-3 text-gray-500 font-mono text-[10px]">
                                {p.reference || "-"}
                              </td>

                            </tr>

                          );

                        })}

                      </tbody>

                    </table>

                  </div>

                ) : (

                  <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 text-center text-xs text-gray-500">

                    No payments recorded yet.

                  </div>

                )}

              </div>

            </div>

          </div>

          {/* FOOTER */}

          <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">

            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 font-semibold text-sm rounded-lg hover:bg-gray-100"
            >
              Close
            </button>

          </div>

        </div>

      </div>

      {/* RECORD PAYMENT MODAL */}

      {showPaymentModal && !isCancelled && !isReturned && (

        <RecordPaymentModal

          module="RENTAL"

          moduleId={order.id}

          dueAmount={balance}

          onClose={() =>
            setShowPaymentModal(false)
          }

          onSave={() => {

            setShowPaymentModal(false);

            onRefresh();

            onClose();
          }}

        />

      )}

      {/* RETURN RENTAL MODAL */}

      {showReturnModal && !isCancelled && (

        <ReturnRentalModal

          rental={order}

          onClose={() =>
            setShowReturnModal(false)
          }

          onConfirm={async (returnParams) => {

            try {

              await returnRental(
                order.id,
                returnParams
              );

              setShowReturnModal(false);

              onRefresh();

              onClose();

            } catch (err) {

              alert(
                err.response?.data?.error ||
                "Failed to process return."
              );

            }
          }}

        />

      )}

    </>
  );
}