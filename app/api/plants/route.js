import { ObjectId } from 'mongodb';
import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

// עוזר: מחזיר את אוסף הצמחים דרך החיבור המשותף (בלי להתחבר מחדש בכל בקשה)
async function getPlantsCollection() {
  const client = await clientPromise;
  return client.db('happy_plants').collection('plants');
}

// 1. שליפת כל הצמחים
export async function GET() {
  try {
    const plants = await (await getPlantsCollection()).find({}).toArray();
    return NextResponse.json({ success: true, data: plants });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 2. שמירת צמח חדש (מאתחל מערך היסטוריה עם תאריך היצירה)
export async function POST(request) {
  try {
    const body = await request.json();
    const collection = await getPlantsCollection();

    const result = await collection.insertOne({
      name: body.name,
      wateringFrequency: Number(body.wateringFrequency),
      imageUrl: body.imageUrl || '',
      wateringHistory: [new Date()], // השקיה ראשונה מוגדרת אוטומטית כזמן היצירה
      createdAt: new Date()
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 3. עדכון צמח (הוספת השקיה להיסטוריה או עריכת פרטים)
export async function PATCH(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing plant ID' }, { status: 400 });
  }

  try {
    let body = {};
    const text = await request.text();
    if (text) body = JSON.parse(text);

    const collection = await getPlantsCollection();

    if (body.name) {
      // עריכת פרטי צמח רגילה
      await collection.updateOne(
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
      await collection.updateOne(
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
  }
}

// 4. מחיקת צמח
export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ success: false, error: 'Missing plant ID' }, { status: 400 });
  }

  try {
    const collection = await getPlantsCollection();
    await collection.deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}