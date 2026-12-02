import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import RedirectIfLoggedIn from "@/components/RedirectIfLoggedIn";

export const metadata: Metadata = { title: "登入｜AI 合約審查器" };

export default function LoginPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>
      <AuthForm mode="login" />
    </>
  );
}
