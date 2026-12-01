
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";

// 每次测试之前清空以前的数据
beforeEach(() => {
  localStorage.clear();
});

// 每次测试结束后恢复被模拟的函数
afterEach(() => {
  jest.restoreAllMocks();
});

// 测试1：初始画面
test("初期画面が正しく表示される", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", {
      name: "学習記録アプリ"
    })
  ).toBeInTheDocument();

  expect(
    screen.getByText("記録件数：0件")
  ).toBeInTheDocument();
});

// 测试2：添加学习记录
test("学習記録を追加できる", async () => {
  const user = userEvent.setup();

  render(<Home />);

  await user.click(
    screen.getByRole("button", {
      name: "学習記録を追加"
    })
  );

  await user.selectOptions(
    screen.getByLabelText("科目"),
    "日本語"
  );

  await user.type(
    screen.getByLabelText("学習時間（分）"),
    "60"
  );

  await user.click(
    screen.getByRole("button", {
      name: "保存"
    })
  );

  expect(
    screen.getByRole("heading", {
      name: "日本語"
    })
  ).toBeInTheDocument();

  expect(
    screen.getByText("記録件数：1件")
  ).toBeInTheDocument();
});

// 测试3：显示总学习时间
test("合計勉強時間が正しく表示される", () => {
  localStorage.setItem(
    "studyRecords",
    JSON.stringify([
      {
        id: 1,
        subject: "日本語",
        minutes: 60,
        memo: "",
        date: "2026/12/1"
      },
      {
        id: 2,
        subject: "Java",
        minutes: 30,
        memo: "",
        date: "2026/12/1"
      }
    ])
  );

  render(<Home />);

  expect(
    screen.getByText("90分")
  ).toBeInTheDocument();

  expect(
    screen.getByText("記録件数：2件")
  ).toBeInTheDocument();
});

// 测试4：删除学习记录
test("学習記録を削除できる", async () => {
  const user = userEvent.setup();

  localStorage.setItem(
    "studyRecords",
    JSON.stringify([
      {
        id: 1,
        subject: "Java",
        minutes: 30,
        memo: "",
        date: "2026/12/1"
      }
    ])
  );

  jest.spyOn(window, "confirm")
    .mockReturnValue(true);

  render(<Home />);

  await user.click(
    screen.getByRole("button", {
      name: "削除"
    })
  );

  expect(
    screen.getByText("記録件数：0件")
  ).toBeInTheDocument();

  expect(
    screen.queryByRole("heading", {
      name: "Java"
    })
  ).not.toBeInTheDocument();
});

// 测试5：不允许输入0分钟
test("無効な学習時間を登録できない", async () => {
  const user = userEvent.setup();

  render(<Home />);

  await user.click(
    screen.getByRole("button", {
      name: "学習記録を追加"
    })
  );

  const input = screen.getByLabelText(
    "学習時間（分）"
  );

  await user.type(input, "0");

  expect(input).toBeInvalid();

  await user.click(
    screen.getByRole("button", {
      name: "保存"
    })
  );

  expect(
    screen.getByText("記録件数：0件")
  ).toBeInTheDocument();
});
