import React from "react";
import LogoutButton from "@/components/auth/LogoutButton";

const Home = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-xl font-semibold text-gray-900">Home</h1>
        <LogoutButton />
      </header>
      <main className="flex flex-1 items-center justify-center">
        <p className="text-gray-600">Welcome, user!</p>
      </main>
    </div>
  );
};

export default Home;