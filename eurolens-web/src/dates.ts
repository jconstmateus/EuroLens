// Dates used by more than one page, always as text in the format the API expects (yyyy-MM-dd)

export const today = () => new Date().toISOString().slice(0, 10);        // "2026-12-26", the format the API expects

// Get the previous date with the months specified
export function monthsBefore(day: string, months: number) {
    const date = new Date(day);
    date.setUTCMonth(date.getUTCMonth() - months);
    return date.toISOString().slice(0, 10);
}
