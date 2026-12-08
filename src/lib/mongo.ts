import { MongoClient, type Db, type Collection } from "mongodb";
import type { BillDocument } from "./types";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to your .env file.");
}

const DB_NAME = (() => {
  try {
    const path = new URL(uri.replace("mongodb+srv://", "https://").replace("mongodb://", "http://")).pathname;
    const name = path.replace(/^\//, "").split("/")[0];
    return name || "expenses-tracker";
  } catch {
    return "expenses-tracker";
  }
})();

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

const clientPromise =
  global.__mongoClientPromise ??
  new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  }).connect();

if (process.env.NODE_ENV !== "production") {
  global.__mongoClientPromise = clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(DB_NAME);
}

export async function getBillsCollection(): Promise<Collection<BillDocument>> {
  const db = await getDb();
  return db.collection<BillDocument>("bills");
}
