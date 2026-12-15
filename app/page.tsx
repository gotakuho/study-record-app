
"use client";

import { calculateTotalMinutes } from "./study-utils";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase";

// 学習記録のデータ型
type StudyRecord = {
  id: number;
  subject: string;
  minutes: number;
  memo: string | null;
  created_at: string;
};

// ログイン状態の確認
export default function Home() {
  const router = useRouter();

  const [userId, setUserId] = useState<
    string | null | undefined
  >(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUserId(session?.user.id ?? null);

        // ログインしていない場合
        if (!session) {
          router.replace("/login");
        }
      }
    );

    return () => data.subscription.unsubscribe();
  }, [router]);

  if (!userId) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <p className="text-gray-600">
          ログイン状態を確認中です。
        </p>
      </main>
    );
  }

  return <StudyRecords key={userId} userId={userId} />;
}

// 学習記録画面
function StudyRecords({ userId }: { userId: string }) {
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("基本情報");
  const [minutes, setMinutes] = useState("");
  const [memo, setMemo] = useState("");
  const [records, setRecords] = useState<StudyRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);

  // データベースから学習記録を取得する
  useEffect(() => {
    let active = true;

    async function loadRecords() {
      try {
        const { data, error } = await supabase
          .from("study_records")
          .select("id, subject, minutes, memo, created_at")
          .eq("user_id", userId)
          .order("id", { ascending: false });

        if (error) {
          throw error;
        }

        if (active) {
          setRecords(data ?? []);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setLoadError("データの読み込みに失敗しました。");
        }
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    void loadRecords();

    return () => {
      active = false;
    };
  }, [userId]);

  // 合計勉強時間を計算する
  const totalMinutes = calculateTotalMinutes(records);

  // 学習記録を追加する
  async function addRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) {
      return;
    }

    const numberOfMinutes = Number(minutes);

    if (
      !Number.isInteger(numberOfMinutes) ||
      numberOfMinutes <= 0
    ) {
      alert("学習時間を正しく入力してください。");
      return;
    }

    setBusy(true);

    try {
      const { data, error } = await supabase
        .from("study_records")
        .insert({
          user_id: userId,
          subject: subject,
          minutes: numberOfMinutes,
          memo: memo,
        })
        .select("id, subject, minutes, memo, created_at")
        .single();

      if (error) {
        throw error;
      }

      setRecords((currentRecords) => [
        data,
        ...currentRecords,
      ]);

      // 入力内容をリセットする
      setSubject("基本情報");
      setMinutes("");
      setMemo("");
      setShowForm(false);
    } catch (error) {
      console.error(error);
      alert("保存に失敗しました。");
    } finally {
      setBusy(false);
    }
  }

  // 学習記録を削除する
  async function deleteRecord(id: number) {
    if (busy) {
      return;
    }

    const shouldDelete = window.confirm(
      "この記録を削除しますか？"
    );

    if (!shouldDelete) {
      return;
    }

    setBusy(true);

    try {
      const { error } = await supabase
        .from("study_records")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      setRecords((currentRecords) =>
        currentRecords.filter((record) => record.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("削除に失敗しました。");
    } finally {
      setBusy(false);
    }
  }

  // ログアウトする
  async function handleLogout() {
    setBusy(true);

    try {
      const { error } = await supabase.auth.signOut({
        scope: "local",
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error(error);
      alert("ログアウトに失敗しました。");
    } finally {
      setBusy(false);
    }
  }

  // 読み込み中の画面
  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <p className="text-gray-600">
          読み込み中です。
        </p>
      </main>
    );
  }

  // データの読み込みに失敗した場合
  if (loadError) {
    return (
      <main className="min-h-screen bg-gray-100 p-6">
        <p className="mb-4 text-red-600">
          {loadError}
        </p>

        <button
          type="button"
          onClick={handleLogout}
          disabled={busy}
          className="rounded-lg bg-gray-600 px-4 py-2 text-white"
        >
          ログアウト
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-2xl">

        {/* タイトル */}
        <header className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            学習記録アプリ
          </h1>

          <p className="text-gray-600">
            毎日の勉強時間を記録するアプリです。
          </p>

          <button
            type="button"
            onClick={handleLogout}
            disabled={busy}
            className="mt-4 rounded-lg bg-gray-600 px-4 py-2 text-white hover:bg-gray-700 disabled:opacity-50"
          >
            ログアウト
          </button>
        </header>

        {/* 合計勉強時間 */}
        <section className="mb-6 rounded-xl bg-white p-6 shadow">
          <p className="text-sm text-gray-500">
            合計勉強時間
          </p>

          <p className="mt-2 text-4xl font-bold text-blue-600">
            {totalMinutes}分
          </p>

          <p className="mt-2 text-sm text-gray-500">
            記録件数：{records.length}件
          </p>
        </section>

        {/* 記録追加ボタン */}
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
          >
            学習記録を追加
          </button>
        )}

        {/* 学習記録入力フォーム */}
        {showForm && (
          <form
            onSubmit={addRecord}
            className="mt-6 rounded-xl bg-white p-6 shadow"
          >
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              新しい学習記録
            </h2>

            {/* 科目 */}
            <div className="mb-4">
              <label
                htmlFor="subject"
                className="mb-2 block font-bold text-gray-700"
              >
                科目
              </label>

              <select
                id="subject"
                value={subject}
                onChange={(event) =>
                  setSubject(event.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900"
              >
                <option value="基本情報">
                  基本情報
                </option>

                <option value="日本語">
                  日本語
                </option>

                <option value="Java">
                  Java
                </option>

                <option value="Web制作">
                  Web制作
                </option>

                <option value="その他">
                  その他
                </option>
              </select>
            </div>

            {/* 学習時間 */}
            <div className="mb-4">
              <label
                htmlFor="minutes"
                className="mb-2 block font-bold text-gray-700"
              >
                学習時間（分）
              </label>

              <input
                id="minutes"
                type="number"
                min="1"
                step="1"
                value={minutes}
                onChange={(event) =>
                  setMinutes(event.target.value)
                }
                placeholder="例：60"
                required
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
              />
            </div>

            {/* メモ */}
            <div className="mb-5">
              <label
                htmlFor="memo"
                className="mb-2 block font-bold text-gray-700"
              >
                メモ
              </label>

              <textarea
                id="memo"
                value={memo}
                onChange={(event) =>
                  setMemo(event.target.value)
                }
                placeholder="今日勉強した内容"
                rows={4}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
              />
            </div>

            {/* 保存・キャンセル */}
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-green-600 px-5 py-3 font-bold text-white hover:bg-green-700 disabled:opacity-50"
              >
                {busy ? "保存中..." : "保存"}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setShowForm(false);
                  setMinutes("");
                  setMemo("");
                }}
                className="rounded-lg bg-gray-300 px-5 py-3 font-bold text-gray-800 hover:bg-gray-400 disabled:opacity-50"
              >
                キャンセル
              </button>
            </div>
          </form>
        )}

        {/* 学習履歴 */}
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            学習履歴
          </h2>

          {records.length === 0 ? (
            <div className="rounded-xl bg-white p-6 text-gray-500 shadow">
              まだ学習記録がありません。
            </div>
          ) : (
            <div className="space-y-4">
              {records.map((record) => (
                <article
                  key={record.id}
                  className="rounded-xl bg-white p-5 shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {record.subject}
                      </h3>

                      <p className="mt-1 text-2xl font-bold text-blue-600">
                        {record.minutes}分
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        {new Date(
                          record.created_at
                        ).toLocaleDateString("ja-JP")}
                      </p>

                      {record.memo && (
                        <p className="mt-3 whitespace-pre-wrap text-gray-700">
                          {record.memo}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        deleteRecord(record.id)
                      }
                      className="rounded-lg bg-red-100 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-200 disabled:opacity-50"
                    >
                      削除
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
