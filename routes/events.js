const express = require('express');
const crypto = require('crypto');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { isValidObjectId, validateRegistrationInput } = require('../utils/validators');

const router = express.Router();

/**
 * Generate a unique registration code formatted as HAD-XXXXXXXX.
 * @returns {string}
 */
function generateRegistrationCode() {
  return `HAD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

/**
 * API-01: GET /api/الفعاليات
 * Retrieve all upcoming events sorted by date ascending.
 */
router.get('/', async (req, res, next) => {
  try {
    const now = new Date();
    const events = await Event.find({ date: { $gt: now } })
      .sort({ date: 1 })
      .lean();

    const data = events.map((ev) => Event.formatEvent(ev, { includeDescription: false }));

    return res.status(200).json({
      success: true,
      message: 'تم جلب الفعاليات بنجاح',
      data
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * API-02: GET /api/الفعاليات/:eventId
 * Retrieve complete information for a specific event.
 */
router.get('/:eventId', async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'معرف الفعالية غير صالح',
        errors: []
      });
    }

    const event = await Event.findById(eventId).lean();
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'الفعالية غير موجودة',
        errors: []
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم جلب تفاصيل الفعالية بنجاح',
      data: Event.formatEvent(event, { includeDescription: true })
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * API-03: POST /api/الفعاليات/:eventId/تسجيل
 * Register a visitor for an event with atomic capacity enforcement.
 */
router.post(['/:eventId/تسجيل', encodeURI('/:eventId/تسجيل')], async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'معرف الفعالية غير صالح',
        errors: []
      });
    }

    const validation = validateRegistrationInput(req.body);
    if (!validation.valid) {
      return res.status(422).json({
        success: false,
        message: 'يرجى التحقق من صحة البيانات المدخلة',
        errors: validation.errors
      });
    }

    const { fullName, email, mobile } = validation.sanitized;

    const existingEvent = await Event.findById(eventId).lean();
    if (!existingEvent) {
      return res.status(404).json({
        success: false,
        message: 'الفعالية غير موجودة',
        errors: []
      });
    }

    const now = new Date();
    if (new Date(existingEvent.date) <= now) {
      return res.status(409).json({
        success: false,
        message: 'لا يمكن التسجيل في فعالية انتهى موعدها',
        errors: []
      });
    }

    const alreadyRegistered = await Registration.exists({ eventId, email });
    if (alreadyRegistered) {
      return res.status(409).json({
        success: false,
        message: 'هذا البريد الإلكتروني مسجل مسبقاً في هذه الفعالية',
        errors: []
      });
    }

    // Atomically reserve one seat only if the event is still upcoming and has remaining capacity
    const reservedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        date: { $gt: now },
        $expr: { $lt: ['$registeredCount', '$capacity'] }
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!reservedEvent) {
      const latestEvent = await Event.findById(eventId).lean();
      if (!latestEvent) {
        return res.status(404).json({
          success: false,
          message: 'الفعالية غير موجودة',
          errors: []
        });
      }
      if (new Date(latestEvent.date) <= new Date()) {
        return res.status(409).json({
          success: false,
          message: 'لا يمكن التسجيل في فعالية انتهى موعدها',
          errors: []
        });
      }
      return res.status(409).json({
        success: false,
        message: 'عذراً، اكتمل العدد المتاح لهذه الفعالية',
        errors: []
      });
    }

    // Create the registration document; roll back seat reservation on any failure
    let registration = null;
    try {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          registration = await Registration.create({
            eventId,
            fullName,
            email,
            mobile,
            registrationCode: generateRegistrationCode()
          });
          break;
        } catch (createErr) {
          const isDuplicateKey = createErr && createErr.code === 11000;
          const isCodeCollision =
            isDuplicateKey && createErr.keyPattern && createErr.keyPattern.registrationCode;
          if (isCodeCollision && attempt < 2) {
            continue;
          }
          throw createErr;
        }
      }
    } catch (createErr) {
      await Event.updateOne({ _id: eventId }, { $inc: { registeredCount: -1 } });

      if (createErr && createErr.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'هذا البريد الإلكتروني مسجل مسبقاً في هذه الفعالية',
          errors: []
        });
      }
      throw createErr;
    }

    return res.status(201).json({
      success: true,
      message: 'تم التسجيل بنجاح',
      data: {
        registrationCode: registration.registrationCode,
        eventId: reservedEvent._id,
        eventName: reservedEvent.name,
        fullName: registration.fullName,
        email: registration.email
      }
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
