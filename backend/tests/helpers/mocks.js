/**
 * Jest ESM mock factories for the Redis client and the Bull queues.
 *
 * Register them BEFORE importing any `src` module:
 *
 *   jest.unstable_mockModule("../src/config/redis.js", makeRedisMock);
 *   jest.unstable_mockModule("../src/config/queue.js", makeQueueMock);
 *   const { default: app } = await import("../src/app.js");
 *
 * Captured email jobs are exposed via `mockState.emails`.
 */

const state = {
  emails: [],
  logging: [],
  notifications: [],
};

export const mockState = state;

export const resetMockState = () => {
  state.emails.length = 0;
  state.logging.length = 0;
  state.notifications.length = 0;
};

const noopQueue = (name) => ({
  name,
  process: () => {},
  add: async () => ({ id: `${name}-test-job` }),
  on: () => {},
  close: async () => {},
  getWaitingCount: async () => 0,
  getActiveCount: async () => 0,
  getCompletedCount: async () => 0,
  getFailedCount: async () => 0,
  getDelayedCount: async () => 0,
  clean: async () => [],
  pause: async () => {},
  resume: async () => {},
});

export const makeRedisMock = () => ({
  redisClient: {
    duplicate: () => ({
      duplicate: () => ({}),
      on: () => {},
    }),
    on: () => {},
    ping: async () => "PONG",
  },
  connectRedis: async () => {},
});

export const makeQueueMock = () => {
  const mock = {
    loggingQueue: noopQueue("logging"),
    notificationQueue: noopQueue("notifications"),
    analyticsQueue: noopQueue("analytics"),
    emailQueue: noopQueue("emails"),
    addEmailJob: async (data) => {
      state.emails.push(data);
      return { id: "email-test-job" };
    },
    addLoggingJob: async (data) => {
      state.logging.push(data);
      return { id: "logging-test-job" };
    },
    addNotificationJob: async (data) => {
      state.notifications.push(data);
      return { id: "notification-test-job" };
    },
    addAnalyticsJob: async () => ({ id: "analytics-test-job" }),
    getQueueStats: async () => ({}),
    getAllQueueStats: async () => ({}),
    cleanQueue: async () => 0,
    pauseQueue: async () => {},
    resumeQueue: async () => {},
    closeQueues: async () => {},
  };
  mock.default = mock;
  return mock;
};
