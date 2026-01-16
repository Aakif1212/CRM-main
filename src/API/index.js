import axios from "axios";
import appConfig from "../../appConfig";

export const API = axios.create({
  baseURL: appConfig.backend.baseURL,
  paramsSerializer: (params) => {
    const searchParams = new URLSearchParams();

    Object.keys(params).forEach((key) => {
      const value = params[key];

      if (Array.isArray(value)) {
        // For arrays, add each item separately without brackets
        // e.g., amenities=value1&amenities=value2
        value.forEach((item) => {
          searchParams.append(key, item);
        });
      } else if (value !== null && value !== undefined && value !== "") {
        searchParams.append(key, value);
      }
    });

    // Replace + with %20 for spaces to keep them as spaces in the URL
    return searchParams.toString().replace(/\+/g, "%20");
  },
});

const routes = {
  auth: "/auth",
  user: "/user",
  properties: "/properties",
  onboarding: "/onboarding",
};

export const setAuthHeader = (token) => {
  if (token) {
    API.defaults.headers.common["authorization"] = `Bearer ${token}`;
  } else {
    delete API.defaults.headers.common["authorization"];
  }
};

// Add request interceptor to ensure token is always included
API.interceptors.request.use(
  (config) => {
    // Get token from localStorage if not already set in headers
    if (!config.headers["authorization"]) {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["authorization"] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Onboarding Api's
export const getOnboardingStatus = async () => {
  const response = await API.get(`${routes.onboarding}/status`);
  return response.data;
};

export const createOnboarding = async (data) => {
  const response = await API.post(`${routes.onboarding}`, data);
  return response.data;
};

export const updateOnboarding = async (data) => {
  const response = await API.patch(`${routes.onboarding}`, data);
  return response.data;
};

export const getFullOnboardingData = async () => {
  const response = await API.get(`${routes.onboarding}`);
  return response.data;
};

// AWS cred api
export const getAWSCredentials = () =>
  API.get(`${routes.auth}/aws-credentials`);

// Auth apis
export const resendOtp = (data) => API.post(`${routes.auth}/resend-otp`, data);
export const verifyOTP = ({ email, otp }) =>
  API.post(`${routes.auth}/verify-otp`, { email, otp });
export const signUp = (data) => API.post(`${routes.auth}/signup`, data);
export const loginApi = (email, password) =>
  API.post(`${routes.auth}/login`, { email, password });
export const loginWithGoolge = (email, name, profile, sub, role = null) =>
  API.post(`${routes.auth}/sign-in-google`, {
    email: email,
    name: name,
    picture: profile,
    sub: sub,
    ...(role && { role: role }),
  });
export const logOut = () => API.post(`${routes.auth}/logout`);
export const sendResetPasswordEmail = (data) =>
  API.post(`${routes.auth}/forgot-password`, data);
export const resetPassword = (data) =>
  API.post(`${routes.auth}/reset-password`, data);
export const setPassword = (data) =>
  API.post(`${routes.auth}/set-password`, data);

export const getHotelData = (page = 1, limit = 10) =>
  API.get(`${routes.user}/hotel/?page=${page}&limit=${limit}`);
export const getHotelDataFilter = (body) =>
  API.post(`${routes.user}/hotel/filter`, body);
export const getHotelById = (hotelId) =>
  API.get(`${routes.user}/hotel/${hotelId}`);
export const updateProfile = (data) =>
  API.put(`${routes.user}/update-profile`, data);
export const updateUserProfile = (data) => API.patch(`/users/profile`, data);
export const changePassword = (data) =>
  API.put(`${routes.user}/change-password`, data);

// User management APIs for admin
export const bulkUpdateUserStatus = (data) => {
  return API.patch(`/superadmin/users/status`, data);
};

export const verifyUser = (userId, data) =>
  API.post(`/superadmin/users/verify-user/${userId}`, data);
export const getUsers = (search, page, limit, role) =>
  API.get(
    `/superadmin/users/?search=${search}&page=${page}&limit=${limit}&role=${role}`
  );
export const getUserById = (userId) => API.get(`/superadmin/users/${userId}`);
export const createUser = (userData) =>
  API.post(`/superadmin/users/`, userData);
export const editUser = (userId, userData) =>
  API.patch(`/superadmin/users/${userId}`, userData);
export const deleteUser = (userIds) => {
  return API.delete(`/superadmin/users/`, {
    data: { userIds },
  });
};
export const sendInvitation = (userId) =>
  API.patch(`/superadmin/users/${userId}/send-invitation`);
export const sendBulkEmail = (data) => {
  return API.post(`/superadmin/users/send-bulk-email`, data);
};

export const getBulkEmailHistory = (search = "", page = 1, limit = 10) =>
  API.get(
    `/superadmin/users/bulk-email?search=${search}&page=${page}&limit=${limit}`
  );

// Super Admin Dashboard API
export const getSuperAdminDashboard = async (
  filterType = "current_month",
  dateRange = null
) => {
  let url = `/superadmin/dashboard?filterType=${filterType}`;

  // If custom filter, add startDate and endDate
  if (filterType === "custom" && dateRange?.startDate && dateRange?.endDate) {
    url += `&startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`;
  }

  const response = await API.get(url);
  return response.data;
};

// Super Admin Onboarding APIs
export const getSuperAdminOnboardingData = async (userId) => {
  const response = await API.get(`/superadmin/onboarding/${userId}`);
  return response.data;
};

export const updateSuperAdminOnboarding = async (userId, data) => {
  const response = await API.patch(`/superadmin/onboarding/${userId}`, data);
  return response.data;
};

// ============= UNIFIED PROPERTIES APIs =============

// Property Base APIs
export const createProperty = (data) => API.post(`${routes.properties}`, data);

export const getAllProperties = (params) =>
  API.get(`${routes.properties}/all`, { params });

export const getSuperAdminProperties = (params) => {
  // Axios automatically converts array params to multiple query parameters
  // e.g., amenities: ['Sports Court', 'Guest Parking'] becomes
  // ?amenities=Sports Court&amenities=Guest Parking
  return API.get(`/superadmin/properties`, { params });
};

export const getPublishedProperties = (params) =>
  API.get(`${routes.properties}/published`, { params });

export const getUserProperties = (params) =>
  API.get(`${routes.properties}/user`, { params });

export const getPropertyById = (id) => API.get(`${routes.properties}/${id}`);

export const updateProperty = (id, data) =>
  API.put(`${routes.properties}/${id}`, data);

export const updatePropertyApprovalStatus = (id, data) =>
  API.put(`${routes.properties}/${id}/approval-status`, data);

export const publishProperty = (id, data) =>
  API.put(`${routes.properties}/${id}/publish`, data);

export const deleteProperty = (id) => API.delete(`${routes.properties}/${id}`);

// Superadmin-specific APIs (for whole properties/projects)
export const updateSuperAdminPropertyStatus = (id, status) =>
  API.patch(`/superadmin/properties/properties/${id}/status`, { status });

export const deleteSuperAdminProperty = (id) =>
  API.delete(`/superadmin/properties/properties/${id}`);

// Superadmin unit-specific APIs
export const updateSuperAdminUnitStatus = (unitId, status) =>
  API.patch(`/superadmin/properties/units/${unitId}/status`, { status });

export const deleteSuperAdminUnit = (unitId) =>
  API.delete(`/superadmin/properties/units/${unitId}`);

// Media APIs
export const getPropertyMedia = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/media`);

export const addPropertyMedia = (propertyId, imageUrl) =>
  API.post(`${routes.properties}/${propertyId}/media`, { imageUrl });

export const removePropertyMedia = (propertyId, mediaId) =>
  API.delete(`${routes.properties}/${propertyId}/media/${mediaId}`);

// Views APIs
export const getPropertyViews = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/views`);

export const createPropertyViews = (propertyId, views, isDraft = false) =>
  API.post(`${routes.properties}/${propertyId}/views`, { views, isDraft });

export const updatePropertyViews = (propertyId, views, isDraft = false) =>
  API.put(`${routes.properties}/${propertyId}/views`, { views, isDraft });

// Documents APIs
export const getPropertyDocuments = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/documents`);

export const createPropertyDocuments = (
  propertyId,
  documents,
  isDraft = false
) =>
  API.post(`${routes.properties}/${propertyId}/documents`, {
    documents,
    isDraft,
  });

export const updatePropertyDocument = (propertyId, documentId, documentData) =>
  API.put(
    `${routes.properties}/${propertyId}/documents/${documentId}`,
    documentData
  );

export const deletePropertyDocument = (propertyId, documentId) =>
  API.delete(`${routes.properties}/${propertyId}/documents/${documentId}`);

// Buildings APIs
export const getPropertyBuildings = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/buildings`);

export const createPropertyBuildings = (
  propertyId,
  buildingsData,
  isDraft = false
) =>
  API.post(`${routes.properties}/${propertyId}/buildings`, {
    buildingData: buildingsData,
    buildings: buildingsData,
    isDraft,
  });

export const updatePropertyBuilding = (
  propertyId,
  buildingId,
  data,
  isDraft = false
) =>
  API.put(`${routes.properties}/${propertyId}/buildings/${buildingId}`, {
    ...data,
    isDraft,
  });

export const updatePropertyBuildingData = (
  propertyId,
  buildingData,
  isDraft = false
) =>
  API.put(`${routes.properties}/${propertyId}/buildings`, {
    buildingData,
    isDraft,
  });

export const deletePropertyBuilding = (propertyId, buildingId) =>
  API.delete(`${routes.properties}/${propertyId}/buildings/${buildingId}`);

// Rooms APIs (Listing-specific)
export const getPropertyRooms = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/rooms`);

export const createPropertyRooms = (propertyId, rooms, isDraft = false) =>
  API.post(`${routes.properties}/${propertyId}/rooms`, { rooms, isDraft });

export const updatePropertyRooms = (propertyId, rooms, isDraft = false) =>
  API.put(`${routes.properties}/${propertyId}/rooms`, { rooms, isDraft });

export const deletePropertyRoom = (propertyId, roomId) =>
  API.delete(`${routes.properties}/${propertyId}/rooms/${roomId}`);

// Stay Types APIs (Listing-specific)
export const getPropertyStayTypes = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/stay-types`);

