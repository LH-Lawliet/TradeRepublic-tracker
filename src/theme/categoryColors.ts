/**
 * A hand-picked, high-contrast color palette for our specific categories.
 * These colors are selected to look cohesive in Recharts while remaining distinct.
 */
export const CATEGORY_COLORS: Record<string, string> = {
    "Groceries": "#10b981",          // Emerald Green
    "Dining & Drinks": "#f97316",    // Vibrant Orange
    "Gas & Fuel": "#475569",         // Slate Gray
    "Taxis & Ride Shares": "#eab308",// Taxi Yellow
    "Gambling & Betting": "#7f1d1d", // Dark Red (stands out as a warning color)
    "Airlines": "#0ea5e9",           // Sky Blue
    "Car Rental": "#14b8a6",         // Teal
    "Hotels & Lodging": "#6366f1",   // Indigo
    "Transportation": "#3b82f6",     // Royal Blue
    "Utilities & Telecom": "#06b6d4",// Cyan
    "Shopping & Retail": "#ec4899",  // Pink
    "Financial Services": "#84cc16", // Lime Green
    "Personal Care": "#f43f5e",      // Rose
    "Entertainment": "#a855f7",      // Purple
    "Medical & Health": "#ef4444",   // Red
    "Education": "#d97706",          // Amber
    "Memberships & Orgs": "#1e3a8a", // Navy Blue
    "Government": "#8b5cf6",         // Violet
    "Other": "#cbd5e1",              // Light Gray
};

/** Fallback if the APIs fail / unknown category */
export const CATEGORY_FALLBACK_COLOR = "#cbd5e1";

/** Colors for non-MCC cash movement categories (deposits, fees, etc.). */
export const CASH_MOVEMENT_COLORS = {
    income: '#22c55e',
    deposit: '#10b981',
    withdrawal: '#f97316',
    fee: '#ef4444',
    otherIncome: '#38bdf8',
    otherOutflow: '#cbd5e1',
} as const;
