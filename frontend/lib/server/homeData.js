import getFeaturedCourses from "@/lib/apiCalls/courses/getFeaturedCourses.apiCall";

export async function loadFeaturedCourses() {
  try {
    return await getFeaturedCourses();
  } catch {
    return { success: false, data: [] };
  }
}
