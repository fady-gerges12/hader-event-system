require('dotenv').config();

const mongoose = require('mongoose');
const Event = require('./models/Event');

function daysFromNow(days, hour = 18) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const SAMPLE_EVENTS = [
  {
    name: 'ورشة عمل: أساسيات تطوير الويب الحديث',
    description:
      'ورشة عمل تطبيقية تهدف إلى تعريف المشاركين بأساسيات بناء تطبيقات الويب باستخدام HTML5 وCSS3 وJavaScript، مع أمثلة عملية خطوة بخطوة.',
    date: daysFromNow(14, 17),
    location: 'القاهرة - مركز الإبداع التكنولوجي',
    capacity: 40,
    registeredCount: 0
  },
  {
    name: 'محاضرة: هندسة واجهات برمجة التطبيقات الآمنة',
    description:
      'محاضرة تقنية متخصصة حول أفضل الممارسات في تصميم REST APIs وحماية الجلسات والتحقق من البيانات على الخادم باستخدام Node.js وExpress.',
    date: daysFromNow(25, 19),
    location: 'الرياض - قاعة الابتكار الرقمي',
    capacity: 80,
    registeredCount: 0
  },
  {
    name: 'لقاء مجتمع المطورين: بناء المنتجات الرقمية',
    description:
      'لقاء مفتوح لتبادل الخبرات بين المطورين ومصممي المنتجات الرقمية ومناقشة التحديات العملية في إطلاق المنصات التقنية.',
    date: daysFromNow(38, 18),
    location: 'أونلاين (بث مباشر)',
    capacity: 120,
    registeredCount: 0
  }
];

async function seed() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.trim() === '') {
    console.error('خطأ: متغير البيئة MONGODB_URI غير موجود في ملف .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('تم الاتصال بقاعدة البيانات لإضافة البيانات التجريبية...');

    let insertedCount = 0;
    for (const item of SAMPLE_EVENTS) {
      const exists = await Event.exists({ name: item.name });
      if (!exists) {
        await Event.create(item);
        insertedCount += 1;
      }
    }

    console.log(`تمت عملية التهيئة بنجاح: تمت إضافة ${insertedCount} فعالية جديدة.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('حدث خطأ أثناء إضافة البيانات التجريبية:', err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

seed();
