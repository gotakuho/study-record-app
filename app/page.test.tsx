
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./page";

// 画面遷移のモック
const mockRouter = {
  replace: jest.fn(),
};

jest.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
}));

// Supabaseのモック
const mockAuth = jest.fn();
const mockSignOut = jest.fn();
const mockFrom = jest.fn();

jest.mock("./supabase", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (...args: unknown[]) =>
        mockAuth(...args),
      signOut: (...args: unknown[]) =>
        mockSignOut(...args),
    },
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

// データベース操作のモック
const mockQuery = {
  select: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  delete: jest.fn().mockReturnThis(),
  order: jest.fn(),
  single: jest.fn(),
};

// テスト用の学習記録
const sampleRecord = {
  id: 1,
  subject: "日本語",
  minutes: 60,
  memo: "文法の復習",
  created_at: "2026-12-15T00:00:00Z",
};

type TestSession = {
  user: { id: string };
} | null;

// テストの初期設定
beforeEach(() => {
  jest.clearAllMocks();

  mockAuth.mockImplementation(
    (
      callback: (
        event: string,
        session: TestSession
      ) => void
    ) => {
      callback("INITIAL_SESSION", {
        user: { id: "test-user" },
      });

      return {
        data: {
          subscription: {
            unsubscribe: jest.fn(),
          },
        },
      };
    }
  );

  mockFrom.mockReturnValue(mockQuery);

  mockQuery.order.mockReset().mockResolvedValue({
    data: [],
    error: null,
  });

  mockQuery.single.mockReset().mockResolvedValue({
    data: sampleRecord,
    error: null,
  });

  mockSignOut.mockResolvedValue({
    error: null,
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

// テスト1：初期画面
test("初期画面が正しく表示される", async () => {
  render(<Home />);

  expect(
    await screen.findByRole("heading", {
      name: "学習記録アプリ",
    })
  ).toBeInTheDocument();

  expect(
    screen.getByText("記録件数：0件")
  ).toBeInTheDocument();
});

// テスト2：学習記録の追加
test("学習記録を追加できる", async () => {
  const user = userEvent.setup();

  render(<Home />);

  await user.click(
    await screen.findByRole("button", {
      name: "学習記録を追加",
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

  await user.type(
    screen.getByLabelText("メモ"),
    "文法の復習"
  );

  await user.click(
    screen.getByRole("button", {
      name: "保存",
    })
  );

  expect(
    await screen.findByRole("heading", {
      name: "日本語",
    })
  ).toBeInTheDocument();

  expect(mockQuery.insert).toHaveBeenCalledWith({
    user_id: "test-user",
    subject: "日本語",
    minutes: 60,
    memo: "文法の復習",
  });

  expect(
    screen.getByText("記録件数：1件")
  ).toBeInTheDocument();
});

// テスト3：合計時間
test("合計勉強時間を正しく表示できる", async () => {
  mockQuery.order.mockResolvedValue({
    data: [
      sampleRecord,
      {
        ...sampleRecord,
        id: 2,
        subject: "Java",
        minutes: 30,
      },
    ],
    error: null,
  });

  render(<Home />);

  expect(
    await screen.findByText("90分")
  ).toBeInTheDocument();

  expect(
    screen.getByText("記録件数：2件")
  ).toBeInTheDocument();
});

// テスト4：記録の削除
test("学習記録を削除できる", async () => {
  const user = userEvent.setup();

  mockQuery.order.mockResolvedValue({
    data: [sampleRecord],
    error: null,
  });

  jest.spyOn(window, "confirm")
    .mockReturnValue(true);

  render(<Home />);

  await user.click(
    await screen.findByRole("button", {
      name: "削除",
    })
  );

  expect(
    await screen.findByText("記録件数：0件")
  ).toBeInTheDocument();

  expect(mockQuery.delete).toHaveBeenCalled();
});

// テスト5：入力チェック
test("0分の学習記録を登録できない", async () => {
  const user = userEvent.setup();

  render(<Home />);

  await user.click(
    await screen.findByRole("button", {
      name: "学習記録を追加",
    })
  );

  const input = screen.getByLabelText(
    "学習時間（分）"
  );

  await user.type(input, "0");

  expect(input).toBeInvalid();

  await user.click(
    screen.getByRole("button", {
      name: "保存",
    })
  );

  expect(mockQuery.insert).not.toHaveBeenCalled();
});

// テスト6：未ログイン
test("未ログインの場合はログイン画面へ移動する", () => {
  mockAuth.mockImplementation(
    (
      callback: (
        event: string,
        session: TestSession
      ) => void
    ) => {
      callback("INITIAL_SESSION", null);

      return {
        data: {
          subscription: {
            unsubscribe: jest.fn(),
          },
        },
      };
    }
  );

  render(<Home />);

  expect(mockRouter.replace)
    .toHaveBeenCalledWith("/login");
});

// テスト7：ログアウト
test("ログアウト処理を実行できる", async () => {
  const user = userEvent.setup();

  render(<Home />);

  await user.click(
    await screen.findByRole("button", {
      name: "ログアウト",
    })
  );

  expect(mockSignOut).toHaveBeenCalledWith({
    scope: "local",
  });
});
