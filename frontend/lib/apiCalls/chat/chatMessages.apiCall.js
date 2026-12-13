import apiClient from "@/lib/apiClient";

export const getMessagesWithCursor = async (
  roomId,
  cursor = null,
  limit = 20
) => {
  const params = { limit };
  if (cursor) params.cursor = cursor;
  const response = await apiClient.get(`/api/chat/${roomId}/messages/cursor`, {
    params,
  });
  return response.data;
};

export const sendMessage = async (roomId, messageData) => {
  const response = await apiClient.post(
    `/api/chat/${roomId}/message`,
    messageData
  );
  return response.data;
};
