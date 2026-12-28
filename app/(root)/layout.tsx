import { isAuthenticated } from "@/lib/actions/auth.action";
// import { redirect } from "next/dist/server/api-utils";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ReactNode } from "react";

const Rootlayout = async ({ children }: { children: ReactNode }) => {
  const isUserAuthenticated = await isAuthenticated();
  if (!isUserAuthenticated) redirect("/sign-in");
  return (
    <div className="root-layout w-full">
      <nav className="flex justify-between items-center py-5 mb-8 border-b-2 border-black">
        <Link href="/" className="flex items-center gap-4">
          <div className="bg-black rounded-full p-2 border-2 border-[#FDD935] shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]">
            <Image src="/logo.svg" alt="logo" height={56} width={56}></Image>
          </div>
          <h2 className="text-black text-3xl font-semibold">BumblePrep</h2>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/" className="btn-primary flex items-center">
            Home
          </Link>
          <Link href="/profile" className="btn-secondary flex items-center">
            Profile
          </Link>
        </div>
      </nav>
      {children}

      <footer className="mt-16 pt-8 border-t-2 border-black text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-black rounded-full p-2 border-2 border-[#FDD935] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]">
              <Image
                src="/logo.svg"
                alt="logo"
                height={24}
                width={28}
                // className="animate-pulse"
              ></Image>
            </div>
            <h3 className="text-black text-xl font-medium">BumblePrep</h3>
          </div>
          <p className="text-black text-sm">
            © 2024 BumblePrep - Buzzing with interview preparation knowledge!
          </p>
          <div className="flex gap-8 mt-2">
            <Link
              href="/"
              className="text-black hover:text-gray-800 font-medium text-sm"
            >
              Home
            </Link>
            <Link
              href="/interview"
              className="text-black hover:text-gray-800 font-medium text-sm"
            >
              Interviews
            </Link>
            <Link
              href="/profile"
              className="text-black hover:text-gray-800 font-medium text-sm"
            >
              Profile
            </Link>
            <Link
              href="/sign-in"
              className="text-black hover:text-gray-800 font-medium text-sm"
            >
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Rootlayout;
