import Link from "next/link";
import OtpVerifierForm from "@/components/auth/OtpVerifierForm";

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { email } = await searchParams;
  const emailAddress = Array.isArray(email) ? email[0] : email;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
      <div className="w-full max-w-md">
        {emailAddress ? (
          <OtpVerifierForm email={emailAddress} />
        ) : (
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">
              OTP verification
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              No email provided. Please register first to receive an OTP.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Go to register
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}