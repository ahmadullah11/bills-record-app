export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Gulfam Bills & Expense Tracker";

export const PROJECTS = [
  "Project Gulfam",
  "M01-A Mine",
  "Site Rawalpindi",
  "Head Office",
] as const;

export const HEADS = [
  "Labour Cost",
  "Material & Explosives",
  "Manager Salary",
  "Transport",
  "Food",
  "Fuel & Diesel",
  "Equipment & Machinery",
  "Consultancy",
  "Utilities",
  "Miscellaneous",
] as const;

export const TRANSACTION_TYPES = [
  "Cash",
  "Bank",
  "Cheque",
  "Online Transfer",
  "Credit",
] as const;

export const HEAD_COLORS: Record<string, string> = {
  "Labour Cost": "#d9a441",
  "Material & Explosives": "#b3771f",
  "Manager Salary": "#16324e",
  "Transport": "#3f6b8f",
  Food: "#7a9a4d",
  "Fuel & Diesel": "#a4552f",
  "Equipment & Machinery": "#5b5bd6",
  Consultancy: "#0f766e",
  Utilities: "#64748b",
  Miscellaneous: "#94a3b8",
};
