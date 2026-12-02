const express = require('express');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { verifyAdminPassword, requireAdmin } = require('../middleware/auth');
const { isValidObjectId, validateEventInput } = require('../utils/validators');

const router = express.Router();

/**
 * API-04: POST /api/الإدارة/دخول
 * Authenticate the administrator using ADMIN_PASSWORD and establish an HttpOnly session cookie.
 */
router.post(['/دخول', encodeURI('/دخول')], (req, res, next) => {
  const password = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!password) {
    return res.status(400).json({
      success: false,
      message: 'يرجى إدخال كلمة المرور',
      errors: [{ field: 'password', message: 'كلمة المرور مطلوبة' }]
    });
  }

  if (!verifyAdminPassword(password)) {
    return res.status(401).json({
      success: false,
      message: 'كلمة المرور غير صحيحة',
      errors: []
    });
  }

  return req.session.regenerate((regenErr) => {
    if (regenErr) {
      return next(regenErr);
    }

    req.session.isAdmin = true;
    return req.session.save((saveErr) => {
      if (saveErr) {
        return next(saveErr);
      }

      return res.status(200).json({
        success: true,
        message: 'تم تسجيل الدخول بنجاح'
      });
    });
  });
});

// All endpoints below require authenticated administrator session
router.use(requireAdmin);

/**
 * API-05: GET /api/الإدارة/التحقق
 * Verify whether the current request has valid administrator authentication.
 */
router.get(['/التحقق', encodeURI('/التحقق')], (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'تم التحقق من صلاحية الدخول',
    data: {
      authenticated: true
    }
  });
});

/**
 * API-06: GET /api/الإدارة/الفعاليات
 * Retrieve all events for administrative management.
 */
router.get(['/الفعاليات', encodeURI('/الفعاليات')], async (req, res, next) => {
  try {
    const events = await Event.find({}).sort({ date: -1 }).lean();
    const data = events.map((ev) => Event.formatEvent(ev, { includeDescription: true }));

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
 * API-07: POST /api/الإدارة/الفعاليات
 * Create a new event with registeredCount initialized to 0.
 */
router.post(['/الفعاليات', encodeURI('/الفعاليات')], async (req, res, next) => {
  try {
    const validation = validateEventInput(req.body);
    if (!validation.valid) {
      return res.status(422).json({
        success: false,
        message: 'فشل التحقق من صحة بيانات الفعالية',
        errors: validation.errors
      });
    }

    const event = await Event.create({
      ...validation.sanitized,
      registeredCount: 0
    });

    return res.status(201).json({
      success: true,
      message: 'تم إنشاء الفعالية بنجاح',
      data: Event.formatEvent(event, { includeDescription: true })
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * API-08: PUT /api/الإدارة/الفعاليات/:eventId
 * Update an existing event, preventing capacity reduction below registeredCount (BR-11).
 */
router.put(['/الفعاليات/:eventId', encodeURI('/الفعاليات/:eventId')], async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'معرف الفعالية غير صالح',
        errors: []
      });
    }

    const validation = validateEventInput(req.body);
    if (!validation.valid) {
      return res.status(422).json({
        success: false,
        message: 'فشل التحقق من صحة بيانات الفعالية',
        errors: validation.errors
      });
    }

    const existing = await Event.findById(eventId).lean();
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'الفعالية غير موجودة',
        errors: []
      });
    }

    // Atomic check ensures capacity is never reduced below current registeredCount
    const updated = await Event.findOneAndUpdate(
      {
        _id: eventId,
        registeredCount: { $lte: validation.sanitized.capacity }
      },
      { $set: validation.sanitized },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      const recheck = await Event.findById(eventId).lean();
      if (!recheck) {
        return res.status(404).json({
          success: false,
          message: 'الفعالية غير موجودة',
          errors: []
        });
      }
      return res.status(409).json({
        success: false,
        message: `لا يمكن تقليل السعة القصوى عن عدد المسجلين الحاليين (${recheck.registeredCount})`,
        errors: []
      });
    }

    return res.status(200).json({
      success: true,
      message: 'تم تحديث الفعالية بنجاح',
      data: Event.formatEvent(updated, { includeDescription: true })
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * API-09: DELETE /api/الإدارة/الفعاليات/:eventId
 * Delete an event and all associated registrations (BR-12).
 */
router.delete(['/الفعاليات/:eventId', encodeURI('/الفعاليات/:eventId')], async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'معرف الفعالية غير صالح',
        errors: []
      });
    }

    const deletedEvent = await Event.findByIdAndDelete(eventId);
    if (!deletedEvent) {
      return res.status(404).json({
        success: false,
        message: 'الفعالية غير موجودة',
        errors: []
      });
    }

    await Registration.deleteMany({ eventId });

    return res.status(200).json({
      success: true,
      message: 'تم حذف الفعالية بنجاح'
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * API-10: GET /api/الإدارة/الفعاليات/:eventId/المسجلين
 * Retrieve all registrations associated with a specific event.
 */
router.get(
  ['/الفعاليات/:eventId/المسجلين', encodeURI('/الفعاليات/:eventId/المسجلين')],
  async (req, res, next) => {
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

      const attendees = await Registration.find({ eventId })
        .sort({ createdAt: -1 })
        .select('_id fullName email mobile registrationCode createdAt')
        .lean();

      return res.status(200).json({
        success: true,
        message: 'تم جلب المسجلين بنجاح',
        data: {
          eventId,
          attendees
        }
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
