

import { notificationQueue } from "../config/queue.js";
import * as notificationService from "../services/communication/notification.service.js";


notificationQueue.process(async (job) => {
  const { type, data } = job.data;

  try {
    switch (type) {
      case "send_scheduled":
        
        const result = await notificationService.sendScheduledNotification(data.notificationLogId);
        return { success: true, result };

      case "broadcast":
        
        const broadcastResult = await notificationService.broadcastNotification(data, data.adminId);
        return { success: true, result: broadcastResult };

      default:
        throw new Error(`Unknown notification job type: ${type}`);
    }
  } catch (error) {
    console.error("❌ Error processing notification job:", error);
    throw error;
  }
});


const scheduleNotificationCheck = async () => {
  try {
    const result = await notificationService.getScheduledNotificationsToSend();
    const allScheduled = Array.isArray(result)
      ? result
      : Array.isArray(result?.notifications)
      ? result.notifications
      : [];

    const now = new Date();
    const dueNotifications = allScheduled.filter(
      (n) => !n.scheduledFor || new Date(n.scheduledFor) <= now
    );

    for (const notification of dueNotifications) {
      await notificationQueue.add({
        type: "send_scheduled",
        data: { notificationLogId: notification.id }
      }, {
        priority: 1,
        attempts: 3
      });
    }

    if (dueNotifications.length > 0) {
      console.log(`📬 Queued ${dueNotifications.length} scheduled notifications`);
    }
  } catch (error) {
    console.error("❌ Error checking scheduled notifications:", error);
  }
};


setInterval(scheduleNotificationCheck, 60000);


scheduleNotificationCheck();

console.log("✅ Notification worker started");

export default notificationQueue;
