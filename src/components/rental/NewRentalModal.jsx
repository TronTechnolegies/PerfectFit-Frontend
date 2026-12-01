import React, { useEffect, useState } from "react";

import {
  FiX,
  FiCheckCircle,
  FiDownload,
} from "react-icons/fi";

import InvoiceModal from "../common/InvoiceModal";

import { getInventoryItems } from "../../api/inventoryApi";

import {
  createRental,
  getItemUnits,
  getUnitByBarcode,
} from "../../api/rentalApi";

import CouponSelector, {
  useOrderCoupon,
} from "../common/CouponSelector";


const emptyForm = {
  name: "",
  phone: "",
  email: "",
  item_id: "",
  unit_id: "",
  rental_date: "",
  return_date: "",
  rental_amount: "",
  security_deposit: 0,
};

const emptyPayment = {
  amount: "",
  method: "CASH",
  reference: "",
};

const emptyAlteration = {
  alteration_area: "",
  expected_completion_date: "",
  notes: "",
  restore_after_return: false,
};

const inputClass =
  "w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm disabled:bg-gray-100";

const labelClass =
  "block text-xs font-medium text-gray-500 mb-1";

const sectionClass =
  "pt-4 border-t border-gray-100";

const headingClass =
  "text-xs font-bold text-pink-500 uppercase tracking-widest mb-4";


