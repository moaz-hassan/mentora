import ChatRoom from "../../models/communication/chatRoom.model.js";
import ChatMessage from "../../models/communication/chatMessage.model.js";
import ChatParticipant from "../../models/communication/chatParticipant.model.js";

class ChatRoomRepository {
  async findById(id) {
    return await ChatRoom.findById(id).exec();
  }

  async findByCourseId(courseId, type = null) {
    const filter = { course_id: courseId };
    if (type) filter.type = type;
    return await ChatRoom.findOne(filter).exec();
  }

  async create(data, { session } = {}) {
    if (session) {
      const [created] = await ChatRoom.create([data], { session });
      return created;
    }
    return await ChatRoom.create(data);
  }

  async updateById(id, updateData, { session } = {}) {
    return await ChatRoom.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }
}

class ChatMessageRepository {
  async create(data, { session } = {}) {
    if (session) {
      const [created] = await ChatMessage.create([data], { session });
      return created;
    }
    return await ChatMessage.create(data);
  }

  async findByRoomId(roomId, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 }, before = null } = options;
    const filter = { room_id: roomId };
    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }
    const query = ChatMessage.find(filter)
      .sort(sort)
      .limit(Math.min(limit, 100));
    if (!before && skip > 0) {
      query.skip(skip);
    }
    return await query.exec();
  }
}

class ChatParticipantRepository {
  async findOne(filter) {
    return await ChatParticipant.findOne(filter).exec();
  }

  async findByRoom(roomId, { limit = 200 } = {}) {
    return await ChatParticipant.find({ room_id: roomId }).limit(limit).exec();
  }

  async findByUser(userId, { limit = 200 } = {}) {
    return await ChatParticipant.find({ user_id: userId })
      .select("room_id user_id")
      .limit(limit)
      .lean()
      .exec();
  }

  async create(data, { session } = {}) {
    if (session) {
      const [created] = await ChatParticipant.create([data], { session });
      return created;
    }
    return await ChatParticipant.create(data);
  }

  async updateLastRead(roomId, userId) {
    return await ChatParticipant.findOneAndUpdate(
      { room_id: roomId, user_id: userId },
      { $set: { last_read_at: new Date() } },
      { returnDocument: "after", runValidators: true }
    ).exec();
  }
}

export const chatRoomRepository = new ChatRoomRepository();
export const chatMessageRepository = new ChatMessageRepository();
export const chatParticipantRepository = new ChatParticipantRepository();
export default chatRoomRepository;
