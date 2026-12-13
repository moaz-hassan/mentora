import apiClient, { buildApiErrorResult } from "@/lib/apiClient";

export async function getGlobalPromo() {
  try {
    const res = await apiClient.get("/api/coupons/global-promo");
    return res.data;
  } catch (error) {
    return buildApiErrorResult(error, "Failed to fetch promo");
  }
}
