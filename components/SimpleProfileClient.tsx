"use client";

import Avatar from "./Avatar";

interface ProfileClientProps {
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

export default function SimpleProfileClient({ user }: ProfileClientProps) {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Your Profile</h1>

      <div className="bg-dark-300 p-6 rounded-lg">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <Avatar avatarUrl={user.avatarUrl} name={user.name} />

          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-gray-400">{user.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
