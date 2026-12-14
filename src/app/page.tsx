"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LOCALE_KEY } from "@/lib/i18n";

export default function RootRedirect() {
  const router = useRouter();

  useEffect(() => {
    let locale = "en";
    try {
      if (window.localStorage.getItem(LOCALE_KEY) === "zh") locale = "zh";
    } catch {
      // Storage may be disabled even when navigation is available.
    }
    const { search, hash } = window.location;
    const query = new URLSearchParams(search);
    const map = hash === "#atlas" || ["realm", "pin", "z"].some(key => query.has(key));
    router.replace(`/${locale}${map ? "" : "/wheel"}${search}${hash}`);
  }, [router]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="text-center">
        <p className="font-[family-name:var(--font-display-stack)] text-2xl tracking-wide">
          Myth Atlas
        </p>
        <p className="mt-6 space-x-6 text-sm text-vellum-dim">
          <Link href="/en/wheel" prefetch={false} className="underline underline-offset-4 hover:text-brass">
            English
          </Link>
          <Link href="/zh/wheel" prefetch={false} lang="zh-CN" className="underline underline-offset-4 hover:text-brass">
            中文
          </Link>
        </p>
      </div>
    </div>
  );
}
