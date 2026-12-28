import Avatar from "@/components/Avatar";
import ChangeAvatarButton from "@/components/ChangeAvatarButton";
import { getCurrentUser } from "@/lib/actions/auth.action";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  // Determine avatar type for display
  const getAvatarType = (url: string) => {
    if (url.startsWith("data:")) return "Base64";
    if (url.includes("imgbb.com")) return "ImgBB";
    if (url.startsWith("/")) return "Local File";
    return "External URL";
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
            {/* Avatar Section */}
            <div className="flex flex-col items-center">
              <Avatar
                avatarUrl={user.avatarUrl}
                name={user.name}
                size={150}
              />
              <span className="mt-3 text-sm text-gray-400">
                {user.avatarUrl ? getAvatarType(user.avatarUrl) : "Default"}{" "}
                Avatar
              </span>
            </div>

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
                <ChangeAvatarButton userId={user.id} />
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
                <strong>Has Avatar:</strong> {user.avatarUrl ? "Yes" : "No"}
              </li>
              {user.avatarUrl && (
                <>
                  <li>
                    <strong>Avatar Type:</strong>{" "}
                    {getAvatarType(user.avatarUrl)}
                  </li>
                  {user.avatarUrl.includes("imgbb.com") && (
                    <li className="text-green-500 font-semibold">
                      Using high-quality ImgBB hosted image!
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
}

