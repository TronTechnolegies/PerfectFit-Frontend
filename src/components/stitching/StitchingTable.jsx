import { useState, useRef } from "react";

import {
  updateStitchingStatus,
  deleteStitchingOrder,
  getStitchingOrder,
} from "../../api/stitchingApi";

import {
  FiRefreshCw,
  FiTrash2,
  FiCheckCircle,
  FiScissors,
  FiTruck,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import NewStitchingOrderModal from "./NewStitchingOrderModal";
import ViewStitchingOrderModal from "./ViewStitchingOrderModal";
import ConfirmModal from "../common/ConfirmModal";

export default function StitchingTable({
  orders,
  loading,
  onRefresh,
  setToast,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] =
    useState(false);

  const [selectedOrderId, setSelectedOrderId] =
    useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  // VIEWING STATE

  const [viewingOrder, setViewingOrder] = useState(null);

  const [fetchingOrder, setFetchingOrder] =
    useState(false);

  // STATUS UPDATE STATE

  const [statusConfirmation, setStatusConfirmation] =
    useState(null);

  const [updatingStatus, setUpdatingStatus] =
    useState(false);

  const statusUpdateLock = useRef(false);

  // STATUS STYLES

  const statusStyle = {
    pending: "bg-pink-100 text-pink-600",
    in_progress: "bg-orange-100 text-orange-500",
    ready: "bg-green-100 text-green-600",
    delivered: "bg-gray-200 text-gray-600",
  };

  const statusLabel = {
    pending: "Pending",
    in_progress: "In Progress",
    ready: "Ready",
    delivered: "Delivered",
  };

  // VIEW ORDER DETAILS

  const handleRowClick = async (id) => {
    setFetchingOrder(true);

    try {
      const response = await getStitchingOrder(id);

      setViewingOrder(response.data);
    } catch (err) {
      setToast({
        message: "Failed to load order details",
        type: "error",
      });
    } finally {
      setFetchingOrder(false);
    }
  };

  // OPEN STATUS CONFIRMATION

  const handleStatusUpdate = (order, nextStatus) => {
    if (updatingStatus) return;

    setStatusConfirmation({
      id: order.id,
      customer: order.customer,
      currentStatus: order.status,
      nextStatus: nextStatus,
      dueAmount: Number(order.due_amount || 0),
    });
  };

  // CONFIRM STATUS UPDATE

  const handleStatusConfirm = async () => {
    if (!statusConfirmation || statusUpdateLock.current) {
      return;
    }

    statusUpdateLock.current = true;
    setUpdatingStatus(true);

    try {
      await updateStitchingStatus(
        statusConfirmation.id,
        statusConfirmation.nextStatus
      );

      setToast({
        message: `Order marked as ${
          statusLabel[statusConfirmation.nextStatus]
        }`,
        type: "success",
      });

      setStatusConfirmation(null);

      await onRefresh();
    } catch (err) {
      setToast({
        message:
          err.response?.data?.error ||
          "Failed to update order status",
        type: "error",
      });
    } finally {
      statusUpdateLock.current = false;
      setUpdatingStatus(false);
    }
  };

  // DELETE ORDER

  const handleDeleteClick = (id) => {
    setSelectedOrderId(id);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedOrderId) return;

    try {
      await deleteStitchingOrder(selectedOrderId);

      setToast({
        message: "Stitching order deleted successfully",
        type: "success",
      });

      await onRefresh();
    } catch (err) {
      setToast({
        message:
          err.response?.data?.error ||
          "Failed to delete order",
        type: "error",
      });
    } finally {
      setShowDeleteConfirm(false);
      setSelectedOrderId(null);
    }
  };

  // SEARCH FILTER

  const normalizedSearch = searchTerm.toLowerCase();

  const filteredOrders = (orders || []).filter(
    (o) =>
      String(o.customer || "")
        .toLowerCase()
        .includes(normalizedSearch) ||
      String(o.outfit_type || "")
        .toLowerCase()
        .includes(normalizedSearch) ||
      String(o.phone || "")
        .toLowerCase()
        .includes(normalizedSearch) ||
      `#ORD-${String(o.id).padStart(4, "0")}`
        .toLowerCase()
        .includes(normalizedSearch)
  );

  // PAGINATION

  const totalPages = Math.ceil(
    filteredOrders.length / itemsPerPage
  );

  const activePage = Math.min(
    currentPage,
    Math.max(1, totalPages)
  );

  const indexOfLastItem = activePage * itemsPerPage;

  const indexOfFirstItem =
    indexOfLastItem - itemsPerPage;

  const currentItems = filteredOrders.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="bg-white rounded-xl border border-[#00000014] overflow-hidden">

      {/* TOP SECTION */}

      <div className="flex flex-col sm:flex-row justify-between gap-3 p-3.5 sm:p-4 border-b border-[#00000014]">

        {/* SEARCH */}

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:max-w-md">

          <div className="relative w-full">

            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              placeholder="Search orders, customers, items..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-[#00000014] pl-10 pr-4 py-2 rounded-lg w-full outline-none text-sm focus:border-pink-300 transition-all"
            />

          </div>

          <button
            onClick={onRefresh}
            disabled={loading || updatingStatus}
            className="p-2 hover:bg-gray-100 rounded-lg transition shrink-0 cursor-pointer disabled:opacity-50"
            title="Refresh"
            aria-label="Refresh orders"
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

        {/* NEW ORDER */}

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto bg-pink-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-pink-600 transition shadow-lg shadow-pink-100 active:scale-95 shrink-0 flex items-center justify-center cursor-pointer"
        >
          + New Order
        </button>

      </div>

      {/* TABLE */}

      <div className="overflow-x-auto min-w-0">

        <table className="w-full text-sm min-w-[850px]">

          <thead className="text-gray-400 bg-gray-50/50 border-b border-[#00000014]">

            <tr>
              {[
                "ORDER ID",
                "CUSTOMER",
                "TYPE",
                "GARMENT DETAILS",
                "STATUS",
                "DUE DATE",
                "ACTION",
              ].map((heading) => (
                <th
                  key={heading}
                  className={`p-4 font-bold text-[10px] uppercase tracking-wider ${
                    heading === "ACTION"
                      ? "text-center"
                      : "text-left"
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>

          </thead>

          <tbody className="divide-y divide-[#00000008]">

            {loading && (!orders || orders.length === 0) ? (

              <tr>
                <td
                  colSpan="7"
                  className="p-10 text-center text-gray-400"
                >
                  <div className="flex flex-col items-center gap-2">
                    <FiRefreshCw className="animate-spin text-pink-500 text-xl" />
                    Loading orders...
                  </div>
                </td>
              </tr>

            ) : currentItems.length === 0 ? (

              <tr>
                <td
                  colSpan="7"
                  className="p-10 text-center text-gray-400 italic"
                >
                  No stitching orders found
                </td>
              </tr>

            ) : (

              currentItems.map((o) => (

                <tr
                  key={o.id}
                  onClick={() => handleRowClick(o.id)}
                  className="hover:bg-gray-50/80 transition cursor-pointer group"
                >

                  {/* ORDER ID */}

                  <td className="p-6 font-mono text-[10px] text-gray-400 group-hover:text-pink-500 font-bold transition-colors uppercase">
                    #ORD-{String(o.id).padStart(4, "0")}
                  </td>

                  {/* CUSTOMER */}

                  <td className="p-4">

                    <p className="font-bold text-gray-800">
                      {o.customer}
                    </p>

                    <p className="text-[10px] text-gray-400 font-medium">
                      {o.phone}
                    </p>

                  </td>

                  {/* ORDER TYPE */}

                  <td className="p-4">

                    <span className="bg-gray-100 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider text-gray-500">
                      Custom
                    </span>

                  </td>

                  {/* GARMENT DETAILS */}

                  <td className="p-4">

                    <p className="text-gray-700 font-medium">
                      {o.outfit_type}
                    </p>

                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                      {o.material_name ||
                        o.material ||
                        "Own Material"}
                    </p>

                  </td>

                  {/* STATUS */}

                  <td className="p-4">

                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${
                        statusStyle[o.status] ||
                        "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {statusLabel[o.status] || o.status}
                    </span>

                  </td>

                  {/* DELIVERY DATE */}

                  <td className="p-4 text-xs font-bold text-gray-600 whitespace-nowrap">

                    {o.delivery_date
                      ? new Date(
                          `${o.delivery_date}T00:00:00`
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })
                      : "-"}

                  </td>

                  {/* ACTION BUTTONS */}

                  <td
                    className="p-4"
                    onClick={(e) => e.stopPropagation()}
                  >

                    <div className="flex items-center justify-center gap-2">

                      {/* START STITCHING */}

                      {o.status === "pending" && (

                        <button
                          disabled={updatingStatus || loading}
                          onClick={() =>
                            handleStatusUpdate(
                              o,
                              "in_progress"
                            )
                          }
                          className="flex items-center gap-1.5 px-3 py-2 bg-orange-50 text-orange-600 rounded-lg text-xs font-semibold hover:bg-orange-100 transition whitespace-nowrap cursor-pointer disabled:opacity-50"
                          title="Start Stitching"
                        >
                          <FiScissors size={14} />
                          Start
                        </button>

                      )}

                      {/* MARK READY */}

                      {o.status === "in_progress" && (

                        <button
                          disabled={updatingStatus || loading}
                          onClick={() =>
                            handleStatusUpdate(o, "ready")
                          }
                          className="flex items-center gap-1.5 px-3 py-2 bg-green-50 text-green-600 rounded-lg text-xs font-semibold hover:bg-green-100 transition whitespace-nowrap cursor-pointer disabled:opacity-50"
                          title="Mark as Ready"
                        >
                          <FiCheckCircle size={14} />
                          Mark Ready
                        </button>

                      )}

                      {/* DELIVER ORDER */}

                      {o.status === "ready" && (

                        <button
                          disabled={updatingStatus || loading}
                          onClick={() =>
                            handleStatusUpdate(
                              o,
                              "delivered"
                            )
                          }
                          className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition whitespace-nowrap cursor-pointer disabled:opacity-50"
                          title="Mark as Delivered"
                        >
                          <FiTruck size={14} />
                          Deliver
                        </button>

                      )}

                      {/* COMPLETED */}

                      {o.status === "delivered" && (

                        <span className="flex items-center gap-1.5 text-green-600 text-xs font-semibold whitespace-nowrap">
                          <FiCheckCircle size={14} />
                          Completed
                        </span>

                      )}

                      {/* DELETE */}

                      <button
                        disabled={updatingStatus}
                        onClick={() =>
                          handleDeleteClick(o.id)
                        }
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                        title="Delete Order"
                        aria-label="Delete Order"
                      >
                        <FiTrash2 size={16} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {/* PAGINATION */}

      {filteredOrders.length > 0 && (

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 p-3.5 sm:p-4 border-t border-[#00000014] bg-gray-50/30">

          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center sm:text-left">

            {`Showing ${
              indexOfFirstItem + 1
            } to ${Math.min(
              indexOfLastItem,
              filteredOrders.length
            )} of ${filteredOrders.length} orders`}

          </p>

          <div className="flex items-center flex-wrap justify-center gap-1">

            <button
              disabled={activePage === 1}
              onClick={() => paginate(activePage - 1)}
              className="p-1.5 sm:p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Previous Page"
            >
              <FiChevronLeft size={16} />
            </button>

            {[...Array(totalPages)].map((_, i) => (

              <button
                key={i + 1}
                onClick={() => paginate(i + 1)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activePage === i + 1
                    ? "bg-pink-500 text-white shadow-md shadow-pink-100"
                    : "text-gray-400 hover:bg-white border border-transparent hover:border-gray-200"
                }`}
              >
                {i + 1}
              </button>

            ))}

            <button
              disabled={
                activePage === totalPages ||
                totalPages === 0
              }
              onClick={() => paginate(activePage + 1)}
              className="p-1.5 sm:p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Next Page"
            >
              <FiChevronRight size={16} />
            </button>

          </div>

        </div>

      )}

      {/* NEW ORDER MODAL */}

      {isModalOpen && (

        <NewStitchingOrderModal
          onClose={() => setIsModalOpen(false)}
          onSave={onRefresh}
        />

      )}

      {/* DELETE CONFIRMATION MODAL */}

      {showDeleteConfirm && (

        <ConfirmModal
          title="Delete Order"
          message="Are you sure you want to delete this stitching order? This action cannot be undone."
          onConfirm={handleDeleteConfirm}
          onCancel={() => {
            setShowDeleteConfirm(false);
            setSelectedOrderId(null);
          }}
        />

      )}

      {/* STATUS CONFIRMATION MODAL */}

      {statusConfirmation && (

        <ConfirmModal
          title="Update Order Status"
          message={
            `Order: #ORD-${String(
              statusConfirmation.id
            ).padStart(4, "0")}\n` +

            `Customer: ${statusConfirmation.customer}\n\n` +

            `${
              statusLabel[
                statusConfirmation.currentStatus
              ]
            } → ${
              statusLabel[
                statusConfirmation.nextStatus
              ]
            }\n\n` +

            (
              statusConfirmation.nextStatus ===
                "delivered" &&
              statusConfirmation.dueAmount > 0

                ? `Warning: ₹${statusConfirmation.dueAmount.toLocaleString(
                    "en-IN"
                  )} payment is still pending.\n\n`

                : ""
            ) +

            "Are you sure you want to update this order?"
          }
          confirmText="Confirm Update"
          variant="primary"
          loading={updatingStatus}
          onConfirm={handleStatusConfirm}
          onCancel={() => {
            if (!updatingStatus) {
              setStatusConfirmation(null);
            }
          }}
        />

      )}

      {/* VIEW ORDER DETAILS MODAL */}

      {viewingOrder && (

        <ViewStitchingOrderModal
          order={viewingOrder}
          onClose={() => setViewingOrder(null)}
          onRefresh={onRefresh}
        />

      )}

      {/* LOADING OVERLAY */}

      {fetchingOrder && (

        <div className="fixed inset-0 bg-white/20 backdrop-blur-[1px] flex justify-center items-center z-[60]">

          <FiRefreshCw className="animate-spin text-pink-500 text-2xl" />

        </div>

      )}

    </div>
  );
}