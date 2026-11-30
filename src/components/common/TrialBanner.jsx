import React, { useEffect, useState } from "react";
import { FiClock } from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";

export default function TrialBanner() {

  const { user } = useAuth();

  const [now, setNow] = useState(() => Date.now());

  const company = user?.company;

  // UPDATE COUNTDOWN
  useEffect(() => {

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);

  }, []);

  // DISPLAY ONLY FOR TRIAL COMPANIES
  if (
    !company ||
    company.subscription_status !== "trial"
  ) {
    return null;
  }

  // REMAINING TRIAL TIME
  const remainingTime = Math.max(
    0,
    new Date(company.trial_ends_at).getTime() - now
  );

  // REMAINING DAYS
  const daysRemaining = Math.ceil(
    remainingTime / 86400000
  );

  const urgent = daysRemaining <= 2;

  return (
    <div
      className={`mb-5 flex flex-wrap items-center justify-between gap-3 border rounded-xl px-3 sm:px-5 py-3 sm:py-4 ${
        urgent
          ? "bg-orange-50 border-orange-200 text-orange-700"
          : "bg-pink-50 border-pink-100 text-pink-700"
      }`}
    >

      {/* TRIAL INFORMATION */}
      <div className="flex items-center gap-3 min-w-0">

        <FiClock size={24} className="shrink-0" />

        <div className="min-w-0 break-words">

          <p className="font-semibold text-sm">

            Free Trial — {daysRemaining}{" "}
            {daysRemaining === 1 ? "day" : "days"} remaining

          </p>

          <p className="text-xs mt-1">

            Your trial expires on{" "}

            {new Date(company.trial_ends_at).toLocaleDateString(
              "en-IN"
            )}

          </p>

        </div>

      </div>

      {/* FREE TRIAL BADGE */}
      <span className="shrink-0 bg-white border rounded-full px-3 py-1 text-xs font-semibold">

        Free Trial

      </span>

    </div>
  );
}