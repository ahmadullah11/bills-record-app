import { MongoClient, type Db, type Collection } from "mongodb";
import type { BillDocument } from "./types";

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

function getUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    // Thrown lazily at request time (not at module load) so `next build`
    // does not fail when env vars are only configured for the runtime.
    throw new Error("MONGODB_URI is not set. Add it to your .env file or Vercel environment variables.");
  }
  return uri;
}

function getDbName(uri: string): string {
  try {
    const path = new URL(
      uri.replace("mongodb+srv://", "https://").replace("mongodb://", "http://")
    ).pathname;
    const name = path.replace(/^\//, "").split("/")[0];
    return name || "expenses-tracker";
  } catch {
    return "expenses-tracker";
  }
}

function getClientPromise(): Promise<MongoClient> {
  const uri = getUri();
  const cached = global.__mongoClientPromise;
  if (cached) return cached;

  const clientPromise = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  }).connect();

  // Cache across hot reloads in dev and across invocations in prod.
  global.__mongoClientPromise = clientPromise;
  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(getDbName(getUri()));
}

export async function getBillsCollection(): Promise<Collection<BillDocument>> {
  const db = await getDb();
  return db.collection<BillDocument>("bills");
}
