import React, { useState } from "react";

import SettingsHeader from "../components/settings/SettingsHeader";
import SettingsSidebar from "../components/settings/SettingsSidebar";
import StoreDetailsForm from "../components/settings/StoreDetailsForm";
import AccessSecurityForm from "../components/settings/AccessSecurityForm";

export default function Settings() {

  const [active, setActive] = useState("Store Details");

  return (
    <div className="space-y-6">

      <SettingsHeader />

      <div className="flex flex-col xl:flex-row gap-6">

        {/* SETTINGS SIDEBAR */}

        <SettingsSidebar
          active={active}
          setActive={setActive}
        />

        {/* CONTENT */}

        <div className="flex-1 min-w-0 space-y-6">

          {active === "Store Details" && (
            <StoreDetailsForm />
          )}

          {active === "Access & Security" && (
            <AccessSecurityForm />
          )}

        </div>

      </div>

    </div>
  );
}