import type { Metadata } from "next";
import AcmeLogo from "@/app/ui/acme-logo";
import LoginForm from "@/app/ui/login-form";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Login",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const { registered } = await searchParams;
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <div className="flex h-20 w-full items-end rounded-lg bg-blue-500 p-3 md:h-36">
          <div className="w-32 text-white md:w-36">
            <AcmeLogo />
          </div>
        </div>
        <Suspense
          fallback={
            <div className="text-center text-sm text-gray-500">Loading...</div>
          }
        >
          {registered && (
            <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
              Account created successfully! Please log in with your credentials.
            </div>
          )}
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
