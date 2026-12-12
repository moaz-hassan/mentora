import Enrollment from "../../models/courses/enrollment.model.js";

class EnrollmentRepository {
  async findById(id) {
    return await Enrollment.findById(id).exec();
  }

  async findOne(filter) {
    return await Enrollment.findOne(filter).exec();
  }

  async findByStudentAndCourse(studentId, courseId, { session } = {}) {
    return await Enrollment.findOne({ student_id: studentId, course_id: courseId })
      .session(session || null)
      .exec();
  }

  async findByStudentId(studentId, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;
    return await Enrollment.find({ student_id: studentId })
      .sort(sort)
      .skip(skip)
      .limit(Math.min(limit, 100))
      .exec();
  }

  async findByCourseId(courseId, { limit = 500 } = {}) {
    return await Enrollment.find({ course_id: courseId }).limit(limit).exec();
  }

  async create(data, { session } = {}) {
    if (session) {
      const [created] = await Enrollment.create([data], { session });
      return created;
    }
    return await Enrollment.create(data);
  }

  async updateById(id, updateData, { session } = {}) {
    return await Enrollment.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async updateProgressById(id, progress, { session } = {}) {
    return await Enrollment.findByIdAndUpdate(
      id,
      { $set: { progress } },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async updateProgress(studentId, courseId, progress, { session } = {}) {
    return await Enrollment.findOneAndUpdate(
      { student_id: studentId, course_id: courseId },
      { $set: { progress } },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async deleteById(id, { session } = {}) {
    return await Enrollment.findByIdAndDelete(id, { session }).exec();
  }

  async count(filter = {}) {
    return await Enrollment.countDocuments(filter).exec();
  }

  async countByStudentId(studentId) {
    return await Enrollment.countDocuments({ student_id: studentId }).exec();
  }

  async aggregate(pipeline) {
    return await Enrollment.aggregate(pipeline);
  }
}

export default new EnrollmentRepository();
