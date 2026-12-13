import apiClient from "@/lib/apiClient";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api`;

export const createChapter = async (chapterData, token) => {
  try {
    const response = await apiClient.post(`${API_URL}/chapters`, chapterData, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.error?.message || 
      error.response?.data?.message || 
      'Failed to create chapter'
    );
  }
};
