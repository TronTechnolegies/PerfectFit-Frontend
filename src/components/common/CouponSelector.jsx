import { useEffect, useRef, useState } from "react";

import {
  FiTag,
  FiCheckCircle,
  FiX,
  FiRefreshCw,
} from "react-icons/fi";

import {
  getCoupons,
  validateCoupon,
} from "../../api/couponApi";

export function useOrderCoupon(subtotal) {
  const n = Number(subtotal);

  const amount =
    Number.isFinite(n) && n > 0
      ? Math.round(n * 100) / 100
      : 0;

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] =
    useState(false);

  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      requestId.current += 1;
    };
  }, []);

  const couponNeedsReapply =
    appliedCoupon !== null &&
    appliedCoupon.subtotal !== amount;

  const couponData =
    appliedCoupon && !couponNeedsReapply
      ? appliedCoupon.data
      : null;

  const couponBlocking =
    validatingCoupon || couponNeedsReapply;

  const removeCoupon = () => {
    requestId.current += 1;

    setCouponCode("");
    setAppliedCoupon(null);
    setCouponError("");
    setValidatingCoupon(false);
  };

  const changeCouponCode = (value) => {
    requestId.current += 1;

    setCouponCode(value.toUpperCase());
    setAppliedCoupon(null);
    setCouponError("");
    setValidatingCoupon(false);
  };

  const applyCoupon = async (
    selectedCode = couponCode
  ) => {
    const code = selectedCode.trim().toUpperCase();

    if (!code || amount <= 0) return;

    const id = ++requestId.current;

    setCouponCode(code);
    setCouponError("");
    setValidatingCoupon(true);

    try {
      const response = await validateCoupon(
        code,
        amount.toFixed(2)
      );

      if (id !== requestId.current) return;

      if (response.data.valid) {
        setAppliedCoupon({
          subtotal: amount,
          data: response.data,
        });
      } else {
        setAppliedCoupon(null);

        setCouponError(
          response.data.message ||
            "Coupon is not valid"
        );
      }
    } catch (error) {
      if (id !== requestId.current) return;

      setAppliedCoupon(null);

      setCouponError(
        error.response?.data?.message ||
          "Unable to validate coupon. Please try again."
      );
    } finally {
      if (id === requestId.current) {
        setValidatingCoupon(false);
      }
    }
  };

  return {
    amount,
    couponCode,
    couponData,
    couponError,
    validatingCoupon,
    couponNeedsReapply,
    couponBlocking,
    changeCouponCode,
    applyCoupon,
    removeCoupon,
  };
}

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

