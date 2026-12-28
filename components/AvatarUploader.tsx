"use client";

import { uploadAvatarToStorage } from "@/lib/imgbbStorage";
import { useRef, useState } from "react";
import { toast } from "sonner";
import Avatar from "./Avatar";

interface AvatarUploaderProps {
  currentAvatarUrl?: string;
  userName: string;
  userId: string;
  onAvatarChange: (newAvatarUrl: string) => void;
}

export default function AvatarUploader({
  currentAvatarUrl,
  userName,
  userId,
  onAvatarChange,
}: AvatarUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreviewUrl(result);
    };
    reader.readAsDataURL(file);

    // Upload to ImgBB
    try {
      setIsUploading(true);
      toast.loading("Uploading avatar...");

      const imageUrl = await uploadAvatarToStorage(file, userId);

      setIsUploading(false);
      toast.success("Avatar updated successfully!");

      // Call the callback with the new URL
      onAvatarChange(imageUrl);

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setIsUploading(false);
      toast.error("Failed to upload avatar");
      console.error("Avatar upload error:", error);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative group">
        <Avatar
          avatarUrl={previewUrl || currentAvatarUrl}
          name={userName}
          size={150}
        />

        <div
          className="absolute inset-0 bg-black bg-opacity-50 rounded-full opacity-0 
                    group-hover:opacity-100 flex items-center justify-center transition-opacity
                    cursor-pointer"
          onClick={handleFileSelect}
        >
          <span className="text-white text-sm font-medium">
            {isUploading ? "Uploading..." : "Change Avatar"}
          </span>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        disabled={isUploading}
      />

      <button
        onClick={handleFileSelect}
        disabled={isUploading}
        className="mt-3 px-3 py-1 text-sm bg-dark-400 text-white rounded-md 
                  hover:bg-dark-500 transition disabled:opacity-50"
      >
        {isUploading ? "Uploading..." : "Change Avatar"}
      </button>
    </div>
  );
}
