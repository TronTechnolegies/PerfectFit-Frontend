
import React, { useState, useRef } from "react";
import { FiX, FiCheck, FiLoader } from "react-icons/fi";

import api from "../../api/backendApi";

export default function RecordPaymentModal({
  module,
  moduleId,
  dueAmount,
  onClose,
  onSave,
}) {

  const [method, setMethod] = useState("CASH");

  const [amount, setAmount] = useState(
    dueAmount || ""
  );

  const [reference, setReference] = useState("");

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const savingRef = useRef(false);

  const outstandingBalance = Math.max(
    0,
    Number(dueAmount || 0)
  );

  const paymentAmount = Number(amount);

  const remainingBalance = Math.max(
    0,
    outstandingBalance -
      (Number.isFinite(paymentAmount)
        ? paymentAmount
        : 0)
  );

  const hasValidOrder = Boolean(
    module && moduleId
  );

  const isValidAmount =
    Number.isFinite(paymentAmount) &&
    paymentAmount > 0 &&
    paymentAmount <= outstandingBalance &&
    /^\d+(\.\d{1,2})?$/.test(String(amount));

  const methods = [

    {
      id: "CASH",
      label: "Cash",
    },

    {
      id: "UPI",
      label: "UPI",
    },

    {
      id: "BANK_TRANSFER",
      label: "Bank Transfer",
    },

  ];

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // RECORD PAYMENT

  const handleSave = async () => {

    if (savingRef.current) return;

    setError("");

    if (!hasValidOrder) {

      setError("Please select a valid order first.");

      return;

    }

    if (outstandingBalance <= 0) {

      setError(
        "This order is already fully paid."
      );

      return;

    }

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {

      setError(
        "Enter a valid payment amount."
      );

      return;

    }

    if (!/^\d+(\.\d{1,2})?$/.test(String(amount))) {

      setError(
        "Enter an amount with a maximum of two decimal places."
      );

      return;

    }

    if (value > outstandingBalance) {

      setError(
        "Payment cannot exceed outstanding balance."
      );

      return;

    }

    savingRef.current = true;

    setSaving(true);

    try {

      await api.post("/payments/record/", {

        module: module,

        module_id: moduleId,

        amount: value.toFixed(2),

        method: method,

        reference: reference.trim(),

      });

    } catch (err) {

      const responseData = err.response?.data;

      let message = "Failed to record payment.";

      if (typeof responseData?.error === "string") {

        message = responseData.error;

      } else if (typeof responseData?.detail === "string") {

        message = responseData.detail;

      } else if (Array.isArray(responseData)) {

        message = responseData.join(", ");

      } else if (
        responseData &&
        typeof responseData === "object"
      ) {

        message =
          Object.values(responseData)
            .flat()
            .filter((value) => typeof value === "string")
            .join(", ") || message;

      }

      setError(message);

      savingRef.current = false;

      setSaving(false);

      return;

    }

    // PAYMENT SUCCESS

    // Parent refreshes the sale/order and closes this modal.

    if (onSave) {

      onSave();

    } else {

      onClose?.();

    }

  };

  return (

    <div className="fixed inset-0 bg-black/40 min-h-screen flex justify-center items-center z-[60] p-3 sm:p-4 md:p-6 backdrop-blur-sm">

      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-gray-100 animate-in zoom-in duration-200 max-h-[90vh] flex flex-col">

        {/* HEADER */}

        <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/50 shrink-0">

          <div>

            <h2 className="font-bold text-gray-800">

              Record Payment

            </h2>

            <p className="text-xs text-gray-400 mt-1">

              Collect outstanding balance

            </p>

          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors disabled:opacity-40"
          >

            <FiX className="text-gray-500" />

          </button>

        </div>

        {/* BODY */}

        <div className="p-5 sm:p-6 space-y-6 text-sm flex-1 overflow-y-auto">

          {/* BALANCE DUE */}

          <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex justify-between items-center gap-3">

            <div className="min-w-0">

              <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest">

                Balance Due

              </p>

              <p className="font-black text-xl sm:text-2xl text-red-600 mt-1">

                ₹{formatMoney(outstandingBalance)}

              </p>

            </div>

            <button
              type="button"
              disabled={
                saving ||
                !hasValidOrder ||
                outstandingBalance <= 0
              }
              onClick={() => {

                setAmount(
                  outstandingBalance.toFixed(2)
                );

                setError("");

              }}
              className="text-xs font-bold text-red-600 hover:text-red-700 bg-white px-3 py-1.5 rounded-lg border border-red-200 shadow-sm transition-colors shrink-0 disabled:opacity-50"
            >

              Pay Full

            </button>

          </div>

          {/* AMOUNT TO PAY */}

          <div>

            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">

              Amount to Pay

            </label>

            <div className="relative mt-2">

              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">

                ₹

              </span>

              <input
                type="number"
                inputMode="decimal"
                min="0.01"
                max={outstandingBalance}
                step="0.01"
                value={amount}
                disabled={saving}
                onChange={(e) => {

                  setAmount(e.target.value);

                  setError("");

                }}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 focus:ring-4 focus:ring-pink-50 outline-none transition-all font-bold text-gray-800 disabled:bg-gray-50"
              />

            </div>

            {paymentAmount > outstandingBalance && (

              <p className="text-xs text-red-500 mt-2">

                Payment cannot exceed ₹
                {formatMoney(outstandingBalance)}.

              </p>

            )}

          </div>

          {/* PAYMENT METHOD */}

          <div>

            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">

              Payment Method

            </label>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-2">

              {methods.map((m) => (

                <button
                  key={m.id}
                  type="button"
                  disabled={saving}
                  onClick={() => setMethod(m.id)}
                  className={`border rounded-xl p-3 text-center transition-all font-bold text-xs disabled:opacity-50 ${
                    method === m.id
                      ? "bg-pink-50 border-pink-300 text-pink-600 shadow-sm"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                  }`}
                >

                  {m.label}

                </button>

              ))}

            </div>

          </div>

          {/* REFERENCE */}

          <div>

            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">

              Reference ID (Optional)

            </label>

            <input
              type="text"
              maxLength={255}
              value={reference}
              disabled={saving}
              onChange={(e) =>
                setReference(e.target.value)
              }
              placeholder="Transaction ID or reference"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 focus:ring-4 focus:ring-pink-50 outline-none transition-all mt-2 disabled:bg-gray-50"
            />

          </div>

          {/* PAYMENT SUMMARY */}

          <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 space-y-3">

            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">

              Payment Summary

            </p>

            <div className="flex items-center justify-between">

              <span className="text-gray-500">

                Current Balance

              </span>

              <span className="font-bold text-gray-800">

                ₹{formatMoney(outstandingBalance)}

              </span>

            </div>

            <div className="flex items-center justify-between">

              <span className="text-gray-500">

                Payment Amount

              </span>

              <span className="font-bold text-green-600">

                ₹{formatMoney(
                  Number.isFinite(paymentAmount)
                    ? Math.max(0, paymentAmount)
                    : 0
                )}

              </span>

            </div>

            <div className="border-t border-gray-200 pt-3 flex items-center justify-between">

              <span className="font-bold text-gray-700">

                Remaining Balance

              </span>

              <span
                className={`text-lg font-black ${
                  remainingBalance > 0
                    ? "text-red-500"
                    : "text-green-600"
                }`}
              >

                ₹{formatMoney(remainingBalance)}

              </span>

            </div>

            {remainingBalance === 0 &&
              isValidAmount &&
              outstandingBalance > 0 && (

                <div className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 rounded-lg p-3">

                  <FiCheck />

                  This payment will clear the full balance.

                </div>

              )}

          </div>

          {/* ERROR MESSAGE */}

          {(error || !hasValidOrder) && (

            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl p-3">

              {error ||
                "Please open a valid order or sale to record a payment."}

            </div>

          )}

        </div>

        {/* FOOTER */}

        <div className="flex gap-3 px-5 sm:px-6 py-4 border-t border-gray-100 bg-gray-50/50 shrink-0">

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-40"
          >

            Cancel

          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={
              saving ||
              !hasValidOrder ||
              !isValidAmount
            }
            className="flex-[2] flex items-center justify-center gap-2 py-3 bg-pink-500 text-white rounded-xl font-bold shadow-lg shadow-pink-200 hover:bg-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >

            {saving ? (

              <>

                <FiLoader className="animate-spin" />

                Saving...

              </>

            ) : (

              <>

                <FiCheck />

                Record Payment

              </>

            )}

          </button>

        </div>

      </div>

    </div>

  );

}
