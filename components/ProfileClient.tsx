"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import AvatarUploader from "./AvatarUploader";

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface ProfileClientProps {
  user: User;
}

export default function ProfileClient({ user }: ProfileClientProps) {
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(
    user.avatarUrl
  );

  // Determine avatar type for display
  const getAvatarType = (url: string) => {
    if (url.startsWith("data:")) return "Base64";
    if (url.includes("imgbb.com")) return "ImgBB";
    if (url.startsWith("/")) return "Local File";
    return "External URL";
  };

  const handleAvatarChange = async (newAvatarUrl: string) => {
    setAvatarUrl(newAvatarUrl);

    // Update the user profile in the database
    try {
      const response = await fetch("/api/user/update-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: newAvatarUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update profile");
      }

      toast.success("Avatar updated in your profile!");
    } catch (error) {
      console.error("Failed to update user profile:", error);
      toast.error(
        "Changes saved locally but failed to update profile in database"
      );
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center md:text-left">
          Your Profile
        </h1>

        {/* Main Profile Card */}
        <div className="bg-dark-300 p-8 rounded-xl shadow-lg mb-8">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* Avatar Section with Uploader */}
            <AvatarUploader
              currentAvatarUrl={avatarUrl}
              userName={user.name}
              userId={user.id}
              onAvatarChange={handleAvatarChange}
            />

            {/* User Info Section */}
            <div className="flex-1">
              <h2 className="text-2xl font-semibold mb-2">{user.name}</h2>
              <p className="text-gray-400 mb-4">{user.email}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-dark-400 p-4 rounded-lg">
                  <h3 className="text-md font-medium mb-2 text-gray-300">
                    Account Info
                  </h3>
                  <p className="text-sm text-gray-400">
                    User ID: {user.id.substring(0, 8)}...
                  </p>
                  <p className="text-sm text-gray-400">
                    Member since: {new Date().toLocaleDateString()}
                  </p>
                </div>

                <div className="bg-dark-400 p-4 rounded-lg">
                  <h3 className="text-md font-medium mb-2 text-gray-300">
                    Preferences
                  </h3>
                  <p className="text-sm text-gray-400">Language: English</p>
                  <p className="text-sm text-gray-400">Theme: Dark</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/interview"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                  Start Interview
                </Link>
                <button className="px-4 py-2 bg-dark-400 text-white rounded-md hover:bg-dark-500 transition">
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Details Card (Collapsed by Default) */}
        <details className="bg-dark-300 p-6 rounded-xl shadow-lg">
          <summary className="text-lg font-medium cursor-pointer">
            Technical Details
          </summary>
          <div className="mt-4 p-4 bg-dark-400 rounded-lg">
            <ul className="space-y-3 text-sm">
              <li>
                <strong>User ID:</strong> {user.id}
              </li>
              <li>
                <strong>Has Avatar:</strong> {avatarUrl ? "Yes" : "No"}
              </li>
              {avatarUrl && (
                <>
                  <li>
                    <strong>Avatar Type:</strong> {getAvatarType(avatarUrl)}
                  </li>
                  {avatarUrl.includes("imgbb.com") && (
                    <li className="text-green-500 font-semibold">
                      Using high-quality ImgBB hosted image!
                    </li>
                  )}
                  <li>
                    <strong>Avatar URL:</strong>{" "}
                    <span className="text-xs break-all">
                      {avatarUrl.startsWith("data:")
                        ? avatarUrl.substring(0, 50) + "..."
                        : avatarUrl}
                    </span>
                  </li>
                </>
              )}
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
}
