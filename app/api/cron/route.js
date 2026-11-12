import * as webpush from 'web-push';
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

const TIMEZONE = 'Asia/Jerusalem';

// ממיר תאריך למספר "יום" לפי שעון ישראל, כדי שההשוואה תהיה ברמת יום ולא שעה
function dayNumber(date) {
  const [y, m, d] = new Date(date)
    .toLocaleDateString('en-CA', { timeZone: TIMEZONE })
    .split('-')
    .map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}

// הכתובת הזו נקראת פעם ביום ע"י שירות cron חיצוני
export async function GET(request) {
  const { searchParams } = new URL(request.url);

  if (!process.env.CRON_SECRET || searchParams.get('secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const force = searchParams.get('force') === '1'; // לבדיקה: שולח התראה גם אם אין מה להשקות

  try {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );

    const db = (await clientPromise).db('happy_plants');
    const plants = await db.collection('plants').find({}).toArray();
    const today = dayNumber(new Date());

    const dueToday = [];
    const overdue = [];

    for (const plant of plants) {
      const frequency = Number(plant.wateringFrequency);
      const last = plant.wateringHistory && plant.wateringHistory[0];
      if (!frequency || !last) continue;

      const remaining = dayNumber(last) + frequency - today;
      if (remaining === 0) dueToday.push(plant.name);
      else if (remaining < 0) overdue.push(`${plant.name} (${Math.abs(remaining)} ימים באיחור)`);
    }

    if (!force && dueToday.length === 0 && overdue.length === 0) {
      return NextResponse.json({ success: true, sent: 0, message: 'אין צמחים להשקות היום' });
    }

    const lines = [];
    if (dueToday.length) lines.push(`להשקות היום: ${dueToday.join(', ')}`);
    if (overdue.length) lines.push(`באיחור: ${overdue.join(', ')}`);
    if (lines.length === 0) lines.push('בדיקה: ההתראות עובדות 🎉');

    const payload = JSON.stringify({ title: '🌱 זמן להשקות!', body: lines.join('\n') });

    const subscriptions = await db.collection('subscriptions').find({}).toArray();
    let sent = 0;
    let removed = 0;

    await Promise.all(
      subscriptions.map(async (sub) => {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: sub.keys },
            payload
          );
          sent++;
        } catch (err) {
          // מכשיר שביטל את ההרשמה או שהרשמתו פגה - מנקים מהמסד
          if (err.statusCode === 404 || err.statusCode === 410) {
            await db.collection('subscriptions').deleteOne({ _id: sub._id });
            removed++;
          } else {
            console.error('Push failed:', err.statusCode, err.body);
          }
        }
      })
    );

    return NextResponse.json({ success: true, sent, removed, dueToday, overdue });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}