const Message = require('../models/message');
const AppError = require('../utils/AppError');
const {
  isValidEmail,
  requireFields,
  sanitize,
  assertValidId,
  parsePositiveInt,
} = require('../utils/validate');

const STATUSES = ['New', 'Read', 'Archived'];

/**
 * POST /api/contact  (public)
 * Persists a validated contact-form submission. The frontend also validates
 * every field client-side; server-side validation is the source of truth
 * because a client can be bypassed.
 */
exports.createMessage = async (req, res, next) => {
  try {
    const body = sanitize(req.body || {});

    // Hidden honeypot field — bots fill it, humans never see it.
    if (body.website) throw new AppError(400, 'Message could not be sent');

    requireFields(body, ['name', 'email', 'subject', 'message']);
    if (!isValidEmail(body.email)) throw new AppError(400, 'Please provide a valid email address');
    if (body.name.length < 2) throw new AppError(400, 'Name must be at least 2 characters');
    if (body.subject.length < 3) throw new AppError(400, 'Subject must be at least 3 characters');
    if (body.message.length < 10) throw new AppError(400, 'Message must be at least 10 characters');

    const message = await Message.create({
      name: body.name,
      email: String(body.email).toLowerCase(),
      subject: body.subject,
      message: body.message,
      user: req.user ? req.user._id : undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received — our team will reply shortly.',
      data: { id: message._id, createdAt: message.createdAt },
    });
  } catch (err) {
    next(err);
  }
};

/** GET /api/contact  (admin only) — inbox with optional ?status= and pagination. */
exports.getMessages = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      if (!STATUSES.includes(req.query.status)) {
        throw new AppError(400, `Status must be one of: ${STATUSES.join(', ')}`);
      }
      filter.status = req.query.status;
    }
    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(parsePositiveInt(req.query.limit, 20), 100);
    const total = await Message.countDocuments(filter);
    const messages = await Message.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: messages.length,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      data: messages,
    });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/contact/:id/status  (admin only) */
exports.updateMessageStatus = async (req, res, next) => {
  try {
    assertValidId(req.params.id, 'Message');
    const { status } = sanitize(req.body || {});
    if (!STATUSES.includes(status)) throw new AppError(400, `Status must be one of: ${STATUSES.join(', ')}`);

    const message = await Message.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!message) throw new AppError(404, 'Message not found');

    res.status(200).json({ success: true, message: 'Message updated', data: message });
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/contact/:id  (admin only) */
exports.deleteMessage = async (req, res, next) => {
  try {
    assertValidId(req.params.id, 'Message');
    const message = await Message.findById(req.params.id);
    if (!message) throw new AppError(404, 'Message not found');
    await message.deleteOne();
    res.status(200).json({ success: true, message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
};
