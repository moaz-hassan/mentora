import mongoose from "mongoose";

/**
 * Execute a multi-document workflow inside a MongoDB ACID transaction
 * (`session.withTransaction`). Automatically falls back to direct execution
 * if the connected MongoDB topology is standalone (non-replica-set).
 */
export const runInTransaction = async (workFn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    try {
      await session.withTransaction(async () => {
        result = await workFn(session);
      });
      return result;
    } catch (error) {
      // MongoDB code 20 = IllegalOperation (transactions require a replica set)
      const combinedMsg = `${error?.message || ""} ${error?.errorResponse?.originalError?.message || ""}`;
      const isStandaloneErr =
        error?.code === 20 ||
        error?.errorResponse?.originalError?.code === 20 ||
        /Transaction numbers are only allowed on a replica set|does not support retryable writes/i.test(
          combinedMsg
        );
      if (isStandaloneErr) {
        return await workFn(null);
      }
      throw error;
    }
  } finally {
    await session.endSession();
  }
};

export default runInTransaction;
