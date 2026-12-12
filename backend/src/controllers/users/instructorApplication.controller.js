import * as instructorApplicationService from "../../services/users/instructorApplication.service.js";

const ctxOf = (req) => ({
  ip: req.ip,
  userAgent: req.get("user-agent") || "",
});

export const submit = async (req, res, next) => {
  try {
    const application = await instructorApplicationService.submitApplication(
      req.user.id,
      req.body,
      ctxOf(req)
    );

    res.status(201).json({
      success: true,
      message: "Your instructor application has been submitted for review",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export const listApplications = async (req, res, next) => {
  try {
    // Express 5 re-parses `req.query` on every access, so sanitizer mutations
    // do not persist — coerce here instead.
    const result = await instructorApplicationService.listApplications({
      status: req.query.status,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });

    res.status(200).json({
      success: true,
      data: result.applications,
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

export const approve = async (req, res, next) => {
  try {
    const result = await instructorApplicationService.approveApplication(
      req.params.id,
      req.user.id,
      ctxOf(req)
    );

    res.status(200).json({
      success: true,
      message: "Application approved",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const reject = async (req, res, next) => {
  try {
    const result = await instructorApplicationService.rejectApplication(
      req.params.id,
      req.body.reason,
      req.user.id,
      ctxOf(req)
    );

    res.status(200).json({
      success: true,
      message: "Application rejected",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
