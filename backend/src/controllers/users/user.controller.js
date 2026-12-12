import * as userService from "../../services/users/user.service.js";

const ctxOf = (req) => ({
  ip: req.ip,
  userAgent: req.get("user-agent") || "",
});

export const getAllUsers = async (req, res, next) => {
  try {
    // Express 5 re-parses `req.query` on every access, so sanitizer mutations
    // do not persist — coerce here instead.
    const result = await userService.getAllUsers({
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      search: req.query.search || "",
    });

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(
      req.params.id,
      req.body,
      req.user.id,
      ctxOf(req)
    );

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const result = await userService.deleteUser(
      req.params.id,
      req.user.id,
      ctxOf(req)
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const updatedUser = await userService.toggleUserStatus(
      req.params.id,
      req.user.id,
      ctxOf(req)
    );

    res.status(200).json({
      success: true,
      message: `User ${updatedUser.is_active ? "activated" : "deactivated"} successfully`,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};
