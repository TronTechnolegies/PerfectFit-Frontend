import React, { useEffect, useState } from "react";
import {
  FiEdit,
  FiX,
  FiCheck,
  FiSettings,
  FiAlertTriangle,
  FiPrinter,
} from "react-icons/fi";

import { getServerUrl } from "../../api/backendApi";

import {
  getItemHistory,
  getItemUnits,
  updateUnitStatus,
} from "../../api/rentalApi";

import Loader from "../common/Loader";
import ProtectedImage from "../common/ProtectedImage";

// UNIT STATUS LABELS

const statusLabels = {
  available: "Available",
  rented: "Rented",
  washing: "In Washing",
  repair: "Under Repair",
  restoration_pending: "Restoration Pending",
  damaged: "Damaged",
  retired: "Retired",
};

// UNIT STATUS COLORS

const statusStyles = {
  available:
    "bg-green-100 text-green-600 border-green-200",

  rented:
    "bg-blue-100 text-blue-600 border-blue-200",

  washing:
    "bg-orange-100 text-orange-600 border-orange-200",

  repair:
    "bg-purple-100 text-purple-600 border-purple-200",

  restoration_pending:
    "bg-amber-100 text-amber-700 border-amber-200",

  damaged:
    "bg-red-100 text-red-600 border-red-200",

  retired:
    "bg-gray-100 text-gray-600 border-gray-200",
};

