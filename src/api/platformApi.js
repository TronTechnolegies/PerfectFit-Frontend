import api from "./backendApi";

// PLATFORM DASHBOARD

export const getPlatformDashboard = () => {
  return api.get("/accounts/platform/dashboard/");
};

// COMPANY LIST

export const getPlatformCompanies = (params = {}) => {
  return api.get("/accounts/platform/companies/", {
    params,
  });
};

// COMPANY DETAILS

export const getPlatformCompanyDetails = (companyId) => {
  return api.get(
    `/accounts/platform/companies/${companyId}/`
  );
};

// ACTIVATE / SUSPEND COMPANY

export const updatePlatformCompanyStatus = (
  companyId,
  isActive
) => {
  return api.patch(
    `/accounts/platform/companies/${companyId}/status/`,
    {
      is_active: isActive,
    }
  );
};

// EXTEND TRIAL

export const extendPlatformCompanyTrial = (
  companyId,
  days
) => {
  return api.post(
    `/accounts/platform/companies/${companyId}/extend-trial/`,
    {
      days,
    }
  );
};

export const adjustPlatformCompanyTrial = (
  companyId,
  action,
  days
) => {

  const payload = { action };

  if (action === "reduce") {
    payload.days = days;
  }

  return api.post(
    `/accounts/platform/companies/${companyId}/adjust-trial/`,
    payload
  );

};