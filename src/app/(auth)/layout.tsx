import GoogleAuthProvider from "@/components/auth/GoogleAuthProvider";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <GoogleAuthProvider>{children}</GoogleAuthProvider>;
}