export default function InventoryDetailsModal({
  item,
  onClose,
  onEdit,
}) {
  const [history, setHistory] = useState([]);
  const [units, setUnits] = useState([]);

  const [loading, setLoading] = useState(false);
  const [unitsLoading, setUnitsLoading] = useState(true);
  const [unitsLoaded, setUnitsLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editingUnitId, setEditingUnitId] =
    useState(null);

  const [unitForm, setUnitForm] = useState({
    status: "",
    notes: "",
    size: "",
  });

  const [error, setError] = useState("");

  // LOAD INVENTORY DETAILS

  const loadData = async () => {
    if (!item?.id) return;

    setLoading(true);
    setUnitsLoading(true);
    setUnitsLoaded(false);
    setError("");

    try {
      const [historyRes, unitsRes] =
        await Promise.all([
          getItemHistory(item.id),
          getItemUnits(item.id),
        ]);

      setHistory(historyRes.data.history || []);
      setUnits(unitsRes.data || []);
      setUnitsLoaded(true);
    } catch (err) {
      console.error(
        "Failed to load item data",
        err
      );

      setError("Failed to load inventory details.");
    } finally {
      setLoading(false);
      setUnitsLoading(false);
    }
  };

  useEffect(() => {
    setHistory([]);
    setUnits([]);
    setEditingUnitId(null);

    loadData();
  }, [item?.id]);

  // STOCK CALCULATIONS

  const totalStock = unitsLoaded
    ? units.length
    : item?.total_stock || 0;

  const availableStock = unitsLoaded
    ? units.filter(
        (unit) => unit.status === "available"
      ).length
    : item?.available_stock || 0;

  const restorationPendingCount = units.filter(
    (unit) =>
      unit.status === "restoration_pending"
  ).length;

  // EDIT PHYSICAL UNIT

  const handleEditUnit = (unit) => {
    if (saving) return;

    setError("");

    setEditingUnitId(unit.id);

    setUnitForm({
      status: unit.status,
      notes: unit.notes || "",
      size: unit.size || "",
    });
  };

  // CANCEL EDIT

  const handleCancelEdit = () => {
    if (saving) return;

    setEditingUnitId(null);

    setUnitForm({
      status: "",
      notes: "",
      size: "",
    });

    setError("");
  };

  // UPDATE UNIT STATUS

  const handleUpdateUnit = async (unitId) => {
    if (saving) return;

    setError("");

    const currentUnit = units.find(
      (unit) => unit.id === unitId
    );

    if (!currentUnit) {
      setError("Physical unit not found.");
      return;
    }

    if (!unitForm.status) {
      setError("Please select a unit status.");
      return;
    }

    if (!unitForm.size.trim()) {
      setError("Please enter the unit size.");
      return;
    }

    // CONFIRM RESTORATION COMPLETION

    if (
      currentUnit.status === "restoration_pending" &&
      unitForm.status === "available"
    ) {
      const confirmed = window.confirm(
        `Confirm restoration for ${currentUnit.unit_id}?\n\n` +
          "Has the original size and condition been restored?\n\n" +
          "This unit will become available for rental."
      );

      if (!confirmed) return;
    }

    setSaving(true);

    try {
        await updateUnitStatus(unitId, {
          status: unitForm.status,
          size: unitForm.size.trim(),
          notes: unitForm.notes,

          expected_status: currentUnit.status,

          restoration_confirmed:
            currentUnit.status === "restoration_pending" &&
            unitForm.status === "available",
        });

      // UPDATE LOCAL STATE AFTER SUCCESS

      setUnits((previousUnits) =>
        previousUnits.map((unit) =>
          unit.id === unitId
            ? {
                ...unit,
                status: unitForm.status,
                size: unitForm.size.trim(),
                notes: unitForm.notes,
              }
            : unit
        )
      );

      setEditingUnitId(null);

      // REFRESH FROM BACKEND

      try {
        const response = await getItemUnits(item.id);

        setUnits(response.data || []);
        setUnitsLoaded(true);
      } catch (refreshError) {
        console.error(
          "Failed to refresh units",
          refreshError
        );
      }
    } catch (err) {
      console.error(
        "Failed to update unit status",
        err
      );

      const message = err.response?.data?.error;

      setError(
        typeof message === "string"
          ? message
          : "Failed to update unit status."
      );
    } finally {
      setSaving(false);
    }
  };

  // PRINT BARCODE

  const handlePrintBarcode = (unit) => {
    const printWindow = window.open(
      "",
      "_blank",
      "width=600,height=400"
    );

    if (!printWindow) {
      alert("Please allow pop-ups to print barcodes.");
      return;
    }

    const barcodeUrl =
      "https://bwipjs-api.metafloor.com/" +
      `?bcid=code128&text=${encodeURIComponent(
        unit.barcode || unit.unit_id
      )}` +
      "&scale=3&rotate=N&includetext";

    const escapeHtml = (value) =>
      String(value ?? "").replace(
        /[&<>"']/g,
        (character) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[character]
      );

    printWindow.document.write(`
      <html>
        <head>
          <title>
            Print Barcode - ${escapeHtml(unit.unit_id)}
          </title>

          <style>
            body {
              font-family: Arial, sans-serif;
              text-align: center;
              padding: 20px;
              margin: 0;
            }

            .sticker {
              border: 2px dashed #ccc;
              padding: 15px;
              display: inline-block;
              border-radius: 8px;
              margin-top: 20px;
              max-width: 300px;
            }

            h1 {
              font-size: 14px;
              margin: 0 0 5px 0;
              color: #333;
            }

            p {
              font-size: 10px;
              margin: 2px 0;
              color: #666;
              font-weight: bold;
            }

            img {
              margin-top: 10px;
              max-width: 100%;
            }

            @media print {
              body {
                padding: 0;
              }

              .sticker {
                border: none;
              }
            }
          </style>
        </head>

        <body>
          <div class="sticker">

            <h1>${escapeHtml(item.name)}</h1>

            <p>
              Size: ${escapeHtml(unit.size)}
              |
              Category: ${escapeHtml(item.category)}
            </p>

            <img
              src="${escapeHtml(barcodeUrl)}"
              alt="Barcode"
              onload="window.print(); window.close();"
              onerror="alert('Failed to load barcode');"
            />

          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-3 sm:p-4 md:p-6 backdrop-blur-sm overflow-hidden">

      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl border border-[#00000014] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in duration-200">

        {/* MODAL HEADER */}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#00000014] bg-gray-50/50 shrink-0">

          <div>
            <h2 className="font-bold text-lg sm:text-xl text-gray-800">
              {item.name}
            </h2>

            <p className="text-xs text-gray-400">
              Manage individual units and track performance
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-4 w-full sm:w-auto shrink-0">

            <button
              type="button"
              onClick={onEdit}
              disabled={saving}
              className="bg-pink-500 text-white px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 hover:bg-pink-600 transition-all cursor-pointer disabled:opacity-50"
            >
              <FiEdit size={14} />
              Edit Catalog
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              aria-label="Close inventory details"
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600 cursor-pointer disabled:opacity-50"
            >
              <FiX size={20} />
            </button>

          </div>

        </div>

        {/* MODAL CONTENT */}

        <div className="p-4 sm:p-6 space-y-6 sm:space-y-8 flex-1 overflow-y-auto custom-scrollbar">

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm"
            >
              <FiAlertTriangle
                size={16}
                className="shrink-0 mt-0.5"
              />

              <p className="flex-1">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="cursor-pointer"
              >
                <FiX size={16} />
              </button>
            </div>
          )}

          {/* PRODUCT INFORMATION */}

          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 md:gap-8 items-center sm:items-start">

            <div className="shrink-0">

              <ProtectedImage
                src={
                  item.image_url
                    ? getServerUrl(item.image_url)
                    : item.img
                }
                alt={item.name}
                className="w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 rounded-2xl object-cover shadow-sm border border-gray-100 mx-auto sm:mx-0"
              />

            </div>

            <div className="flex-1 space-y-3 sm:space-y-4 w-full">

              <div className="flex flex-wrap gap-2">

                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider">
                  {item.category}
                </span>

                <span className="bg-pink-50 text-pink-600 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider">
                  {item.code}
                </span>

              </div>

              <p className="text-gray-500 leading-relaxed text-xs sm:text-sm">
                {item.description ||
                  "No description added."}
              </p>

              {/* INVENTORY STATISTICS */}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">

                <div className="bg-green-50 p-2.5 sm:p-3 rounded-xl border border-green-100">

                  <p className="text-[10px] text-green-600 font-black uppercase mb-1">
                    Rental Price
                  </p>

                  <p className="text-base sm:text-lg font-black text-green-700 font-mono">
                    ₹{item.rental_price}
                  </p>

                </div>

                <div className="bg-blue-50 p-2.5 sm:p-3 rounded-xl border border-blue-100">

                  <p className="text-[10px] text-blue-600 font-black uppercase mb-1">
                    Total Pieces
                  </p>

                  <p className="text-base sm:text-lg font-black text-blue-700">
                    {totalStock}
                  </p>

                </div>

                <div className="bg-orange-50 p-2.5 sm:p-3 rounded-xl border border-orange-100">

                  <p className="text-[10px] text-orange-600 font-black uppercase mb-1">
                    Available Now
                  </p>

                  <p className="text-base sm:text-lg font-black text-orange-700">
                    {availableStock}
                  </p>

                </div>

                <div className="bg-purple-50 p-2.5 sm:p-3 rounded-xl border border-purple-100">

                  <p className="text-[10px] text-purple-600 font-black uppercase mb-1">
                    Times Rented
                  </p>

                  <p className="text-base sm:text-lg font-black text-purple-700">
                    {item.times_rented || 0}
                  </p>

                </div>

              </div>

              {/* RESTORATION PENDING ALERT */}

              {restorationPendingCount > 0 && (
                <div className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-amber-50 border border-amber-200">

                  <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">

                    <FiAlertTriangle size={18} />

                  </div>

                  <div>

                    <p className="text-sm font-bold text-amber-800">
                      {restorationPendingCount}{" "}
                      {restorationPendingCount === 1
                        ? "Unit Requires"
                        : "Units Require"}{" "}
                      Restoration
                    </p>

                    <p className="text-xs text-amber-700 mt-1">
                      These units are unavailable for new
                      rentals until restoration is completed.
                    </p>

                  </div>

                </div>
              )}

            </div>

          </div>

          {/* INVENTORY & RENTAL HISTORY */}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 pt-2 sm:pt-4">

            {/* PHYSICAL UNITS SECTION */}

            <div className="space-y-4 min-w-0">

              <div className="flex flex-wrap justify-between items-center gap-2 border-l-4 border-blue-500 pl-4 py-1">

                <h3 className="text-xs sm:text-sm font-black text-gray-800 uppercase tracking-widest">
                  Physical Units (Inventory)
                </h3>

                <span className="text-[9px] sm:text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold uppercase">
                  Tracking Individual IDs
                </span>

              </div>

              {unitsLoading ? (
                <div className="py-10">
                  <Loader />
                </div>
              ) : !unitsLoaded ? (
                <div className="py-8 text-center text-sm text-red-500">
                  Unable to load physical units.

                  <button
                    type="button"
                    onClick={loadData}
                    className="block mx-auto mt-3 text-pink-600 font-bold"
                  >
                    Retry
                  </button>
                </div>
              ) : units.length === 0 ? (
                <div className="py-10 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">

                  <p className="text-xs font-semibold text-gray-400">
                    No physical units found
                  </p>

                </div>
              ) : (
                <div className="space-y-3">

                  {units.map((u) => {
                    const isRestorationPending =
                      u.status === "restoration_pending";

                    const isEditing =
                      editingUnitId === u.id;

                    return (
                      <div
                        key={u.id}
                        className={`group rounded-xl p-3.5 sm:p-4 border transition-all ${
                          isRestorationPending
                            ? "bg-amber-50/40 border-amber-200"
                            : "bg-white border-gray-100 hover:border-blue-200 hover:shadow-sm"
                        }`}
                      >

                        <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-3">

                          <div className="flex items-start gap-3 min-w-0 flex-1 w-full">

                            {/* UNIT ICON */}

                            <div
                              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                isRestorationPending
                                  ? "bg-amber-100 text-amber-600"
                                  : "bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500"
                              }`}
                            >
                              {isRestorationPending ? (
                                <FiAlertTriangle size={16} />
                              ) : (
                                <span className="text-[10px] font-black uppercase tracking-tighter">
                                  ID
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">

                              {/* UNIT ID AND SIZE */}

                              <div className="flex items-center gap-2 flex-wrap">

                                <p className="text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-tight">
                                  {u.unit_id}
                                </p>

                                <span className="text-[10px] bg-pink-50 text-pink-600 px-1.5 py-0.5 rounded font-black uppercase">
                                  Size: {u.size}
                                </span>

                              </div>

                              {/* BARCODE */}

                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">

                                <p className="text-[10px] text-gray-500 font-mono break-all">

                                  <FiEdit className="inline mr-1" />

                                  Barcode:{" "}
                                  {u.barcode || u.unit_id}

                                </p>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePrintBarcode(u)
                                  }
                                  className="p-1 text-gray-400 hover:text-pink-500 hover:bg-pink-50 rounded transition-all cursor-pointer"
                                  title="Print Barcode Label"
                                >
                                  <FiPrinter size={12} />
                                </button>

                              </div>

                              {/* EDIT SIZE AND NOTES */}

                              {isEditing ? (
                                <div className="mt-3 space-y-2">

                                  <div className="flex flex-col gap-2">

                                    <input
                                      type="text"
                                      value={unitForm.size}
                                      disabled={saving}
                                      onChange={(e) =>
                                        setUnitForm({
                                          ...unitForm,
                                          size: e.target.value,
                                        })
                                      }
                                      placeholder="Size (M, XL...)"
                                      className="text-xs border border-blue-200 rounded-lg px-2 py-2 outline-none w-full focus:border-blue-500 transition-colors bg-white"
                                    />

                                    <textarea
                                      value={unitForm.notes}
                                      disabled={saving}
                                      onChange={(e) =>
                                        setUnitForm({
                                          ...unitForm,
                                          notes:
                                            e.target.value,
                                        })
                                      }
                                      placeholder="Add condition notes..."
                                      rows={2}
                                      className="text-xs border border-blue-200 rounded-lg px-2 py-2 outline-none w-full focus:border-blue-500 transition-colors bg-white resize-none"
                                    />

                                  </div>

                                </div>
                              ) : (
                                <p className="text-[10px] text-gray-400 font-medium italic mt-1">
                                  {u.notes ||
                                    "No specific condition notes"}
                                </p>
                              )}

                              {/* RESTORATION WARNING */}

                              {isRestorationPending && (
                                <div className="mt-2 flex items-start gap-1.5 text-[10px] font-bold text-amber-700">

                                  <FiAlertTriangle
                                    size={12}
                                    className="shrink-0 mt-0.5"
                                  />

                                  <span>
                                    Restore original size
                                    before renting again.
                                  </span>

                                </div>
                              )}

                            </div>

                          </div>

                          {/* UNIT STATUS AND ACTIONS */}

                          <div className="flex items-center gap-2 self-end sm:self-start shrink-0 max-w-full">

                            {isEditing ? (
                              <div className="flex flex-col gap-2">

                                <select
                                  value={unitForm.status}
                                  disabled={saving}
                                  onChange={(e) =>
                                    setUnitForm({
                                      ...unitForm,
                                      status: e.target.value,
                                    })
                                  }
                                  className="text-[11px] font-bold p-2 rounded-lg border border-blue-200 outline-none bg-white max-w-[155px]"
                                >

                                  {Object.entries(
                                    statusLabels
                                  ).map(([value, label]) => (
                                    <option
                                      key={value}
                                      value={value}
                                    >
                                      {label}
                                    </option>
                                  ))}

                                </select>

                                <div className="flex items-center justify-end gap-2">

                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() =>
                                      handleUpdateUnit(u.id)
                                    }
                                    title="Save unit"
                                    className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg cursor-pointer disabled:opacity-50"
                                  >

                                    {saving ? (
                                      <span className="text-[10px]">
                                        Saving...
                                      </span>
                                    ) : (
                                      <FiCheck size={14} />
                                    )}

                                  </button>

                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={
                                      handleCancelEdit
                                    }
                                    title="Cancel editing"
                                    className="p-2 bg-gray-200 hover:bg-gray-300 text-gray-600 rounded-lg cursor-pointer disabled:opacity-50"
                                  >
                                    <FiX size={14} />
                                  </button>

                                </div>

                              </div>
                            ) : (
                              <>

                                <span
                                  className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wide border text-center ${
                                    statusStyles[u.status] ||
                                    "bg-gray-100 text-gray-500 border-gray-200"
                                  }`}
                                >
                                  {statusLabels[u.status] ||
                                    u.status}
                                </span>

                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() =>
                                    handleEditUnit(u)
                                  }
                                  className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all cursor-pointer disabled:opacity-50"
                                  title="Configure Unit"
                                >
                                  <FiSettings size={14} />
                                </button>

                              </>
                            )}

                          </div>

                        </div>

                        {/* QUICK RESTORATION COMPLETION */}

                        {isRestorationPending &&
                          !isEditing && (
                            <div className="mt-3 pt-3 border-t border-amber-200 flex justify-end">

                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => {
                                  setError("");
                                  setEditingUnitId(u.id);

                                  setUnitForm({
                                    status: "available",
                                    size: u.size || "",
                                    notes: u.notes || "",
                                  });
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[10px] sm:text-xs font-bold hover:bg-emerald-100 transition-all cursor-pointer disabled:opacity-50"
                              >

                                <FiCheck size={13} />

                                Mark Restoration Completed

                              </button>

                            </div>
                          )}

                      </div>
                    );
                  })}

                </div>
              )}

            </div>

            {/* RENTAL HISTORY SECTION */}

            <div className="space-y-4 min-w-0">

              <div className="flex justify-between items-center gap-2 border-l-4 border-pink-500 pl-4 py-1">

                <h3 className="text-xs sm:text-sm font-black text-gray-800 uppercase tracking-widest">
                  Recent Bookings
                </h3>

                <span className="text-[9px] sm:text-[10px] bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full font-bold uppercase">
                  Performance
                </span>

              </div>

              {loading ? (
                <div className="py-10">
                  <Loader />
                </div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">

                  <p className="text-[11px] text-gray-400 font-bold uppercase">
                    No bookings recorded yet
                  </p>

                </div>
              ) : (
                <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl overflow-hidden">

                  {history.map((h) => {
                    const isCancelled =
                      String(h.status || "")
                        .toUpperCase() === "CANCELLED";

                    const historyStatus = isCancelled
                      ? "Cancelled"
                      : h.is_returned
                        ? "Returned"
                        : h.status
                          ? h.status.replaceAll("_", " ")
                          : "Active";

                    return (
                      <div
                        key={h.order_id}
                        className="p-3.5 sm:p-4 hover:bg-gray-50 transition-colors"
                      >

                        <div className="flex justify-between items-center gap-2 mb-2">

                          <div>

                            <p className="text-xs sm:text-sm font-black text-gray-800 uppercase">
                              {h.customer_name}
                            </p>

                            <p className="text-[10px] text-gray-400 font-medium">
                              {h.phone}
                            </p>

                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                              isCancelled
                                ? "bg-red-100 text-red-600"
                                : h.is_returned
                                  ? "bg-gray-100 text-gray-500"
                                  : "bg-green-100 text-green-600"
                            }`}
                          >
                            {historyStatus}
                          </span>

                        </div>

                        <div className="flex justify-between items-center gap-2 flex-wrap">

                          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-gray-500">

                            <span className="font-bold">
                              {h.rental_date}
                            </span>

                            <span className="text-gray-300 font-black">
                              →
                            </span>

                            <span className="font-bold">
                              {h.return_date}
                            </span>

                          </div>

                          <p className="text-xs font-black text-gray-800">
                            ₹{h.rental_amount}
                          </p>

                        </div>

                      </div>
                    );
                  })}

                </div>
              )}

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}