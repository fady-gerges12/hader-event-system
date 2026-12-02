/**
 * 404 handler for unmatched API routes.
 */
function apiNotFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: 'نقطة النهاية المطلوبة غير موجودة',
    errors: []
  });
}

/**
 * Centralized Express error-handling middleware.
 * Never exposes stack traces or sensitive environment details.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'صيغة البيانات المرسلة (JSON) غير صالحة',
      errors: []
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'المعرف المرسل غير صالح',
      errors: []
    });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
    return res.status(422).json({
      success: false,
      message: 'فشل التحقق من صحة البيانات المدخلة',
      errors
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'البيانات مسجلة مسبقاً',
      errors: []
    });
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error('Unhandled error:', err.message);
  } else {
    console.error('Internal server error');
  }

  return res.status(500).json({
    success: false,
    message: 'حدث خطأ داخلي في الخادم',
    errors: []
  });
}

module.exports = {
  apiNotFoundHandler,
  errorHandler
};
