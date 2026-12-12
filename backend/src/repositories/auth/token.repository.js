import Token from "../../models/auth/token.model.js";

class TokenRepository {
  async create(tokenData) {
    return await Token.create(tokenData);
  }

  /**
   * The single active token for (email, purpose) — there is at most one by
   * construction (issue flows delete previous tokens first, DP-06).
   */
  async findActive(email, purpose) {
    return await Token.findOne({
      email: email.toLowerCase().trim(),
      purpose,
      expires_at: { $gt: new Date() },
    })
      .sort({ createdAt: -1 })
      .exec();
  }

  async incrementAttempts(id) {
    return await Token.findByIdAndUpdate(
      id,
      { $inc: { attempts: 1 } },
      { returnDocument: "after" }
    ).exec();
  }

  async deleteById(id) {
    return await Token.findByIdAndDelete(id).exec();
  }

  async deleteByEmailAndPurpose(email, purpose) {
    return await Token.deleteMany({
      email: email.toLowerCase().trim(),
      purpose,
    }).exec();
  }
}

export default new TokenRepository();
