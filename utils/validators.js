const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE_REGEX = /^\+?[0-9]{8,15}$/;

/**
 * Strictly check whether a value is a valid 24-hex MongoDB ObjectId string.
 * Prevents NoSQL object injection.
 * @param {unknown} id
 * @returns {boolean}
 */
function isValidObjectId(id) {
  return (
    typeof id === 'string' &&
    mongoose.Types.ObjectId.isValid(id) &&
    new mongoose.Types.ObjectId(id).toString() === id
  );
}

/**
 * Extract a trimmed string only if value is strictly a string (guards against object injection).
 * @param {unknown} value
 * @returns {string|null}
 */
function asCleanString(value) {
  if (typeof value !== 'string') {
    return null;
  }
  return value.trim();
}

/**
 * Validate visitor registration payload.
 * @param {unknown} body
 */
function validateRegistrationInput(body) {
  const errors = [];
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'بيانات الطلب غير صالحة' }],
      sanitized: null
    };
  }

  const fullName = asCleanString(body.fullName);
  const rawEmail = asCleanString(body.email);
  const rawMobile = asCleanString(body.mobile);

  if (!fullName || fullName.length < 2) {
    errors.push({ field: 'fullName', message: 'الاسم الكامل مطلوب ويجب ألا يقل عن حرفين' });
  } else if (fullName.length > 150) {
    errors.push({ field: 'fullName', message: 'الاسم الكامل طويل جداً' });
  }

  const email = rawEmail ? rawEmail.toLowerCase() : '';
  if (!email || !EMAIL_REGEX.test(email) || email.length > 254) {
    errors.push({ field: 'email', message: 'يرجى إدخال بريد إلكتروني صحيح' });
  }

  const normalizedMobile = rawMobile ? rawMobile.replace(/[\s()-]/g, '') : '';
  if (!normalizedMobile || !MOBILE_REGEX.test(normalizedMobile)) {
    errors.push({ field: 'mobile', message: 'يرجى إدخال رقم جوال صحيح (من 8 إلى 15 رقماً)' });
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: errors.length === 0 ? { fullName, email, mobile: normalizedMobile } : null
  };
}

/**
 * Validate event creation / update payload.
 * @param {unknown} body
 */
function validateEventInput(body) {
  const errors = [];
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      valid: false,
      errors: [{ field: 'body', message: 'بيانات الطلب غير صالحة' }],
      sanitized: null
    };
  }

  const name = asCleanString(body.name);
  const description = asCleanString(body.description);
  const location = asCleanString(body.location);

  if (!name) {
    errors.push({ field: 'name', message: 'اسم الفعالية مطلوب' });
  } else if (name.length > 200) {
    errors.push({ field: 'name', message: 'اسم الفعالية يجب ألا يتجاوز 200 حرف' });
  }

  if (!description) {
    errors.push({ field: 'description', message: 'وصف الفعالية مطلوب' });
  } else if (description.length > 5000) {
    errors.push({ field: 'description', message: 'وصف الفعالية يجب ألا يتجاوز 5000 حرف' });
  }

  if (!location) {
    errors.push({ field: 'location', message: 'موقع الفعالية مطلوب' });
  } else if (location.length > 300) {
    errors.push({ field: 'location', message: 'موقع الفعالية يجب ألا يتجاوز 300 حرف' });
  }

  let parsedDate = null;
  if (typeof body.date !== 'string' && !(body.date instanceof Date)) {
    errors.push({ field: 'date', message: 'تاريخ الفعالية مطلوب' });
  } else {
    parsedDate = new Date(body.date);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push({ field: 'date', message: 'تاريخ الفعالية غير صالح' });
    }
  }

  const rawCapacity = body.capacity;
  const capacity =
    typeof rawCapacity === 'number'
      ? rawCapacity
      : typeof rawCapacity === 'string' && rawCapacity.trim() !== ''
        ? Number(rawCapacity.trim())
        : NaN;

  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.push({ field: 'capacity', message: 'السعة القصوى يجب أن تكون عدداً صحيحاً موجباً (1 على الأقل)' });
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized:
      errors.length === 0
        ? {
            name,
            description,
            date: parsedDate,
            location,
            capacity
          }
        : null
  };
}

module.exports = {
  isValidObjectId,
  asCleanString,
  validateRegistrationInput,
  validateEventInput
};
