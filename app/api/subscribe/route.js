import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

// שמירת מכשיר שאישר קבלת התראות
export async function POST(request) {
  try {
    const subscription = await request.json();

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json({ success: false, error: 'Invalid subscription' }, { status: 400 });
    }

    const client = await clientPromise;
    const collection = client.db('happy_plants').collection('subscriptions');

    // upsert: אם המכשיר כבר רשום, רק מעדכנים, ולא יוצרים כפילות
    await collection.updateOne(
      { endpoint: subscription.endpoint },
      { $set: { ...subscription, updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}