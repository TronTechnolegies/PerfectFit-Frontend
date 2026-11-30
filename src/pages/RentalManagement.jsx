import React, { useState, useEffect } from "react";

import RentalStats from "../components/rental/RentalStats";
import RentalTable from "../components/rental/RentalTable";
import RentalTodayWork from "../components/rental/RentalTodayWork";
import NewRentalModal from "../components/rental/NewRentalModal";
import AlterationModal from "../components/rental/AlterationModal";
import RentalDetailModal from "../components/rental/RentalDetailModal";

import {
  getRentals,
  sendReminders,
  getOrderByBarcode,
} from "../api/rentalApi";

import Toast from "../components/common/Toast";
import { FiRefreshCw } from "react-icons/fi";

export default function RentalManagement() {

  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reminding, setReminding] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [alterationModalOrder, setAlterationModalOrder] =
    useState(null);

  const [detailModalOrder, setDetailModalOrder] =
    useState(null);

  const [toast, setToast] = useState(null);

  const [returnBarcode, setReturnBarcode] = useState("");
  const [scanningReturn, setScanningReturn] = useState(false);

  // BARCODE RETURN SCAN

  const handleReturnScan = async (e) => {

    e.preventDefault();

    if (!returnBarcode.trim()) return;

    setScanningReturn(true);

    try {

      const res = await getOrderByBarcode(
        returnBarcode.trim()
      );

      setDetailModalOrder(res.data);
      setReturnBarcode("");

    } catch (err) {

      setToast({
        message:
          err.response?.data?.error ||
          "No active rental found for this barcode",
        type: "error",
      });

    } finally {

      setScanningReturn(false);

    }
  };

  // LOAD RENTALS

  const loadRentals = async () => {

    setLoading(true);

    try {

      const response = await getRentals();

      setRentals(response.data);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }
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

  useEffect(() => {

    loadRentals();

  }, []);

  const handleNewRentalSaved = () => {

    loadRentals();

  };

  return (
    <div className="space-y-4 sm:space-y-6 pt-2 sm:pt-4">

      {/* PAGE HEADER */}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 bg-white p-3.5 sm:p-4 rounded-xl border border-[#00000014]">

        <div>

          <h1 className="text-lg sm:text-xl font-bold text-gray-800">
            Rental Dashboard
          </h1>

          <p className="text-xs sm:text-sm text-gray-400">
            Track bookings and manage returns
          </p>

        </div>

        {/* HEADER ACTIONS */}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">

          {/* BARCODE SCANNER */}

          <form
            onSubmit={handleReturnScan}
            className="flex gap-2 w-full sm:w-auto"
          >

            <input
              type="text"
              placeholder="Scan Barcode to Return..."
              className="border border-[#00000014] rounded-lg px-3 py-2 text-sm outline-none focus:border-pink-300 w-full min-w-0 sm:w-56 font-mono"
              value={returnBarcode}
              onChange={(e) =>
                setReturnBarcode(e.target.value)
              }
              disabled={scanningReturn}
            />

            <button
              type="submit"
              disabled={scanningReturn || !returnBarcode}
              className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-50 cursor-pointer shrink-0 transition"
            >

              {scanningReturn ? "..." : "Find"}

            </button>

          </form>

          {/* EMAIL REMINDERS */}

          {import.meta.env.VITE_ENABLE_EMAIL_REMINDERS ===
            "true" && (

            <button
              onClick={handleSendReminders}
              disabled={reminding}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-pink-500 text-white rounded-lg text-sm font-medium hover:bg-pink-600 transition disabled:opacity-50 cursor-pointer"
            >

              {reminding ? (
                <FiRefreshCw className="animate-spin" />
              ) : null}

              Send Due Reminders

            </button>

          )}

        </div>

      </div>

      {/* STATISTICS */}

      <RentalStats rentals={rentals} />

      {/* MAIN CONTENT */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">

        {/* RENTAL TABLE */}

        <div className="xl:col-span-2 min-w-0">

          <RentalTable
            rentals={rentals}
            loading={loading}
            onRefresh={loadRentals}
            onNewRentalClick={() => setIsModalOpen(true)}
            setToast={setToast}
            onDetailClick={(order) =>
              setDetailModalOrder(order)
            }
            onAlterationClick={(order) =>
              setAlterationModalOrder(order)
            }
          />

        </div>

        {/* TODAY'S WORK */}

        <div className="min-w-0">

          <RentalTodayWork
            onAlterationClick={(order) =>
              setAlterationModalOrder(order)
            }
          />

        </div>

      </div>

      {/* NEW RENTAL MODAL */}

      {isModalOpen && (

        <NewRentalModal
          onClose={() => setIsModalOpen(false)}
          onSave={handleNewRentalSaved}
        />

      )}

      {/* RENTAL DETAILS MODAL */}

      {detailModalOrder && (

        <RentalDetailModal
          order={detailModalOrder}
          onClose={() => setDetailModalOrder(null)}
          onRefresh={loadRentals}
          onAlterationClick={(order) =>
            setAlterationModalOrder(order)
          }
        />

      )}

      {/* ALTERATION MODAL */}

      {alterationModalOrder && (

        <AlterationModal
          order={alterationModalOrder}
          onClose={() => {
            setAlterationModalOrder(null);
            loadRentals();
          }}
        />

      )}

      {/* TOAST */}

      {toast && (

        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />

      )}

    </div>
  );
}