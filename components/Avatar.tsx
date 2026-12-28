"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface AvatarProps {
  avatarUrl?: string;
  name: string;
  size?: number; // Size in pixels
}

export default function Avatar({ avatarUrl, name, size = 128 }: AvatarProps) {
  // Use state to ensure client-side rendering only
  const [mounted, setMounted] = useState(false);
  // State to track image loading errors
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Reset error state when avatarUrl changes
    setHasError(false);
  }, [avatarUrl]);

  // Don't render anything until client-side to avoid hydration mismatch
  if (!mounted) {
    return (
      <div
        className="relative bg-gray-700 rounded-full"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        {/* Loading placeholder */}
      </div>
    );
  }

  // Now we're on the client, we can safely render the avatar
  if (avatarUrl && avatarUrl.startsWith("data:")) {
    // For base64 images, use img tag directly
    return (
      <div
        className="relative"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          overflow: "hidden",
          borderRadius: "50%",
          boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
        }}
      >
        <img
          src={avatarUrl}
          alt={name}
          className="object-cover"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            objectFit: "cover",
            objectPosition: "center",
          }}
          loading="eager" // Prioritize loading
        />
      </div>
    );
  } else if (!hasError && avatarUrl && avatarUrl.startsWith("http")) {
    // For cloud storage URLs (ImgBB, etc.), use img tag
    return (
      <div
        className="relative"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          overflow: "hidden",
          borderRadius: "50%",
          boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
        }}
      >
        <img
          src={avatarUrl}
          alt={name}
          className="object-cover"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            objectFit: "cover",
            objectPosition: "center",
          }}
          loading="eager" // Prioritize loading
          onError={() => setHasError(true)}
          referrerPolicy="no-referrer" // Helps with some CORS issues
        />
      </div>
    );
  } else {
    // For default avatar or if cloud URL failed, use Next.js Image component
    return (
      <div
        className="relative"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          overflow: "hidden",
          borderRadius: "50%",
          boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
        }}
      >
        <Image
          src="/user-avatar.png"
          alt={name}
          width={size * 2} // Request a larger image for better quality
          height={size * 2} // Request a larger image for better quality
          className="object-cover"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            objectFit: "cover",
            objectPosition: "center",
          }}
          quality={90} // Higher quality
          priority={true} // Prioritize loading
        />
      </div>
    );
  }
}
