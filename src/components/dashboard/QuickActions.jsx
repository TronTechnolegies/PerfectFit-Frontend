import React, { useState, useRef } from "react";

import {
  FiRotateCcw,
  FiScissors,
  FiShoppingBag,
  FiBell,
  FiRefreshCw,
} from "react-icons/fi";

import {
  sendReminders,
  returnRental,
} from "../../api/rentalApi";

import Toast from "../common/Toast";
import NewRentalModal from "../rental/NewRentalModal";
import NewStitchingOrderModal from "../stitching/NewStitchingOrderModal";
import ReceiveReturnModal from "./ReceiveReturnModal";
import ReturnRentalModal from "../rental/ReturnRentalModal";

export default function QuickActions() {

  const [rentalOpen, setRentalOpen] = useState(false);
  const [stitchingOpen, setStitchingOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reminding, setReminding] = useState(false);
  const [toast, setToast] = useState(null);

  const savedOrder = useRef(false);

  // REFRESH ONLY AFTER CLOSING SUCCESS MODAL

  const closeOrder = (setOpen) => {
    setOpen(false);

    if (savedOrder.current) {
      savedOrder.current = false;
      window.location.reload();
    }
  };

  const markOrderSaved = () => {
    savedOrder.current = true;
  };

  // EMAIL REMINDERS

  const handleSendReminders = async () => {
    setReminding(true);

    try {
      const response = await sendReminders();

      setToast({
        message: `Success! Sent ${response.data.total_reminders_sent} email reminders.`,
        type: "success",
      });

    } catch (err) {

      setToast({
        message:
          err.response?.data?.error ||
          "Failed to send reminders.",
        type: "error",
      });

    } finally {
      setReminding(false);
    }
  };

  return (
    <>
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#00000014]">

        <h3 className="text-xs sm:text-sm text-gray-400 mb-3 font-semibold uppercase tracking-wider">
          QUICK ACTIONS
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-2.5 sm:gap-3">

          {/* NEW RENTAL */}

          <div
            onClick={() => setRentalOpen(true)}
            className="border border-[#00000014] rounded-lg p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 hover:bg-[#FFF5F8] cursor-pointer transition select-none"
          >
            <FiShoppingBag className="text-pink-500 text-lg sm:text-xl" />

            <p className="text-xs sm:text-sm font-medium">
              New Rental
            </p>
          </div>

          {/* RECEIVE RETURN */}

          <div
            onClick={() => setReturnOpen(true)}
            className="border border-[#00000014] rounded-lg p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 hover:bg-[#FFF5F8] cursor-pointer transition select-none"
          >
            <FiRotateCcw className="text-pink-500 text-lg sm:text-xl" />

            <p className="text-xs sm:text-sm font-medium">
              Receive Return
            </p>
          </div>

          {/* CUSTOM ORDER */}

          <div
            onClick={() => setStitchingOpen(true)}
            className="border border-[#00000014] rounded-lg p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-1.5 sm:gap-2 hover:bg-[#FFF5F8] cursor-pointer transition select-none col-span-2 sm:col-span-1 xl:col-span-2 2xl:col-span-1"
          >
            <FiScissors className="text-pink-500 text-lg sm:text-xl" />

            <p className="text-xs sm:text-sm font-medium">
              Custom Order
            </p>
          </div>

          {/* EMAIL REMINDERS - DISABLED */}

          {/*
          <div
            onClick={handleSendReminders}
            className={`border border-[#00000014] rounded-lg p-4 flex flex-col items-center gap-2 hover:bg-[#FFF5F8] cursor-pointer ${
              reminding
                ? "opacity-50 pointer-events-none"
                : ""
            }`}
          >
            {reminding ? (
              <FiRefreshCw className="text-pink-500 animate-spin" />
            ) : (
              <FiBell className="text-pink-500" />
            )}

            <p className="text-sm">Reminders</p>
          </div>
          */}

        </div>
      </div>

      {/* NEW RENTAL MODAL */}

      {rentalOpen && (
        <NewRentalModal
          onClose={() => closeOrder(setRentalOpen)}
          onSave={markOrderSaved}
        />
      )}

      {/* CUSTOM ORDER MODAL */}

      {stitchingOpen && (
        <NewStitchingOrderModal
          onClose={() => closeOrder(setStitchingOpen)}
          onSave={markOrderSaved}
        />
      )}

      {/* SELECT RENTAL FOR RETURN */}

      {returnOpen && !selected && (
        <ReceiveReturnModal
          onClose={() => setReturnOpen(false)}
          onSelect={(data) => setSelected(data)}
        />
      )}

      {/* RENTAL RETURN SETTLEMENT */}

      {selected && (
        <ReturnRentalModal
          rental={selected}
          onClose={() => setSelected(null)}
          onConfirm={async (returnParams) => {
            try {

              await returnRental(
                selected.id,
                returnParams
              );

              setSelected(null);
              setReturnOpen(false);

              window.location.reload();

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

      {/* TOAST MESSAGE */}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

    </>
  );
}