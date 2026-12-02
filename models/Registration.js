const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'معرف الفعالية مطلوب']
    },
    fullName: {
      type: String,
      required: [true, 'الاسم الكامل مطلوب'],
      trim: true,
      maxlength: [150, 'الاسم الكامل يجب ألا يتجاوز 150 حرفاً']
    },
    email: {
      type: String,
      required: [true, 'البريد الإلكتروني مطلوب'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'البريد الإلكتروني طويل جداً']
    },
    mobile: {
      type: String,
      required: [true, 'رقم الجوال مطلوب'],
      trim: true,
      maxlength: [30, 'رقم الجوال غير صالح']
    },
    registrationCode: {
      type: String,
      required: [true, 'كود التسجيل مطلوب'],
      trim: true
    }
  },
  {
    timestamps: true,
    collection: 'registrations'
  }
);

// Prevent duplicate email registrations for the same event (BR-04, BR-05)
registrationSchema.index({ eventId: 1, email: 1 }, { unique: true });

// Ensure every registration has a unique confirmation code (BR-07)
registrationSchema.index({ registrationCode: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
