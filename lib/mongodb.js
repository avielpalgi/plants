import { MongoClient } from 'mongodb';
import { setDefaultResultOrder } from 'dns';
setDefaultResultOrder('ipv4first');

const uri = process.env.MONGODB_URI;
const options = {}; // נקי לחלוטין, בלי תוספות שלא הופיעו באתר

let client;
let clientPromise;

if (!uri) {
  throw new Error('Please add your Mongo URI to .env.local');
}

if (process.env.NODE_ENV === 'development') {
  // בסביבת פיתוח (dev), שומרים את החיבור על משתנה גלובלי כדי למנוע כפל חיבורים בריפרש
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // בסביבת פרודקשן (production), יוצרים חיבור רגיל ומאובטח
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// מייצאים את החיבור המשותף לכל האפליקציה
export default clientPromise;