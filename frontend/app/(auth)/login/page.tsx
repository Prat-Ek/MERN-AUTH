
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
    return (
        <div className="flex min-h-screen">
          <div className="relative justify-center flex w-1/2 flex-col  bg-linear-to-br from-indigo-600 via-purple-600 to-pink-500 p-12 text-white">
            <div className="flex justify-center items-center flex-col">
              <h1 className="text-4xl font-bold leading-tight">
                Welcome back to your
                <span className="block text-indigo-200">account</span>
              </h1>

              <p className="mt-4 max-w-md text-indigo-100">
                Sign in to manage your projects, collaborate with your team, and
                keep everything in sync — all from one place.
              </p>
            </div>
          </div>

          <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">
            <LoginForm />
          </div>
        </div>
    );
}
