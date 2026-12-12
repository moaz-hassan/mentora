import userRepository from "../../repositories/auth/user.repository.js";
import { createError } from "../../utils/appError.js";

/**
 * DP-09: the profile lives ONLY embedded in `users.profile`.
 * The standalone `profiles` collection and the `Profile` shim are gone.
 */

const PROFILE_FIELDS = ["bio", "avatar_url", "headline", "social_links"];

const toProfilePayload = (user) => ({
  id: user.id,
  user_id: user.id,
  bio: user.profile?.bio || "",
  avatar_url: user.profile?.avatar_url || "",
  headline: user.profile?.headline || "",
  social_links: user.profile?.social_links || {},
});

export const getProfileByUserId = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  return toProfilePayload(user);
};

export const updateProfile = async (userId, profileData) => {
  const updates = {};
  for (const field of PROFILE_FIELDS) {
    if (profileData[field] !== undefined) {
      updates[`profile.${field}`] = profileData[field];
    }
  }

  const user = await userRepository.updateActiveById(userId, updates);
  if (!user) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  return toProfilePayload(user);
};

export const updateProfileAndUser = async (
  userId,
  userUpdateData = {},
  profileUpdateData = {}
) => {
  const updates = {};

  if (userUpdateData.first_name !== undefined) {
    updates.first_name = userUpdateData.first_name;
  }
  if (userUpdateData.last_name !== undefined) {
    updates.last_name = userUpdateData.last_name;
  }
  for (const field of PROFILE_FIELDS) {
    if (profileUpdateData[field] !== undefined) {
      updates[`profile.${field}`] = profileUpdateData[field];
    }
  }

  const user =
    Object.keys(updates).length > 0
      ? await userRepository.updateActiveById(userId, updates)
      : await userRepository.findById(userId);

  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  return {
    user: user.toJSON(),
    profile: toProfilePayload(user),
  };
};

export default {
  getProfileByUserId,
  updateProfile,
  updateProfileAndUser,
};
