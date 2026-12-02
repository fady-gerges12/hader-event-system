const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'اسم الفعالية مطلوب'],
      trim: true,
      maxlength: [200, 'اسم الفعالية يجب ألا يتجاوز 200 حرف']
    },
    description: {
      type: String,
      required: [true, 'وصف الفعالية مطلوب'],
      trim: true,
      maxlength: [5000, 'وصف الفعالية يجب ألا يتجاوز 5000 حرف']
    },
    date: {
      type: Date,
      required: [true, 'تاريخ الفعالية مطلوب']
    },
    location: {
      type: String,
      required: [true, 'موقع الفعالية مطلوب'],
      trim: true,
      maxlength: [300, 'موقع الفعالية يجب ألا يتجاوز 300 حرف']
    },
    capacity: {
      type: Number,
      required: [true, 'السعة القصوى مطلوبة'],
      min: [1, 'السعة القصوى يجب أن تكون عدداً صحيحاً موجباً'],
      validate: {
        validator: Number.isInteger,
        message: 'السعة القصوى يجب أن تكون عدداً صحيحاً'
      }
    },
    registeredCount: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'عدد المسجلين لا يمكن أن يكون سالباً'],
      validate: {
        validator: Number.isInteger,
        message: 'عدد المسجلين يجب أن يكون عدداً صحيحاً'
      }
    }
  },
  {
    timestamps: true,
    collection: 'events'
  }
);

// Index for efficient retrieval of upcoming events sorted by date
eventSchema.index({ date: 1 });

/**
 * Format an Event document with computed availableSeats.
 * @param {object} eventDoc - Mongoose document or plain object
 * @param {object} options
 * @param {boolean} options.includeDescription - Whether to include description
 */
eventSchema.statics.formatEvent = function formatEvent(eventDoc, { includeDescription = true } = {}) {
  const registeredCount = Number(eventDoc.registeredCount) || 0;
  const capacity = Number(eventDoc.capacity) || 0;
  const result = {
    _id: eventDoc._id,
    name: eventDoc.name,
    date: eventDoc.date,
    location: eventDoc.location,
    capacity,
    registeredCount,
    availableSeats: Math.max(0, capacity - registeredCount)
  };

  if (includeDescription) {
    result.description = eventDoc.description;
  }

  return result;
};

module.exports = mongoose.model('Event', eventSchema);