export default function CouponSelector({
  coupon,
  disabled = false,
}) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [reload, setReload] = useState(0);

  // LOAD COMPANY COUPONS

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setListError("");

    getCoupons()
      .then(({ data }) => {
        if (!cancelled) {
          setCoupons(
            Array.isArray(data) ? data : []
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setListError(
            "Unable to load available coupons"
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reload]);

  // FILTER AVAILABLE COUPONS

  const now = Date.now();

  const available = coupons.filter(
    (item) =>
      item.active &&
      (!item.valid_from ||
        new Date(item.valid_from).getTime() <= now) &&
      (!item.valid_to ||
        new Date(item.valid_to).getTime() >= now) &&
      (item.usage_limit == null ||
        Number(item.used_count) <
          Number(item.usage_limit))
  );

  const busy =
    disabled || coupon.validatingCoupon;

  return (
    <div className="space-y-3">

      {/* HEADING */}

      <h3 className="text-xs font-bold text-pink-500 uppercase tracking-widest flex items-center gap-2">
        <FiTag />
        Offers & Coupons
      </h3>

      {/* AVAILABLE COUPONS */}

      {loading ? (
        <p className="text-xs text-gray-400">
          Loading available coupons...
        </p>
      ) : listError ? (
        <div className="flex items-center gap-2 text-xs text-red-500">
          {listError}

          <button
            type="button"
            disabled={busy}
            onClick={() => setReload((v) => v + 1)}
            className="font-bold flex items-center gap-1 disabled:opacity-50"
          >
            <FiRefreshCw />
            Retry
          </button>
        </div>
      ) : available.length === 0 ? (
        <p className="text-xs text-gray-400">
          No active coupons available.
        </p>
      ) : (
        <div className="space-y-2 max-h-56 overflow-y-auto">

          <p className="text-[10px] font-bold uppercase text-gray-400">
            Available coupons
          </p>

          {available.map((item) => {
            const minimum = Number(
              item.min_purchase_amount || 0
            );

            const eligible =
              coupon.amount > 0 &&
              coupon.amount >= minimum;

            const selected =
              coupon.couponData?.coupon_id === item.id;

            const offer =
              item.discount_type === "percentage"
                ? money(item.discount_value) + "% OFF"
                : "₹" +
                  money(item.discount_value) +
                  " OFF";

            const discount = Math.min(
              coupon.amount,
              item.discount_type === "percentage"
                ? (coupon.amount *
                    Number(item.discount_value)) /
                    100
                : Number(item.discount_value)
            );

            return (
              <div
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                  selected
                    ? "border-green-300 bg-green-50"
                    : "border-pink-100 bg-pink-50/50"
                }`}
              >
                <div className="min-w-0 flex-1">

                  <div className="flex items-center flex-wrap gap-2">

                    <span className="font-mono font-bold text-sm text-gray-800 break-all">
                      {item.code}
                    </span>

                    <span className="text-[10px] font-bold text-pink-600">
                      {offer}
                    </span>

                  </div>

                  <p className="text-xs text-gray-500">
                    Minimum purchase ₹{money(minimum)}
                  </p>

                  <p
                    className={`text-[10px] font-semibold ${
                      eligible
                        ? "text-green-600"
                        : "text-gray-500"
                    }`}
                  >
                    {eligible
                      ? `Save up to ₹${money(discount)}`
                      : coupon.amount <= 0
                      ? "Enter order amount first"
                      : `Add ₹${money(
                          minimum - coupon.amount
                        )} more to qualify`}
                  </p>

                </div>

                <button
                  type="button"
                  disabled={
                    busy || !eligible || selected
                  }
                  onClick={() =>
                    coupon.applyCoupon(item.code)
                  }
                  className={`px-3 py-2 text-xs font-bold rounded-lg disabled:opacity-50 ${
                    selected
                      ? "bg-green-100 text-green-700"
                      : "bg-pink-500 text-white hover:bg-pink-600"
                  }`}
                >
                  {selected ? "Applied" : "Apply"}
                </button>

              </div>
            );
          })}
        </div>
      )}

      {/* MANUAL COUPON INPUT */}

      <div className="flex flex-wrap gap-2">

        <input
          type="text"
          value={coupon.couponCode}
          onChange={(e) =>
            coupon.changeCouponCode(e.target.value)
          }
          disabled={disabled}
          placeholder="ENTER COUPON CODE"
          aria-label="Coupon code"
          className="min-w-0 flex-1 px-3 py-2 rounded-xl border border-gray-200 focus:border-pink-300 outline-none text-sm font-mono font-bold uppercase"
        />

        <button
          type="button"
          disabled={
            busy ||
            !coupon.couponCode.trim() ||
            coupon.amount <= 0
          }
          onClick={() => coupon.applyCoupon()}
          className="px-4 py-2 bg-gray-800 text-white rounded-xl font-bold text-xs disabled:opacity-50"
        >
          {coupon.validatingCoupon
            ? "Checking..."
            : "Apply"}
        </button>

      </div>

      {/* ERROR */}

      {coupon.couponError && (
        <p
          role="alert"
          className="text-xs text-red-500"
        >
          {coupon.couponError}
        </p>
      )}

      {/* SUBTOTAL CHANGED */}

      {coupon.couponNeedsReapply && (
        <p
          role="alert"
          className="text-xs text-amber-600 font-semibold"
        >
          Order amount changed. Apply the coupon
          again or remove it before saving.
        </p>
      )}

      {/* APPLIED SUCCESSFULLY */}

      {coupon.couponData && (
        <p className="flex items-center gap-1 text-xs font-bold text-green-600">

          <FiCheckCircle />

          Coupon applied: ₹
          {money(coupon.couponData.discount_amount)}
          {" "}off

        </p>
      )}

      {/* REMOVE COUPON */}

      {(coupon.couponData ||
        coupon.couponNeedsReapply) && (
        <button
          type="button"
          disabled={disabled}
          onClick={coupon.removeCoupon}
          className="flex items-center gap-1 text-xs font-semibold text-red-500"
        >
          <FiX />
          Remove coupon
        </button>
      )}

    </div>
  );
}