
import React, { useState, useEffect } from "react";

import AccessoriesTable from "../components/accessories/AccessoriesTable";
import SalesHistoryTable from "../components/accessories/SalesHistoryTable";
import AddEditAccessoryModal from "../components/accessories/AddEditAccessoryModal";
import SellAccessoryModal from "../components/accessories/SellAccessoryModal";

import RecordPaymentModal from "../components/billing/RecordPaymentModal";

import ConfirmModal from "../components/common/ConfirmModal";
import Toast from "../components/common/Toast";

import {
  FiShoppingBag,
  FiTrendingUp,
} from "react-icons/fi";

import {
  getAccessories,
  createAccessory,
  updateAccessory,
  deleteAccessory,
  getAccessorySales,
  recordAccessorySale,
  updateAccessorySale,
  deleteAccessorySale,
} from "../api/accessoriesApi";

export default function Accessories() {

  const [activeTab, setActiveTab] =
    useState("products");

  const [accessories, setAccessories] =
    useState([]);

  const [sales, setSales] = useState([]);

  const [loading, setLoading] = useState(true);

  const [toast, setToast] = useState(null);

  // MODAL STATES

  const [isProductModalOpen, setIsProductModalOpen] =
    useState(false);

  const [isSellModalOpen, setIsSellModalOpen] =
    useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] =
    useState(false);

  const [isDeleteSaleModalOpen, setIsDeleteSaleModalOpen] =
    useState(false);

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [selectedSale, setSelectedSale] =
    useState(null);

  // ACCESSORY PAYMENT

  const [paymentSale, setPaymentSale] =
    useState(null);

  // FETCH DATA

  const fetchData = async () => {

    setLoading(true);

    try {

      const [accRes, salesRes] =
        await Promise.all([
          getAccessories(),
          getAccessorySales(),
        ]);

      setAccessories(accRes.data || []);

      setSales(salesRes.data || []);

    } catch (error) {

      console.error(
        "Failed to fetch accessories data:",
        error
      );

      setToast({
        message: "Failed to load data",
        type: "error",
      });

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // FINANCIAL TOTALS

  const totalSalesValue = sales.reduce(
    (sum, sale) =>
      sum + Number(sale.total_price || 0),
    0
  );

  const totalCollected = sales.reduce(
    (sum, sale) =>
      sum + Number(sale.paid_amount || 0),
    0
  );

  const totalOutstanding = sales.reduce(
    (sum, sale) =>
      sum + Math.max(0, Number(sale.due_amount || 0)),
    0
  );

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // PRODUCT HANDLERS

  const handleAddProduct = () => {

    setSelectedProduct(null);

    setIsProductModalOpen(true);

  };

  const handleEditProduct = (product) => {

    setSelectedProduct(product);

    setIsProductModalOpen(true);

  };

  const handleDeleteClick = (product) => {

    setSelectedProduct(product);

    setIsDeleteModalOpen(true);

  };

  const handleSaveProduct = async (formData) => {

    try {

      if (selectedProduct) {

        await updateAccessory(
          selectedProduct.id,
          formData
        );

        setToast({
          message: "Product updated successfully!",
          type: "success",
        });

      } else {

        await createAccessory(formData);

        setToast({
          message: "Product added to inventory!",
          type: "success",
        });

      }

      setIsProductModalOpen(false);

      fetchData();

    } catch (error) {

      setToast({
        message:
          error.response?.data?.error ||
          "Action failed",
        type: "error",
      });

      throw error;

    }

  };

  const confirmDelete = async () => {

    try {

      await deleteAccessory(
        selectedProduct.id
      );

      setIsDeleteModalOpen(false);

      setToast({
        message: "Product removed from inventory",
        type: "success",
      });

      fetchData();

    } catch (error) {

      setToast({
        message:
          error.response?.data?.error ||
          "Failed to delete product",
        type: "error",
      });

    }

  };

  // SALE HANDLERS

  const handleSellProduct = (product) => {

    setSelectedProduct(product);

    setSelectedSale(null);

    setIsSellModalOpen(true);

  };

  const handleEditSale = (sale) => {

    let product = accessories.find(
      (a) => a.id === sale.accessory_id
    );

    if (!product) {

      product = {
        id: sale.accessory_id,
        name: sale.accessory_name,
        price:
          sale.total_price /
          (sale.quantity || 1),
        stock: 0,
      };

    }

    setSelectedProduct(product);

    setSelectedSale(sale);

    setIsSellModalOpen(true);

  };

  const handleDeleteSaleClick = (sale) => {

    setSelectedSale(sale);

    setIsDeleteSaleModalOpen(true);

  };

  const handleCompleteSale = async (saleData) => {

    if (!saleData) {

      fetchData();

      return;

    }

    try {

      let res;

      if (selectedSale) {

        res = await updateAccessorySale(
          selectedSale.id,
          saleData
        );

        setToast({
          message: "Sale updated successfully!",
          type: "success",
        });

      } else {

        res = await recordAccessorySale({
          accessory_id: selectedProduct?.id,
          ...saleData,
        });

        setToast({
          message: "Sale recorded successfully!",
          type: "success",
        });

      }

      fetchData();

      return res;

    } catch (error) {

      setToast({
        message:
          error.response?.data?.error ||
          "Sale failed",
        type: "error",
      });

      throw error;

    }

  };

  const confirmDeleteSale = async () => {

    try {

      await deleteAccessorySale(
        selectedSale.id
      );

      setIsDeleteSaleModalOpen(false);

      setToast({
        message: "Sale record deleted and stock restored",
        type: "success",
      });

      fetchData();

    } catch (error) {

      setToast({
        message:
          error.response?.data?.error ||
          "Failed to delete sale record",
        type: "error",
      });

    }

  };

  // RECORD BALANCE PAYMENT

  const handleRecordPayment = (sale) => {

    if (Number(sale.due_amount) <= 0) {

      setToast({
        message: "This sale is already fully paid.",
        type: "error",
      });

      return;

    }

    setPaymentSale(sale);

  };

  const handlePaymentSaved = () => {

    setPaymentSale(null);

    setToast({
      message: "Payment recorded successfully!",
      type: "success",
    });

    fetchData();

  };

  return (

    <div className="space-y-4 sm:space-y-6 pt-2 sm:pt-4">

      {/* HEADER & STATS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

        {/* ACCESSORIES STUDIO */}

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 flex items-center gap-3 sm:gap-4 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">

          <div className="p-3 sm:p-4 bg-pink-50 rounded-xl text-pink-500 group-hover:scale-110 transition-transform shrink-0">

            <FiShoppingBag size={24} />

          </div>

          <div className="min-w-0">

            <h1 className="text-base sm:text-lg font-semibold text-gray-800 tracking-tight">

              Accessories Studio

            </h1>

            <p className="text-[10px] sm:text-xs text-gray-400 font-bold uppercase tracking-widest">

              Manage retail inventory

            </p>

          </div>

        </div>

        {/* TOTAL SALES VALUE */}

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 flex items-center gap-3 sm:gap-4 shadow-sm hover:shadow-md transition-all group">

          <div className="p-3 sm:p-4 bg-blue-50 rounded-xl text-blue-500 shrink-0">

            <FiTrendingUp size={24} />

          </div>

          <div className="min-w-0">

            <h1 className="text-lg sm:text-xl font-semibold text-gray-800 tracking-tight">

              ₹{formatMoney(totalSalesValue)}

            </h1>

            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-blue-600">

              Total Sales Value

            </p>

          </div>

        </div>

        {/* TOTAL COLLECTED */}

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 flex items-center gap-3 sm:gap-4 shadow-sm hover:shadow-md transition-all group">

          <div className="p-3 sm:p-4 bg-green-50 rounded-xl text-green-500 shrink-0">

            <FiTrendingUp size={24} />

          </div>

          <div className="min-w-0">

            <h1 className="text-lg sm:text-xl font-semibold text-green-600 tracking-tight">

              ₹{formatMoney(totalCollected)}

            </h1>

            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-green-600">

              Total Collected

            </p>

          </div>

        </div>

        {/* OUTSTANDING BALANCE */}

        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-gray-100 flex items-center gap-3 sm:gap-4 shadow-sm hover:shadow-md transition-all group">

          <div className="p-3 sm:p-4 bg-red-50 rounded-xl text-red-500 shrink-0">

            <FiShoppingBag size={24} />

          </div>

          <div className="min-w-0">

            <h1 className="text-lg sm:text-xl font-semibold text-red-500 tracking-tight">

              ₹{formatMoney(totalOutstanding)}

            </h1>

            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-red-500">

              Outstanding Balance

            </p>

          </div>

        </div>

      </div>

      {/* TABS */}

      <div className="flex gap-2 sm:gap-4 border-b border-gray-100 px-1 sm:px-2 overflow-x-auto no-scrollbar whitespace-nowrap">

        <button
          onClick={() => setActiveTab("products")}
          className={`pb-3 px-4 sm:px-6 text-sm font-medium cursor-pointer transition-all relative shrink-0 ${
            activeTab === "products"
              ? "text-pink-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >

          Product List

          {activeTab === "products" && (

            <div className="absolute bottom-0 left-0 right-0 h-1 bg-pink-500 rounded-t-full shadow-lg shadow-pink-200" />

          )}

        </button>

        <button
          onClick={() => setActiveTab("sales")}
          className={`pb-3 px-4 sm:px-6 text-sm font-medium cursor-pointer transition-all relative shrink-0 ${
            activeTab === "sales"
              ? "text-pink-600"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >

          Sales History

          {activeTab === "sales" && (

            <div className="absolute bottom-0 left-0 right-0 h-1 bg-pink-500 rounded-t-full shadow-lg shadow-pink-200" />

          )}

        </button>

      </div>

      {/* TABLE CONTENT */}

      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">

        {activeTab === "products" ? (

          <AccessoriesTable
            accessories={accessories}
            loading={loading}
            onAddClick={handleAddProduct}
            onEditClick={handleEditProduct}
            onSellClick={handleSellProduct}
            onDeleteClick={handleDeleteClick}
          />

        ) : (

          <SalesHistoryTable
            sales={sales}
            loading={loading}
            onEditSale={handleEditSale}
            onDeleteSale={handleDeleteSaleClick}
            onRecordPayment={handleRecordPayment}
          />

        )}

      </div>

      {/* PRODUCT MODAL */}

      {isProductModalOpen && (

        <AddEditAccessoryModal
          onClose={() =>
            setIsProductModalOpen(false)
          }
          onSave={handleSaveProduct}
          accessory={selectedProduct}
        />

      )}

      {/* SALE MODAL */}

      {isSellModalOpen && (

        <SellAccessoryModal
          onClose={() =>
            setIsSellModalOpen(false)
          }
          onSave={handleCompleteSale}
          accessory={selectedProduct}
          sale={selectedSale}
        />

      )}

      {/* DELETE PRODUCT MODAL */}

      {isDeleteModalOpen && (

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() =>
            setIsDeleteModalOpen(false)
          }
          onConfirm={confirmDelete}
          title="Remove Product?"
          message={`Are you sure you want to remove "${selectedProduct?.name}" from your inventory? This action cannot be undone.`}
        />

      )}

      {/* DELETE SALE MODAL */}

      {isDeleteSaleModalOpen && (

        <ConfirmModal
          isOpen={isDeleteSaleModalOpen}
          onClose={() =>
            setIsDeleteSaleModalOpen(false)
          }
          onConfirm={confirmDeleteSale}
          title="Delete Sale Record?"
          message={`Are you sure you want to delete this sale record for "${selectedSale?.customer_name}"? If deletion is allowed, the stock for "${selectedSale?.accessory_name}" will be restored automatically.`}
        />

      )}

      {/* RECORD PAYMENT MODAL */}

      {paymentSale && (

        <RecordPaymentModal
          key={paymentSale.id}
          module="SALE"
          moduleId={paymentSale.id}
          dueAmount={Number(paymentSale.due_amount)}
          onClose={() => setPaymentSale(null)}
          onSave={handlePaymentSaved}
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
