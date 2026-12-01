
import { calculateTotalMinutes } from "./study-utils";

test("学習時間の合計を正しく計算できる", () => {
  const records = [
    { minutes: 60 },
    { minutes: 30 },
    { minutes: 20 }
  ];

  const result = calculateTotalMinutes(records);

  expect(result).toBe(110);
});

test("学習記録がない場合は0を返す", () => {
  const records: { minutes: number }[] = [];

  const result = calculateTotalMinutes(records);

  expect(result).toBe(0);
});