export const createPropertyStayTypes = (
  propertyId,
  stayTypeData,
  isDraft = false
) =>
  API.post(`${routes.properties}/${propertyId}/stay-types`, {
    stayTypeData,
    isDraft,
  });

export const addSinglePropertyStayType = (propertyId, stayTypeData) =>
  API.post(`${routes.properties}/${propertyId}/stay-types/add`, {
    stayTypeData,
  });

export const updatePropertyStayType = (
  propertyId,
  stayTypeId,
  stayTypeData,
  isDraft = false
) =>
  API.put(`${routes.properties}/${propertyId}/stay-types/${stayTypeId}`, {
    stayTypeData,
    isDraft,
  });

export const deletePropertyStayType = (propertyId, stayTypeId) =>
  API.delete(`${routes.properties}/${propertyId}/stay-types/${stayTypeId}`);

// Units APIs (Project-specific)
export const getPropertyUnits = (propertyId, params) =>
  API.get(`${routes.properties}/${propertyId}/units`, { params });

export const createPropertyUnits = (propertyId, buildingId, units) =>
  API.post(`${routes.properties}/${propertyId}/units`, { buildingId, units });

export const updatePropertyUnit = (propertyId, buildingId, units) =>
  API.put(`${routes.properties}/${propertyId}/units`, { buildingId, units });

export const deletePropertyUnits = (propertyId, buildingId, unitIds) =>
  API.delete(`${routes.properties}/${propertyId}/units`, {
    data: { buildingId, unitIds },
  });

// Timeline APIs (Project-specific)
export const getPropertyTimeline = (propertyId) =>
  API.get(`${routes.properties}/${propertyId}/timeline`);

export const createPropertyTimeline = (
  propertyId,
  milestones,
  isDraft = false
) =>
  API.post(`${routes.properties}/${propertyId}/timeline`, {
    milestones,
    isDraft,
  });

export const updatePropertyMilestone = (
  propertyId,
  milestoneId,
  data,
  isDraft = false
) =>
  API.put(`${routes.properties}/${propertyId}/timeline/${milestoneId}`, {
    ...data,
    isDraft,
  });

export const deletePropertyMilestone = (propertyId, milestoneId) =>
  API.delete(`${routes.properties}/${propertyId}/timeline/${milestoneId}`);
