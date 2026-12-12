import User from "../../models/auth/user.model.js";

class UserRepository {
  async findByEmail(email, selectPassword = false) {
    const query = User.findOne({ email: email.toLowerCase().trim() });
    if (selectPassword) {
      query.select("+password");
    }
    return await query.exec();
  }

  async findById(id, selectPassword = false) {
    const query = User.findById(id);
    if (selectPassword) {
      query.select("+password");
    } else {
      query.select("-password");
    }
    return await query.exec();
  }

  async findAuthStateById(id) {
    const doc = await User.findById(id)
      .select("_id first_name last_name email role is_active is_email_verified deleted_at token_version")
      .lean()
      .exec();
    if (!doc) return null;
    return { ...doc, id: doc._id };
  }

  async create(userData, { session } = {}) {
    if (session) {
      const [created] = await User.create([userData], { session });
      return created;
    }
    return await User.create(userData);
  }

  async updateById(id, updateData, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).select("-password").exec();
  }

  async updateActiveById(id, updateData, { session } = {}) {
    return await User.findOneAndUpdate(
      { _id: id, deleted_at: null },
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).select("-password").exec();
  }

  async updateByIdWithRevoke(id, updateData, revokeSessions = false, { session } = {}) {
    const updateOps = { $set: updateData };
    if (revokeSessions) {
      updateOps.$inc = { token_version: 1 };
    }
    return await User.findOneAndUpdate(
      { _id: id, deleted_at: null },
      updateOps,
      { returnDocument: "after", runValidators: true, session }
    ).select("-password").exec();
  }

  async updatePassword(id, hashedPassword, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      { $set: { password: hashedPassword } },
      { returnDocument: "after", session }
    ).exec();
  }

  async updatePasswordAndRevokeSessions(id, hashedPassword, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      {
        $set: { password: hashedPassword },
        $inc: { token_version: 1 },
      },
      { returnDocument: "after", session }
    ).select("-password").exec();
  }

  async markEmailVerified(id, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      { $set: { is_email_verified: true } },
      { returnDocument: "after", session }
    ).exec();
  }

  /** Revoke every JWT ever issued for this user (DP-04). */
  async incrementTokenVersion(id, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      { $inc: { token_version: 1 } },
      { returnDocument: "after", session }
    )
      .select("-password")
      .exec();
  }

  /** Login backoff state: failed count + locked_until (DP-10). */
  async updateSecurity(id, securityData, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      { $set: { security: securityData } },
      { returnDocument: "after", session }
    )
      .select("-password")
      .exec();
  }

  /** Atomic failed-login increment with expired-lockout reset & threshold lock. */
  async recordFailedLogin(id, maxAttempts, lockMs) {
    const now = new Date();
    // If previous lock already expired, reset counter to 1 in a single atomic op.
    const resetDoc = await User.findOneAndUpdate(
      { _id: id, "security.locked_until": { $ne: null, $lte: now } },
      { $set: { "security.failed_logins": 1, "security.locked_until": null } },
      { returnDocument: "after" }
    )
      .select("security")
      .lean()
      .exec();

    if (resetDoc) {
      return {
        failedLogins: resetDoc.security?.failed_logins || 1,
        locked: false,
      };
    }

    // Otherwise atomically increment failed_logins.
    const incDoc = await User.findByIdAndUpdate(
      id,
      { $inc: { "security.failed_logins": 1 } },
      { returnDocument: "after" }
    )
      .select("security")
      .lean()
      .exec();

    const failedLogins = incDoc?.security?.failed_logins || 1;
    const locked = failedLogins >= maxAttempts;

    if (locked) {
      await User.findByIdAndUpdate(
        id,
        { $set: { "security.locked_until": new Date(Date.now() + lockMs) } },
        { returnDocument: "after" }
      ).exec();
    }

    return { failedLogins, locked };
  }

  /** Soft delete + session revocation (DP-08). Financial rows are untouched. */
  async softDeleteById(id, { session } = {}) {
    return await User.findByIdAndUpdate(
      id,
      {
        $set: { deleted_at: new Date(), is_active: false },
        $inc: { token_version: 1 },
      },
      { returnDocument: "after", session }
    )
      .select("-password")
      .exec();
  }

  /** Conditional role change (used by the instructor-application approval). */
  async updateRoleIfCurrent(id, currentRole, newRole, { session } = {}) {
    return await User.findOneAndUpdate(
      { _id: id, role: currentRole, deleted_at: null },
      { $set: { role: newRole } },
      { returnDocument: "after", runValidators: true, session }
    )
      .select("-password")
      .exec();
  }

  async updateRoleIfCurrentAndRevoke(id, currentRole, newRole, { session } = {}) {
    return await User.findOneAndUpdate(
      { _id: id, role: currentRole, deleted_at: null },
      { $set: { role: newRole }, $inc: { token_version: 1 } },
      { returnDocument: "after", runValidators: true, session }
    )
      .select("-password")
      .exec();
  }

  async find(filter = {}, options = {}) {
    const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
    return await User.find(filter)
      .select("-password")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async count(filter = {}) {
    return await User.countDocuments(filter).exec();
  }
}

export default new UserRepository();
