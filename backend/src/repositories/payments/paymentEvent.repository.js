import PaymentEvent from "../../models/payments/paymentEvent.model.js";

class PaymentEventRepository {
  async findByProviderEventId(providerEventId, { session } = {}) {
    return await PaymentEvent.findOne({ provider_event_id: providerEventId })
      .session(session || null)
      .lean()
      .exec();
  }

  async create(data, { session } = {}) {
    if (session) {
      const [created] = await PaymentEvent.create([data], { session });
      return created;
    }
    return await PaymentEvent.create(data);
  }
}

export default new PaymentEventRepository();
