"use client";

import { uploadAvatarToStorage } from "@/lib/imgbbStorage";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface ChangeAvatarButtonProps {
  userId: string;
  onAvatarChange?: (newAvatarUrl: string) => void;
}

export default function ChangeAvatarButton({
  userId,
  onAvatarChange,
}: ChangeAvatarButtonProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      toast.loading("Uploading avatar...");

      // Upload to ImgBB
      const imageUrl = await uploadAvatarToStorage(file, userId);

      // Update the database
      const response = await fetch("/api/user/update-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: imageUrl }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update profile");
      }

      setIsUploading(false);
      toast.success("Avatar updated successfully!");

      // Call the callback if provided
      if (onAvatarChange) {
        onAvatarChange(imageUrl);
      } else {
        // If no callback, reload the page to show the new avatar
        window.location.reload();
      }

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setIsUploading(false);
      toast.error("Failed to update avatar");
      console.error("Avatar update error:", error);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        disabled={isUploading}
        className="px-4 py-2 bg-dark-400 text-white rounded-md hover:bg-dark-500 transition disabled:opacity-50"
      >
        {isUploading ? "Uploading..." : "Change Avatar"}
      </button>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        disabled={isUploading}
      />
    </>
  );
}
