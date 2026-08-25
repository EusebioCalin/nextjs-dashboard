"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { signUp, type ActionState } from "@/app/lib/actions";
import Link from "next/link";
import {
  UserIcon,
  AtSymbolIcon,
  KeyIcon,
  ArrowRightIcon,
  CheckIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

export default function SignUpForm() {
  const [state, formAction] = useActionState<ActionState | undefined, FormData>(
    signUp,
    {} as ActionState,
  );

  const [password, setPassword] = useState("");
  // 1. Evaluate Password Criteria
  const requirements = [
    { label: "At least 6 characters", met: password.length >= 6 },
    { label: "One uppercase letter (A-Z)", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", met: /[a-z]/.test(password) },
    { label: "One number (0-9)", met: /[0-9]/.test(password) },
    {
      label: "One special character (!@#$%...)",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const score = requirements.filter((req) => req.met).length;

  const getStrengthConfig = () => {
    if (password.length === 0)
      return { label: "", color: "bg-gray-200", width: "w-0" };
    switch (score) {
      case 1:
      case 2:
        return { label: "Weak", color: "bg-red-500", width: "w-1/3" };
      case 3:
      case 4:
        return { label: "Medium", color: "bg-yellow-500", width: "w-2/3" };
      case 5:
        return { label: "Strong", color: "bg-green-500", width: "w-full" };
      default:
        return { label: "Very Weak", color: "bg-red-500", width: "w-12" };
    }
  };

  const strength = getStrengthConfig();

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex-1 rounded-lg bg-gray-50 px-6 pb-4 pt-8">
        <h1 className="mb-3 text-2xl font-bold">Create an account</h1>

        {state?.message && !state?.errors && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-500">
            {state.message}
          </div>
        )}

        <div className="w-full">
          {/* Name Field */}
          <div>
            <label
              className="mb-3 mt-5 block text-xs font-medium text-gray-900"
              htmlFor="name"
            >
              Full Name
            </label>
            <div className="relative">
              <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
                id="name"
                type="text"
                name="name"
                defaultValue={state?.fields?.name ?? ""} // 👈 Preserves typed name
                placeholder="Enter your name"
                required
              />
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>
            {state?.errors?.name && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.name[0]}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div className="mt-4">
            <label
              className="mb-3 block text-xs font-medium text-gray-900"
              htmlFor="email"
            >
              Email Address
            </label>
            <div className="relative">
              <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
                id="email"
                type="email"
                name="email"
                defaultValue={state?.fields?.email ?? ""} // 👈 Preserves typed email
                placeholder="Enter your email address"
                required
              />
              <AtSymbolIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>
            {state?.errors?.email && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.email[0]}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="mt-4">
            <label
              className="mb-3 block text-xs font-medium text-gray-900"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative">
              <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
                id="password"
                type="password"
                name="password"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password"
                required
                minLength={6}
              />
              <KeyIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>

            {/* Strength Bar */}
            {/* Smooth Collapsible Wrapper */}
            <div
              className={`grid transition-all duration-300 ease-in-out ${
                password.length > 0
                  ? "grid-rows-[1fr] opacity-100 mt-3"
                  : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
              }`}
            >
              <div className="overflow-hidden space-y-3">
                {/* Strength Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">Strength:</span>
                    <span className="font-semibold">{strength.label}</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strength.color} ${strength.width} transition-all duration-300`}
                    />
                  </div>
                </div>

                {/* Requirement Checklist */}
                <ul className="space-y-1 text-xs text-gray-600">
                  {requirements.map((req, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      {req.met ? (
                        <CheckIcon className="h-4 w-4 text-green-600 transition-colors" />
                      ) : (
                        <XMarkIcon className="h-4 w-4 text-gray-400 transition-colors" />
                      )}
                      <span
                        className={`transition-colors ${
                          req.met
                            ? "text-green-700 font-medium"
                            : "text-gray-500"
                        }`}
                      >
                        {req.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {state?.errors?.password && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.password[0]}
              </p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="mt-4">
            <label
              className="mb-3 block text-xs font-medium text-gray-900"
              htmlFor="confirmPassword"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                placeholder="Confirm password"
                required
                minLength={6}
              />
              <KeyIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>
            {state?.errors?.confirmPassword && (
              <p className="mt-1 text-xs text-red-500">
                {state.errors.confirmPassword[0]}
              </p>
            )}
          </div>
        </div>

        <SubmitButton />

        <div className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Log in
          </Link>
        </div>
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      className="mt-6 flex h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50"
      aria-disabled={pending}
      disabled={pending}
    >
      {pending ? "Creating account..." : "Create account"}
      <ArrowRightIcon className="ml-auto h-5 w-5 text-gray-50" />
    </button>
  );
}
