import RequireAuth from "@/components/auth/RequireAuth";

export default function HomeGroupLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RequireAuth redirectTo="/login">{children}</RequireAuth>;
}