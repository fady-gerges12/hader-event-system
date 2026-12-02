require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');

const eventsRoutes = require('./routes/events');
const adminRoutes = require('./routes/admin');
const { apiNotFoundHandler, errorHandler } = require('./middleware/errorHandler');

const REQUIRED_ENV_VARS = ['MONGODB_URI', 'ADMIN_PASSWORD', 'SESSION_SECRET'];

function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter(
    (name) => !process.env[name] || process.env[name].trim() === ''
  );

  if (missing.length > 0) {
    console.error(`خطأ في الإعدادات: المتغيرات البيئية التالية مفقودة: ${missing.join(', ')}`);
    process.exit(1);
  }
}

function createApp() {
  const app = express();
  const isProduction = process.env.NODE_ENV === 'production';

  // Trust proxy headers on platforms like Railway so Secure cookies work behind HTTPS proxy
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(express.json({ limit: '100kb' }));

  app.use(
    session({
      name: 'hader.sid',
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        ttl: 24 * 60 * 60
      }),
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        maxAge: 24 * 60 * 60 * 1000
      }
    })
  );

  // Public and Administrative API Routes
  app.use(['/api/الفعاليات', encodeURI('/api/الفعاليات')], eventsRoutes);
  app.use(['/api/الإدارة', encodeURI('/api/الإدارة')], adminRoutes);
  app.use('/api', apiNotFoundHandler);

  // Serve static frontend files
  app.use(express.static(path.join(__dirname, 'public')));

  // Centralized error handling
  app.use(errorHandler);

  return app;
}

async function startServer() {
  validateEnv();

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('تم الاتصال بقاعدة بيانات MongoDB بنجاح');

    const app = createApp();
    const port = Number(process.env.PORT) || 3000;

    app.listen(port, () => {
      console.log(`يعمل خادم منصة حاضر على المنفذ ${port}`);
    });
  } catch (err) {
    console.error('فشل تشغيل الخادم أو الاتصال بقاعدة البيانات:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = {
  validateEnv,
  createApp,
  startServer
};
