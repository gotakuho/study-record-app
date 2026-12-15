
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../supabase";

export default function LoginPage() {
  const router = useRouter();

  // メールアドレスとパスワード
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // ログイン処理
  async function handleLogin() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) {
        setMessage("ログインに失敗しました。");
      } else {
        setPassword("");
        router.replace("/");
      }
    } catch {
      setMessage("通信エラーが発生しました。");
    } finally {
      setLoading(false);
    }
  }

  // ログイン画面
  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">
        ログイン
      </h1>

      <label htmlFor="email">メールアドレス</label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border p-2 w-full mb-4 rounded"
      />

      <label htmlFor="password">パスワード</label>
      <input
        id="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border p-2 w-full mb-4 rounded"
      />

      <button
        onClick={handleLogin}
        disabled={loading || !email || !password}
        className="bg-blue-600 text-white p-2 w-full rounded"
      >
        {loading ? "ログイン中..." : "ログイン"}
      </button>

      <p className="mt-4">{message}</p>
    </main>
  );
}
