import { getApiBaseUrl } from "@/lib/utils/apiHelpers";
import apiClient from "@/lib/apiClient";

async function getFeaturedCourses() {
  try {
    const response = await apiClient.get(
      `${getApiBaseUrl()}/api/courses/featured`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    return "Failed to fetch featured courses";
  }
}

export default getFeaturedCourses;
