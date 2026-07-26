"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/error-message";
import { loginWithGoogle } from "@/services/auth.service";

type GoogleAuthButtonProps = {
  redirectTo: string;
  text: "signin_with" | "signup_with";
};

export default function GoogleAuthButton({ redirectTo, text }: GoogleAuthButtonProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setSession = useAuth((state) => state.setSession);
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const authenticate = async (credential?: string) => {
    if (loading) return;
    if (!credential) {
      setError("Google tidak mengirimkan credential. Silakan coba lagi.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const result = await loginWithGoogle(credential);
      setSession(result.accessToken, result.user);
      const isAdmin = result.user.role === "SUPER_ADMIN" || result.user.role === "STORE_ADMIN";
      router.replace(isAdmin ? "/admin/dashboard" : redirectTo);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Login dengan Google gagal."));
    } finally {
      setLoading(false);
    }
  };

  if (!clientId) {
    return (
      <div>
        <button
          type="button"
          disabled
          className="flex h-12 w-full items-center justify-center rounded-xl border bg-slate-50 font-semibold text-slate-400"
        >
          Continue with Google
        </button>
        <p className="mt-2 text-sm text-red-600">Google login belum dikonfigurasi.</p>
      </div>
    );
  }

  return (
    <div>
      <div className={loading ? "pointer-events-none flex justify-center opacity-60" : "flex justify-center"}>
        <GoogleLogin
          onSuccess={(response) => void authenticate(response.credential)}
          onError={() => setError("Login dengan Google gagal. Silakan coba lagi.")}
          text={text}
          theme="outline"
          shape="rectangular"
          size="large"
        />
      </div>
      {loading && <p className="mt-2 text-center text-sm text-slate-500">Menghubungkan akun Google...</p>}
      {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
    </div>
  );
}
