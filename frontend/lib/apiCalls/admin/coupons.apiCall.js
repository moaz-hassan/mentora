import apiClient from "@/lib/apiClient";
import { getAuthHeaders, getApiBaseUrl } from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const getAllCoupons = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(`/api/admin/coupons`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return {
      success: false,
      error: error.response?.data?.message || "Failed to fetch coupons",
    };
  }
};


export const getCouponAnalytics = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(`/api/admin/coupons/analytics`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error fetching coupon analytics:", error);
    return {
      success: false,
      error: error.response?.data?.message || "Failed to fetch analytics",
    };
  }
};


export const createCoupon = async (couponData) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.post(`/api/admin/coupons`, couponData, { headers });
    return response.data;
  } catch (error) {
    console.error("Error creating coupon:", error);
    throw new Error(error.response?.data?.message || "Failed to create coupon");
  }
};


export const updateCoupon = async (couponId, couponData) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.put(`/api/admin/coupons/${couponId}`, couponData, { headers });
    return response.data;
  } catch (error) {
    console.error("Error updating coupon:", error);
    throw new Error(error.response?.data?.message || "Failed to update coupon");
  }
};


export const updateCouponStatus = async (couponId, status) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.patch(`/api/admin/coupons/${couponId}/status`, { status }, { headers });
    return response.data;
  } catch (error) {
    console.error("Error updating coupon status:", error);
    return {
      success: false,
      error: error.response?.data?.message || "Failed to update status",
    };
  }
};


export const deleteCoupon = async (couponId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.delete(`/api/admin/coupons/${couponId}`, { headers });
    return response.data;
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return {
      success: false,
      error: error.response?.data?.message || "Failed to delete coupon",
    };
  }
};
