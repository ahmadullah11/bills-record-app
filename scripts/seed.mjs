/**
 * Seeds the Gulfam Bills & Expense Ledger (MongoDB) with the books from the
 * original paper register — every head amount equals the sum of its sub-detail lines.
 *
 * Run:  node scripts/seed.mjs
 */
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config({ path: ".env" });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

const dbName = (() => {
  try {
    const u = new URL(uri.replace("mongodb+srv://", "https://").replace("mongodb://", "http://"));
    return u.pathname.replace(/^\//, "").split("/")[0] || "expenses-tracker";
  } catch {
    return "expenses-tracker";
  }
})();

const d = (utc) => new Date(`${utc}T00:00:00.000Z`);

const bills = [
  {
    billNo: "01", date: d("2026-05-09"), details: "Visit to Rawalpindi",
    project: "Project Gulfam", head: "Transport", transactionType: "Cash",
    notes: "Machinery inspection visit — fares & food",
    items: [
      { date: d("2026-05-09"), details: "Tickets", amount: 1800, transactionType: "Cash", notes: "AC fare" },
      { date: d("2026-05-09"), details: "Taxi", amount: 2000, transactionType: "Cash", notes: "Site ↔ office" },
      { date: d("2026-05-09"), details: "Bottles", amount: 465, transactionType: "Cash", notes: "Mineral water & refreshments" },
      { date: d("2026-05-09"), details: "Food", amount: 735, transactionType: "Cash", notes: "Lunch" },
    ],
  },
  {
    billNo: "02", date: d("2026-04-18"), details: "Site Survey & Soil Testing",
    project: "Project Gulfam", head: "Consultancy", transactionType: "Bank",
    notes: "Pre-blast survey, phase B",
    items: [
      { date: d("2026-04-18"), details: "Travelling", amount: 8500, transactionType: "Bank", notes: "Team conveyance" },
      { date: d("2026-04-18"), details: "Lab Soil Testing", amount: 24000, transactionType: "Bank", notes: "Lab report #214" },
      { date: d("2026-04-18"), details: "Survey Team Allowance", amount: 10000, transactionType: "Bank", notes: "3 days on site" },
    ],
  },
  {
    billNo: "02", date: d("2026-04-02"), details: "Repair of Excavator",
    project: "M01-A Mine", head: "Equipment & Machinery", transactionType: "Bank",
    notes: "Cat 330B — hydraulic system",
    items: [
      { date: d("2026-04-02"), details: "Engine Repair", amount: 65000, transactionType: "Bank", notes: "Workshop invoice 88/26" },
      { date: d("2026-04-02"), details: "Spare Parts", amount: 28000, transactionType: "Bank", notes: "Seals, filters, hoses" },
    ],
  },
  {
    billNo: "03", date: d("2026-03-12"), details: "Labour wage",
    project: "Project Gulfam", head: "Labour Cost", transactionType: "Cash",
    notes: "Daily wage voucher",
    items: [
      { date: d("2026-03-12"), details: "Labour (3 days @ 1,666)", amount: 5000, transactionType: "Cash", notes: "Muster roll 12-Mar" },
    ],
  },
  {
    billNo: "03", date: d("2026-03-10"), details: "Food etc",
    project: "Site Rawalpindi", head: "Food", transactionType: "Cash",
    notes: "Site mess expenses",
    items: [
      { date: d("2026-03-10"), details: "Tea & Snacks", amount: 270, transactionType: "Cash", notes: "" },
      { date: d("2026-03-10"), details: "Biscuits & Drinks", amount: 200, transactionType: "Cash", notes: "" },
      { date: d("2026-03-10"), details: "Water Bottles", amount: 300, transactionType: "Cash", notes: "" },
    ],
  },
  {
    billNo: "04", date: d("2026-02-27"), details: "Expense of material for two months",
    project: "Project Gulfam", head: "Material & Explosives", transactionType: "Bank",
    notes: "January–February consumption",
    items: [
      { date: d("2026-02-27"), details: "Cement", amount: 180000, transactionType: "Bank", notes: "60 bags" },
      { date: d("2026-02-27"), details: "Steel & Sariya", amount: 150000, transactionType: "Bank", notes: "T-iron & plain bar" },
      { date: d("2026-02-27"), details: "Explosives & Detonators", amount: 107920, transactionType: "Bank", notes: "As per permit book" },
    ],
  },
  {
    billNo: "04", date: d("2026-02-10"), details: "Labour wage",
    project: "Project Gulfam", head: "Labour Cost", transactionType: "Cash",
    notes: "January + February wages",
    items: [
      { date: d("2026-02-10"), details: "Labour Jan–Feb", amount: 176000, transactionType: "Cash", notes: "Combined muster rolls" },
    ],
  },
  {
    billNo: "05", date: d("2026-01-22"), details: "Labour wage (November)",
    project: "Project Gulfam", head: "Labour Cost", transactionType: "Cash",
    notes: "November 2025 wages",
    items: [
      { date: d("2026-01-22"), details: "Labour November", amount: 185000, transactionType: "Cash", notes: "Muster roll Nov-2025" },
    ],
  },
  {
    billNo: "05", date: d("2026-01-15"), details: "Material and Explosive",
    project: "M01-A Mine", head: "Material & Explosives", transactionType: "Bank",
    notes: "Bulk purchase — blasting programme",
    items: [
      { date: d("2026-01-15"), details: "Emulsion Explosives", amount: 150000, transactionType: "Bank", notes: "500 kg" },
      { date: d("2026-01-15"), details: "Detonators", amount: 85000, transactionType: "Bank", notes: "Electronic, 250 pcs" },
      { date: d("2026-01-15"), details: "Fuse Wire & Caps", amount: 62340, transactionType: "Bank", notes: "" },
    ],
  },
  {
    billNo: "06", date: d("2026-02-20"), details: "Labour Wage (December)",
    project: "Project Gulfam", head: "Labour Cost", transactionType: "Cash",
    notes: "December 2025 wages",
    items: [
      { date: d("2026-02-20"), details: "Labour Dec Week 1", amount: 110000, transactionType: "Cash", notes: "" },
      { date: d("2026-02-20"), details: "Labour Dec Weeks 2–4", amount: 213400, transactionType: "Cash", notes: "" },
    ],
  },
  {
    billNo: "06", date: d("2026-02-15"), details: "Material Expense (December)",
    project: "Project Gulfam", head: "Material & Explosives", transactionType: "Bank",
    notes: "December consumption",
    items: [
      { date: d("2026-02-15"), details: "Cement", amount: 200000, transactionType: "Bank", notes: "70 bags" },
      { date: d("2026-02-15"), details: "Sand & Crush", amount: 96296, transactionType: "Bank", notes: "20 trolleys" },
      { date: d("2026-02-15"), details: "Shuttering & Tools", amount: 90000, transactionType: "Bank", notes: "" },
    ],
  },
  {
    billNo: "06", date: d("2026-02-08"), details: "Manager and Assistant Salary",
    project: "Head Office", head: "Manager Salary", transactionType: "Bank",
    notes: "February 2026 salaries",
    items: [
      { date: d("2026-02-08"), details: "Manager Salary Feb", amount: 25000, transactionType: "Bank", notes: "" },
      { date: d("2026-02-08"), details: "Assistant Salary Feb", amount: 15000, transactionType: "Bank", notes: "" },
    ],
  },
  {
    billNo: "07", date: d("2026-02-02"), details: "Labour Wage (January)",
    project: "Project Gulfam", head: "Labour Cost", transactionType: "Cash",
    notes: "January 2026 wages",
    items: [
      { date: d("2026-02-02"), details: "Labour Jan Weeks 1–2", amount: 80000, transactionType: "Cash", notes: "" },
      { date: d("2026-02-02"), details: "Labour Jan Weeks 3–4", amount: 76500, transactionType: "Cash", notes: "" },
    ],
  },
  {
    billNo: "07", date: d("2026-02-03"), details: "Material and other things",
    project: "Project Gulfam", head: "Material & Explosives", transactionType: "Bank",
    notes: "General store purchase",
    items: [
      { date: d("2026-02-03"), details: "Timber & Wood", amount: 120000, transactionType: "Bank", notes: "Props & supports" },
      { date: d("2026-02-03"), details: "Explosives", amount: 90000, transactionType: "Bank", notes: "" },
      { date: d("2026-02-03"), details: "Miscellaneous Material", amount: 81880, transactionType: "Bank", notes: "" },
    ],
  },
  {
    billNo: "08", date: d("2026-02-11"), details: "Material, Explosive and other things",
    project: "M01-A Mine", head: "Material & Explosives", transactionType: "Bank",
    notes: "February blasting lot",
    items: [
      { date: d("2026-02-11"), details: "Explosives", amount: 180000, transactionType: "Bank", notes: "600 kg emulsion" },
      { date: d("2026-02-11"), details: "Material Supply", amount: 120000, transactionType: "Bank", notes: "" },
      { date: d("2026-02-11"), details: "Transport of Material", amount: 49650, transactionType: "Bank", notes: "Truck hire — 2 trolleys" },
    ],
  },
  {
    billNo: "08", date: d("2026-02-01"), details: "Labour Wage",
    project: "Project Gulfam", head: "Labour Cost", transactionType: "Cash",
    notes: "February wages — first three weeks",
    items: [
      { date: d("2026-02-01"), details: "Labour Feb Week 1", amount: 70000, transactionType: "Cash", notes: "" },
      { date: d("2026-02-01"), details: "Labour Feb Week 2", amount: 70000, transactionType: "Cash", notes: "" },
      { date: d("2026-02-01"), details: "Labour Feb Week 3", amount: 73000, transactionType: "Cash", notes: "" },
    ],
  },
];

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });

try {
  await client.connect();
  const db = client.db(dbName);
  const col = db.collection("bills");

  const removed = await col.deleteMany({});
  console.log(`Removed ${removed.deletedCount} existing bills.`);

  const now = new Date();
  const docs = bills.map((b) => ({
    ...b,
    amount: b.items.reduce((s, it) => s + it.amount, 0),
    attachment: null,
    createdAt: now,
    updatedAt: now,
  }));

  const result = await col.insertMany(docs);
  console.log(`Inserted ${result.insertedCount} bills into ${dbName}.bills`);

  await col.createIndex({ date: -1 });
  await col.createIndex({ billNo: 1 });
  await col.createIndex({ head: 1 });
  await col.createIndex({ project: 1 });
  await col.createIndex({ transactionType: 1 });

  const total = docs.reduce((s, b) => s + b.amount, 0);
  console.log(`Total ledger value: Rs ${total.toLocaleString("en-US")} across ${docs.length} bills.`);
  console.log("Seed complete ✔");
} catch (err) {
  console.error("Seed failed:", err);
  process.exitCode = 1;
} finally {
  await client.close();
}
