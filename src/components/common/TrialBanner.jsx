import React, { useEffect, useState } from "react";

import { FiClock } from "react-icons/fi";

import { useAuth } from "../../contexts/AuthContext";


export default function TrialBanner() {

  const { user } = useAuth();

  const [now, setNow] = useState(Date.now());

  const company = user?.company;


  useEffect(() => {

    const timer = setInterval(() => {

      setNow(Date.now());

    }, 1000);

    return () => clearInterval(timer);

  }, []);


  if (
    !company ||
    company.subscription_status !== "trial"
  ) {
    return null;
  }


  const remainingTime = Math.max(

    0,

    new Date(company.trial_ends_at).getTime() - now

  );


  const daysRemaining = Math.ceil(
    remainingTime / 86400000
  );


  const urgent = daysRemaining <= 2;


  return (

    <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 border rounded-xl px-5 py-4 ${
      urgent
        ? "bg-orange-50 border-orange-200 text-orange-700"
        : "bg-pink-50 border-pink-100 text-pink-700"
    }`}>

      <div className="flex items-center gap-3">

        <FiClock size={24} />

        <div>

          <p className="font-semibold text-sm">
            Free Trial — {daysRemaining} {daysRemaining === 1 ? "day" : "days"} remaining
          </p>

          <p className="text-xs mt-1">

            Your trial expires on{" "}

            {new Date(
              company.trial_ends_at
            ).toLocaleDateString("en-IN")}

          </p>

        </div>

      </div>


      <span className="bg-white border rounded-full px-3 py-1 text-xs font-semibold">

        Free Trial

      </span>

    </div>

  );

}