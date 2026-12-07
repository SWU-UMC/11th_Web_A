"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { AuthGate } from "@/components/auth-gate";
import { useLoginMutation } from "@/hooks/use-login-mutation";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelClass = "mb-2 block text-sm font-bold text-gray-900";
const inputWrapperClass = "relative";
const inputClass =
  "h-11 w-full rounded-lg border border-gray-200 bg-white pl-11 pr-4 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-colors focus:border-blue-600";
const iconClass =
  "pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 opacity-60";

export default function Page() {
  return (
    <AuthGate guestOnly>
      <LoginPage />
    </AuthGate>
  );
}

function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });

  const loginMutation = useLoginMutation();
  const canSubmit = EMAIL_REGEX.test(form.email.trim()) && form.password.length > 0;

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || loginMutation.isPending) return;

    loginMutation.mutate({
      email: form.email.trim(),
      password: form.password,
    });
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-96">
        <h1 className="mb-5 text-4xl font-extrabold tracking-tight text-gray-900">
          로그인
        </h1>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className={labelClass}>이메일</label>
            <div className={inputWrapperClass}>
              <Image width={20} height={20} src="/icons/mail.svg" alt="" className={iconClass} />
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>비밀번호</label>
            <div className={inputWrapperClass}>
              <Image width={20} height={20} src="/icons/lock.svg" alt="" className={iconClass} />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="비밀번호"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit || loginMutation.isPending}
            className="mt-2 h-11 w-full rounded-lg bg-blue-600 text-[15px] font-bold text-white transition-colors disabled:cursor-not-allowed"
          >
            {loginMutation.isPending ? "로그인 중" : "로그인"}
          </button>

          <p className="mt-2 text-center text-sm text-gray-500">
            처음이신가요?{" "}
            <Link href="/signup" className="font-bold text-blue-600 hover:underline">
              회원가입
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
