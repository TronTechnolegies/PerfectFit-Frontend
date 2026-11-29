import api from "./backendApi";


// GET COMPANY PROFILE

export const getCompanyProfile = () => {
  return api.get("/accounts/profile/");

};


// UPDATE COMPANY PROFILE

export const updateCompanyProfile = (data) => {
  return api.patch(
    "/accounts/profile/",
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

};

// REMOVE COMPANY LOGO

export const removeCompanyLogo = () => {
  return api.patch(
    "/accounts/profile/",
    {
      logo: null,
    }
  );
};