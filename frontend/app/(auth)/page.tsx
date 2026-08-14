import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="w-full h-screen bg-linear-to-r from-blue-500 to-purple-500 flex items-center justify-center">
        <div className=" flex gap-2 ">
          <Link
            href={"/login"}
            className="flex rounded-md items-center justify-center p-3 bg-indigo-600 text-white"
          >
            Login
          </Link>
          <Link
            href={"/register"}
            className="flex rounded-md items-center justify-center p-3 bg-indigo-600 text-white"
          >
            Register
          </Link>
        </div>
      </section>
    </>
  );
}
