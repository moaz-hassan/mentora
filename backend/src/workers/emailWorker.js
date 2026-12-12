import { emailQueue } from "../config/queue.js";
import { sendMail } from "../config/mailer.js";

/**
 * DP-13: auth emails are delivered by this worker.
 * Retry/backoff come from the queue's default job options (3 attempts,
 * exponential backoff). Jobs: { to, subject, html }.
 */
emailQueue.process(async (job) => {
  const { to, subject, html } = job.data || {};

  if (!to || !subject || !html) {
    throw new Error("Invalid email job payload: expected { to, subject, html }");
  }

  return await sendMail(to, subject, html);
});

console.log("✅ Email worker started");

export default emailQueue;
