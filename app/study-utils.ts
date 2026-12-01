
export function calculateTotalMinutes(
  records: { minutes: number }[]
): number {
  return records.reduce(
    (total, record) => total + record.minutes,
    0
  );
}
