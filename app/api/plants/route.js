import { setDefaultResultOrder } from 'dns';
setDefaultResultOrder('ipv4first');

import { MongoClient, ObjectId } from 'mongodb';
import { NextResponse } from 'next/server';

const uri = process.env.MONGODB_URI;

// 1. שליפת כל הצמחים
export async function GET() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('happy_plants');
    const plants = await db.collection('plants').find({}).toArray();
    return NextResponse.json({ success: true, data: plants });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}

// 2. שמירת צמח חדש (מאתחל מערך היסטוריה עם תאריך היצירה)
export async function POST(request) {
  const client = new MongoClient(uri);
  try {
    const body = await request.json();
    await client.connect();
    const db = client.db('happy_plants');
    
    const result = await db.collection('plants').insertOne({
      name: body.name,
      wateringFrequency: Number(body.wateringFrequency),
      imageUrl: body.imageUrl || '',
      wateringHistory: [new Date()], // השקיה ראשונה מוגדרת אוטומטית כזמן היצירה
      createdAt: new Date()
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}

// 3. עדכון צמח (הוספת השקיה להיסטוריה או עריכת פרטים)
export async function PATCH(request) {
  const client = new MongoClient(uri);
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing plant ID' }, { status: 400 });
  }

  try {
    let body = {};
    const text = await request.text();
    if (text) body = JSON.parse(text);

    await client.connect();
    const db = client.db('happy_plants');
    
    if (body.name) {
      // עריכת פרטי צמח רגילה
      await db.collection('plants').updateOne(
        { _id: new ObjectId(id) },
        { 
          $set: {
            name: body.name,
            wateringFrequency: Number(body.wateringFrequency),
            imageUrl: body.imageUrl || ''
          }
        }
      );
    } else {
      // לחיצה על "השקיתי" - דוחף תאריך חדש לראש מערך ההיסטוריה
      await db.collection('plants').updateOne(
        { _id: new ObjectId(id) },
        { 
          $push: { 
            wateringHistory: { 
              $each: [new Date()], 
              $position: 0 
            } 
          } 
        }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}

// 4. מחיקת צמח
export async function DELETE(request) {
  const client = new MongoClient(uri);
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing plant ID' }, { status: 400 });
  }

  try {
    await client.connect();
    const db = client.db('happy_plants');
    await db.collection('plants').deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  } finally {
    await client.close();
  }
}