export default function NewRentalModal({
  onClose,
  onSave,
}) {

  const [form, setForm] = useState(() => ({
    ...emptyForm,
    rental_date: new Date()
      .toISOString()
      .split("T")[0],
  }));

  const [cart, setCart] = useState([]);

  const [payments, setPayments] = useState([
    { ...emptyPayment },
  ]);

  const [items, setItems] = useState([]);

  const [availableUnits, setAvailableUnits] =
    useState([]);

  const [saving, setSaving] = useState(false);

  const [loadingUnits, setLoadingUnits] =
    useState(false);

  const [availabilityError, setAvailabilityError] =
    useState("");

  const [barcodeInput, setBarcodeInput] =
    useState("");

  const [scanning, setScanning] = useState(false);

  const [successData, setSuccessData] =
    useState(null);

  const [showInvoice, setShowInvoice] =
    useState(false);


  // DATE VALIDATION

  const validDates = Boolean(
    form.rental_date &&
    form.return_date &&
    form.return_date >= form.rental_date
  );


  // LOAD INVENTORY

  useEffect(() => {

    let active = true;

    const loadItems = async () => {
      try {

        const response = await getInventoryItems();

        if (active) {
          setItems(response.data);
        }

      } catch (error) {

        console.error(
          "Failed to load inventory",
          error
        );

      }
    };

    loadItems();

    return () => {
      active = false;
    };

  }, []);


  // LOAD DATE-BASED AVAILABLE UNITS

  useEffect(() => {

    let active = true;

    setAvailableUnits([]);
    setAvailabilityError("");

    if (!form.item_id || !validDates) {

      setLoadingUnits(false);

      return;
    }

    const loadUnits = async () => {

      setLoadingUnits(true);

      try {

        const response = await getItemUnits(
          form.item_id,
          {
            rental_date: form.rental_date,
            return_date: form.return_date,
          }
        );

        if (active) {
          setAvailableUnits(response.data);
        }

      } catch (error) {

        if (active) {

          setAvailableUnits([]);

          setAvailabilityError(
            error.response?.data?.error ||
            "Unable to check availability."
          );
        }

      } finally {

        if (active) {
          setLoadingUnits(false);
        }

      }
    };

    loadUnits();

    return () => {
      active = false;
    };

  }, [
    form.item_id,
    form.rental_date,
    form.return_date,
    validDates,
  ]);


  // FORM INPUT CHANGES

  const handleChange = (e) => {

    const { name, value } = e.target;

    const dateFields = [
      "rental_date",
      "return_date",
    ];

    if (
      dateFields.includes(name) &&
      cart.length > 0
    ) {
      return;
    }

    const resetUnit = [
      "item_id",
      "rental_date",
      "return_date",
    ].includes(name);

    if (resetUnit) {

      setAvailableUnits([]);

      setAvailabilityError("");
    }

    setForm((prev) => ({
      ...prev,

      [name]: value,

      ...(resetUnit
        ? { unit_id: "" }
        : {}),
    }));
  };


  // ADD SELECTED UNIT TO BOOKING

  const addUnitToCart = (product, unit) => {

    if (!product || !unit) {

      alert("Please select a valid item and unit.");

      return false;
    }

    if (
      cart.some(
        (item) => item.unit.id === unit.id
      )
    ) {

      alert("This unit is already added.");

      return false;
    }

    setCart((prev) => [
      ...prev,
      {
        product,
        unit,
      },
    ]);

    setForm((prev) => ({
      ...prev,

      rental_amount:
        Number(prev.rental_amount || 0) +
        Number(product.rental_price || 0),

      item_id: "",
      unit_id: "",
    }));

    setAvailableUnits([]);

    return true;
  };


  const handleAddItem = () => {

    if (!validDates) {

      alert("Please select valid rental dates.");

      return;
    }

    if (
      !form.item_id ||
      !form.unit_id ||
      loadingUnits ||
      scanning ||
      saving
    ) {

      alert("Please select an available item and unit.");

      return;
    }

    const product = items.find(
      (item) =>
        item.id === Number(form.item_id)
    );

    const unit = availableUnits.find(
      (item) =>
        item.id === Number(form.unit_id)
    );

    addUnitToCart(product, unit);
  };


  // BARCODE SCANNING

  const handleBarcodeScan = async () => {

    if (
      !barcodeInput.trim() ||
      scanning ||
      saving
    ) {
      return;
    }

    if (!validDates) {

      alert(
        "Please select valid rental dates first."
      );

      return;
    }

    setScanning(true);

    try {

      const response = await getUnitByBarcode(
        barcodeInput.trim()
      );

      const data = response.data;

      const availability = await getItemUnits(
        data.product.id,
        {
          rental_date: form.rental_date,
          return_date: form.return_date,
        }
      );

      const availableUnit =
        availability.data.find(
          (unit) => unit.id === data.unit.id
        );

      if (!availableUnit) {

        alert(
          "This unit is unavailable for the selected dates."
        );

        return;
      }

      const added = addUnitToCart(
        data.product,
        availableUnit
      );

      if (added) {
        setBarcodeInput("");
      }

    } catch (error) {

      alert(
        error.response?.data?.error ||
        "Barcode not found or availability check failed."
      );

    } finally {

      setScanning(false);

    }
  };


  // REMOVE ITEM

  const removeItem = (index) => {

    const selected = cart[index];

    if (!selected) return;

    setCart((prev) =>
      prev.filter((_, i) => i !== index)
    );

    setForm((prev) => ({
      ...prev,

      rental_amount: Math.max(
        0,
        Number(prev.rental_amount || 0) -
        Number(selected.product.rental_price || 0)
      ),
    }));
  };


  // ALTERATION FUNCTIONS

  const addAlteration = (index) => {

    setCart((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              alteration: {
                ...emptyAlteration,
              },
            }
          : item
      )
    );
  };


  const updateAlteration = (
    index,
    field,
    value
  ) => {

    setCart((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              alteration: {
                ...item.alteration,
                [field]: value,
              },
            }
          : item
      )
    );
  };


  const removeAlteration = (index) => {

    setCart((prev) =>
      prev.map((item, i) => {

        if (i !== index) return item;

        const {
          alteration,
          ...remaining
        } = item;

        return remaining;
      })
    );
  };


  // COUPON

  const coupon = useOrderCoupon(
    form.rental_amount
  );

  const {
    couponData,
    couponBlocking,
  } = coupon;


  // PAYMENT CALCULATIONS

  const subtotal = Number(
    form.rental_amount || 0
  );

  const discount = Number(
    couponData?.discount_amount || 0
  );

  const totalPayable = Math.max(
    0,
    subtotal - discount
  );

  const totalPaid = payments.reduce(
    (sum, payment) =>
      sum + Number(payment.amount || 0),
    0
  );

  const balanceDue =
    Math.round(
      (totalPayable - totalPaid) * 100
    ) / 100;

  const securityDeposit = Number(
    form.security_deposit || 0
  );

  const upfrontAmount =
    totalPaid + securityDeposit;


  // PAYMENT INPUT FUNCTIONS

  const addPayment = () => {

    setPayments((prev) => [
      ...prev,
      { ...emptyPayment },
    ]);
  };


  const updatePayment = (
    index,
    field,
    value
  ) => {

    setPayments((prev) =>
      prev.map((payment, i) =>
        i === index
          ? {
              ...payment,
              [field]: value,
            }
          : payment
      )
    );
  };


  const removePayment = (index) => {

    setPayments((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };


  // CREATE RENTAL ORDER

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      saving ||
      scanning ||
      loadingUnits ||
      couponBlocking
    ) {
      return;
    }

    if (!validDates) {

      alert("Please select valid rental dates.");

      return;
    }

    if (cart.length === 0) {

      alert(
        "Please add at least one item to the booking."
      );

      return;
    }

    if (balanceDue < 0) {

      alert(
        "Advance payment cannot exceed the total payable amount."
      );

      return;
    }

    if (
      payments.some(
        (payment) =>
          Number(payment.amount) < 0
      )
    ) {

      alert("Payment amount cannot be negative.");

      return;
    }

    if (
      subtotal < 0 ||
      securityDeposit < 0
    ) {

      alert("Invalid rental amount or security deposit.");

      return;
    }

    setSaving(true);

    try {

      const payload = {

        ...form,

        rental_amount: subtotal,

        security_deposit: securityDeposit,

        items: cart.map((item) => ({
          product_id: item.product.id,
          unit_id: item.unit.id,
        })),

        payments: payments.filter(
          (payment) =>
            Number(payment.amount) > 0
        ),

        coupon_id: couponData?.coupon_id,
      };

      const alterations = cart
        .filter((item) => item.alteration)
        .map((item) => ({
          product_id: item.product.id,
          ...item.alteration,
        }));

      if (alterations.length > 0) {
        payload.alterations = alterations;
      }

      const response = await createRental(
        payload
      );

      setSuccessData({

        ...payload,

        id: response.data.order_id,

        customer_name: form.name,

        customer_phone: form.phone,

        item_name:
          cart[0].product.name +
          (
            cart.length > 1
              ? ` (+${cart.length - 1} more)`
              : ""
          ),

        item_code: cart[0].unit.unit_id,

        discount,
      });

      if (onSave) {
        onSave();
      }

    } catch (error) {

      alert(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        "Failed to create rental booking."
      );

    } finally {

      setSaving(false);

    }
  };


  // SUCCESS MODAL

  if (successData) {

    return (

      <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4 backdrop-blur-sm">

        <div className="bg-white w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-8 text-center space-y-6">

          <div className="w-20 h-20 mx-auto bg-green-50 rounded-full flex items-center justify-center">

            <FiCheckCircle
              size={36}
              className="text-green-500"
            />

          </div>

          <div>

            <h2 className="text-2xl font-black text-gray-800">

              Rental Created!

            </h2>

            <p className="text-sm text-gray-400 mt-2">

              Order #ORD-
              {successData.id
                .toString()
                .padStart(4, "0")}
              {" "}has been recorded.

            </p>

          </div>

          <button
            type="button"
            onClick={() =>
              setShowInvoice(true)
            }
            className="w-full py-4 bg-pink-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
          >

            <FiDownload />

            Download Invoice

          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold"
          >

            Done

          </button>

        </div>

        {showInvoice && (

          <InvoiceModal
            order={successData}
            type="rental"
            onClose={() =>
              setShowInvoice(false)
            }
          />

        )}

      </div>
    );
  }


  // MAIN RENTAL FORM

  return (

    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-3 sm:p-4 backdrop-blur-sm">

      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >

        {/* HEADER */}

        <div className="flex justify-between items-center px-5 sm:px-8 py-5 border-b border-gray-100 shrink-0">

          <div>

            <h2 className="text-xl font-bold text-gray-800">

              New Rental Order

            </h2>

            <p className="text-xs text-gray-400 mt-1">

              Create a new booking and track payments

            </p>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-2 text-gray-400 hover:text-gray-600"
          >

            <FiX size={20} />

          </button>

        </div>


        {/* SCROLLABLE BODY */}

        <div className="p-4 sm:p-8 space-y-6 overflow-y-auto flex-1">

          {/* CUSTOMER DETAILS */}

          <section>

            <h3 className={headingClass}>

              Customer Details

            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>

                <label className={labelClass}>

                  Full Name

                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={inputClass}
                  required
                />

              </div>

              <div>

                <label className={labelClass}>

                  Phone Number

                </label>

                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                  className={inputClass}
                  required
                />

              </div>

              <div className="sm:col-span-2">

                <label className={labelClass}>

                  Email (Optional for reminders)

                </label>

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={inputClass}
                />

              </div>

            </div>

          </section>


          {/* RENTAL DATES */}

          <section className={sectionClass}>

            <h3 className={headingClass}>

              Rental Dates

            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>

                <label className={labelClass}>

                  From Date

                </label>

                <input
                  name="rental_date"
                  type="date"
                  value={form.rental_date}
                  onChange={handleChange}
                  disabled={
                    cart.length > 0 ||
                    scanning ||
                    saving
                  }
                  className={inputClass}
                  required
                />

              </div>

              <div>

                <label className={labelClass}>

                  To Date

                </label>

                <input
                  name="return_date"
                  type="date"
                  value={form.return_date}
                  min={form.rental_date}
                  onChange={handleChange}
                  disabled={
                    cart.length > 0 ||
                    scanning ||
                    saving
                  }
                  className={inputClass}
                  required
                />

              </div>

            </div>

            {cart.length > 0 && (

              <p className="text-xs text-gray-400 mt-2">

                Remove selected items to change
                rental dates.

              </p>

            )}

            {!validDates && (

              <p className="text-xs text-orange-500 mt-2">

                Select rental dates to check
                item availability.

              </p>

            )}

          </section>


          {/* ITEMS & AVAILABILITY */}

          <section className={sectionClass}>

            <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">

              <h3 className="text-xs font-bold text-pink-500 uppercase tracking-widest">

                Items & Availability

              </h3>

              <div className="flex gap-2">

                <input
                  type="text"
                  value={barcodeInput}
                  placeholder="Scan Barcode here..."
                  onChange={(e) =>
                    setBarcodeInput(e.target.value)
                  }
                  onKeyDown={(e) => {

                    if (e.key === "Enter") {

                      e.preventDefault();

                      handleBarcodeScan();
                    }
                  }}
                  disabled={
                    !validDates ||
                    scanning ||
                    saving
                  }
                  className="w-full sm:w-48 px-3 py-2 border border-gray-200 rounded-lg text-xs"
                />

                <button
                  type="button"
                  onClick={handleBarcodeScan}
                  disabled={
                    !validDates ||
                    !barcodeInput.trim() ||
                    scanning ||
                    saving
                  }
                  className="bg-gray-800 text-white px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-50"
                >

                  {scanning ? "..." : "Scan"}

                </button>

              </div>

            </div>


            {/* PRODUCT AND UNIT SELECTION */}

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-4">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                <div>

                  <label className={labelClass}>

                    Select Rental Item

                  </label>

                  <select
                    name="item_id"
                    value={form.item_id}
                    onChange={handleChange}
                    disabled={
                      !validDates ||
                      scanning ||
                      saving
                    }
                    className={inputClass}
                  >

                    <option value="">

                      Choose an item...

                    </option>

                    {items.map((item) => (

                      <option
                        key={item.id}
                        value={item.id}
                      >

                        {item.name} ({item.code})
                        {" "} - Rs. {item.rental_price}

                      </option>

                    ))}

                  </select>

                </div>

                <div>

                  <label className={labelClass}>

                    Assign Physical Unit

                  </label>

                  <select
                    name="unit_id"
                    value={form.unit_id}
                    onChange={handleChange}
                    disabled={
                      !validDates ||
                      !form.item_id ||
                      loadingUnits ||
                      scanning ||
                      saving
                    }
                    className={inputClass}
                  >

                    <option value="">

                      {loadingUnits
                        ? "Checking availability..."
                        : "Choose a specific unit..."}

                    </option>

                    {availableUnits
                      .filter(
                        (unit) =>
                          !cart.some(
                            (item) =>
                              item.unit.id === unit.id
                          )
                      )
                      .map((unit) => (

                        <option
                          key={unit.id}
                          value={unit.id}
                        >

                          {unit.unit_id}
                          {" "}- Size: {unit.size}

                          {unit.status === "rented"
                            ? " (Future booking)"
                            : ""}

                        </option>

                      ))}

                  </select>

                </div>

              </div>


              {/* AVAILABILITY INFORMATION */}

              {availabilityError && (

                <p className="text-xs text-red-500">

                  {availabilityError}

                </p>

              )}

              {form.item_id &&
                validDates &&
                !loadingUnits &&
                !availabilityError && (

                  <p className={`text-xs font-medium ${
                    availableUnits.some(
                      (unit) =>
                        !cart.some(
                          (item) =>
                            item.unit.id === unit.id
                        )
                    )
                      ? "text-green-600"
                      : "text-red-500"
                  }`}>

                    {availableUnits.some(
                      (unit) =>
                        !cart.some(
                          (item) =>
                            item.unit.id === unit.id
                        )
                    )
                      ? "Units available for selected rental dates."
                      : "No available units for selected rental dates."}

                  </p>

                )}

              <div className="flex justify-end">

                <button
                  type="button"
                  onClick={handleAddItem}
                  disabled={
                    !validDates ||
                    !form.item_id ||
                    !form.unit_id ||
                    loadingUnits ||
                    scanning ||
                    saving
                  }
                  className="px-4 py-2 bg-pink-100 text-pink-600 rounded-lg text-xs font-bold hover:bg-pink-200 disabled:opacity-50"
                >

                  + Add to Booking

                </button>

              </div>

            </div>


            {/* SELECTED ITEMS */}

            {cart.length > 0 && (

              <div className="space-y-3 mt-4">

                <h4 className="text-xs font-bold text-gray-700">

                  Selected Items ({cart.length})

                </h4>

                {cart.map((item, index) => (

                  <div
                    key={item.unit.id}
                    className="p-4 border border-gray-200 rounded-xl space-y-3"
                  >

                    <div className="flex justify-between items-center gap-3">

                      <div>

                        <p className="text-sm font-bold text-gray-800">

                          {item.product.name}

                        </p>

                        <p className="text-xs text-gray-500">

                          Unit: {item.unit.unit_id}
                          {" | "}
                          Size: {item.unit.size}

                        </p>

                        {item.unit.status === "rented" && (

                          <p className="text-xs text-blue-500 mt-1">

                            Future reservation

                          </p>

                        )}

                      </div>

                      <div className="flex items-center gap-3">

                        <span className="text-sm font-bold">

                          Rs. {item.product.rental_price}

                        </span>

                        <button
                          type="button"
                          disabled={scanning || saving}
                          onClick={() =>
                            removeItem(index)
                          }
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >

                          <FiX />

                        </button>

                      </div>

                    </div>


                    {/* ALTERATIONS */}

                    {!item.alteration ? (

                      <button
                        type="button"
                        onClick={() =>
                          addAlteration(index)
                        }
                        className="text-xs font-bold text-pink-500 bg-pink-50 px-3 py-2 rounded-lg"
                      >

                        + Require Alteration

                      </button>

                    ) : (

                      <div className="bg-gray-50 p-3 rounded-xl border border-pink-100 space-y-3">

                        <div className="flex justify-between items-center">

                          <h4 className="text-xs font-bold text-pink-500 uppercase">

                            Alteration Details

                          </h4>

                          <button
                            type="button"
                            onClick={() =>
                              removeAlteration(index)
                            }
                            className="text-gray-400 hover:text-red-500"
                          >

                            <FiX />

                          </button>

                        </div>

                        <div>

                          <label className={labelClass}>

                            Alteration Area

                          </label>

                          <input
                            type="text"
                            value={
                              item.alteration
                                .alteration_area
                            }
                            onChange={(e) =>
                              updateAlteration(
                                index,
                                "alteration_area",
                                e.target.value
                              )
                            }
                            placeholder="Hip, Sleeve, Waist..."
                            className={inputClass}
                            required
                          />

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                          <div>

                            <label className={labelClass}>

                              Expected By

                            </label>

                            <input
                              type="date"
                              value={
                                item.alteration
                                  .expected_completion_date
                              }
                              onChange={(e) =>
                                updateAlteration(
                                  index,
                                  "expected_completion_date",
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            />

                          </div>

                          <div>

                            <label className={labelClass}>

                              Notes

                            </label>

                            <input
                              type="text"
                              value={
                                item.alteration.notes
                              }
                              onChange={(e) =>
                                updateAlteration(
                                  index,
                                  "notes",
                                  e.target.value
                                )
                              }
                              className={inputClass}
                            />

                          </div>

                        </div>

                        <label className="flex items-center gap-2 text-xs text-gray-600">

                          <input
                            type="checkbox"
                            checked={
                              item.alteration
                                .restore_after_return
                            }
                            onChange={(e) =>
                              updateAlteration(
                                index,
                                "restore_after_return",
                                e.target.checked
                              )
                            }
                          />

                          Restore after return

                        </label>

                      </div>

                    )}

                  </div>

                ))}

              </div>

            )}

          </section>


          {/* COUPON SECTION */}

          <section className={sectionClass}>

            <CouponSelector
              coupon={coupon}
              disabled={saving}
            />

          </section>


          {/* PRICING */}

          <section className={sectionClass}>

            <h3 className={headingClass}>

              Pricing

            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>

                <label className={labelClass}>

                  Rental Amount (Rs.)

                </label>

                <input
                  type="number"
                  name="rental_amount"
                  min="0"
                  step="0.01"
                  value={form.rental_amount}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />

              </div>

              <div>

                <label className={labelClass}>

                  Security Deposit (Rs.)

                </label>

                <input
                  type="number"
                  name="security_deposit"
                  min="0"
                  step="0.01"
                  value={form.security_deposit}
                  onChange={handleChange}
                  className={inputClass}
                />

              </div>

            </div>


            {/* PAYMENT DETAILS */}

            <div className="space-y-3 mt-5">

              <div className="flex justify-between items-center">

                <label className={labelClass}>

                  Payment Details

                </label>

                <button
                  type="button"
                  onClick={addPayment}
                  className="text-xs font-bold text-pink-500 bg-pink-50 px-3 py-1 rounded-lg"
                >

                  + Add Payment

                </button>

              </div>

              {payments.map((payment, index) => (

                <div
                  key={index}
                  className="flex flex-col sm:flex-row gap-2"
                >

                  <div className="flex-1">

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Amount"
                      value={payment.amount}
                      onChange={(e) =>
                        updatePayment(
                          index,
                          "amount",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    />

                  </div>

                  <div className="flex-1">

                    <select
                      value={payment.method}
                      onChange={(e) =>
                        updatePayment(
                          index,
                          "method",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    >

                      <option value="CASH">

                        Cash

                      </option>

                      <option value="UPI">

                        UPI / GPay

                      </option>

                      <option value="BANK_TRANSFER">

                        Bank Transfer

                      </option>

                    </select>

                  </div>

                  <div className="flex-[1.5]">

                    <input
                      type="text"
                      placeholder="Ref # (Optional)"
                      value={payment.reference}
                      onChange={(e) =>
                        updatePayment(
                          index,
                          "reference",
                          e.target.value
                        )
                      }
                      className={inputClass}
                    />

                  </div>

                  {payments.length > 1 && (

                    <button
                      type="button"
                      onClick={() =>
                        removePayment(index)
                      }
                      className="p-3 text-red-400 hover:bg-red-50 rounded-lg"
                    >

                      <FiX />

                    </button>

                  )}

                </div>

              ))}

            </div>


            {/* PAYMENT SUMMARY */}

            <div className="mt-6 space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">

              <div className="flex justify-between text-sm text-gray-500">

                <span>Subtotal:</span>

                <span>

                  Rs. {subtotal.toFixed(2)}

                </span>

              </div>

              {couponData && (

                <div className="flex justify-between text-sm text-green-600">

                  <span>Discount:</span>

                  <span>

                    - Rs. {discount.toFixed(2)}

                  </span>

                </div>

              )}

              <div className="flex justify-between items-center pt-2 border-t border-gray-200">

                <span className="font-bold text-gray-800">

                  Total Payable:

                </span>

                <span className="text-xl font-black text-pink-600">

                  Rs. {totalPayable.toFixed(2)}

                </span>

              </div>

              <div className="flex justify-between text-sm text-gray-500">

                <span>Advance Paid:</span>

                <span>

                  Rs. {totalPaid.toFixed(2)}

                </span>

              </div>

              <div className="flex justify-between font-bold">

                <span>

                  Balance Due (Rental):

                </span>

                <span className={
                  balanceDue < 0
                    ? "text-red-600"
                    : "text-gray-800"
                }>

                  Rs. {balanceDue.toFixed(2)}

                </span>

              </div>

              {balanceDue < 0 && (

                <p className="text-xs text-red-500">

                  Payment exceeds total payable amount.

                </p>

              )}

              <div className="flex justify-between items-center pt-3 border-t border-dashed border-gray-200">

                <span className="font-bold text-gray-800">

                  Total Cash Required Upfront:

                </span>

                <span className="text-lg font-black">

                  Rs. {upfrontAmount.toFixed(2)}

                </span>

              </div>

              <p className="text-xs text-gray-400 italic">

                * Security deposit of Rs.{" "}
                {securityDeposit.toFixed(2)}
                {" "}is refundable on return.

              </p>

            </div>

          </section>

        </div>


        {/* FOOTER */}

        <div className="px-5 sm:px-8 py-5 border-t border-gray-100 bg-gray-50 flex flex-col-reverse sm:flex-row justify-end gap-3 shrink-0">

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-6 py-3 text-gray-600 rounded-xl font-medium"
          >

            Cancel

          </button>

          <button
            type="submit"
            disabled={
              saving ||
              scanning ||
              loadingUnits ||
              couponBlocking ||
              !validDates ||
              cart.length === 0 ||
              balanceDue < 0
            }
            className="px-8 py-3 bg-pink-500 text-white rounded-xl font-bold shadow-lg shadow-pink-200 hover:bg-pink-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >

            {saving
              ? "Creating..."
              : "Confirm Booking"}

          </button>

        </div>

      </form>

    </div>
  );
}