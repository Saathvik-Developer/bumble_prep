"use client";

import { storage } from "@/firebase/client";
import { getDownloadURL, ref, uploadBytes } from "@firebase/storage";
import { nanoid } from "nanoid";

/**
 * Optimizes an image before uploading to reduce size while maintaining quality
 */
export const optimizeImage = async (
  file: File,
  maxWidth = 400,
  maxHeight = 400
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;

      img.onload = () => {
        // Calculate new dimensions while maintaining aspect ratio
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        // Round dimensions to integers
        width = Math.round(width);
        height = Math.round(height);

        // Create canvas for resizing
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        // Draw image with high quality
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, width, height);
        }

        // Convert to blob with high quality
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to create blob"));
              return;
            }

            // Create a new File object from the blob
            const optimizedFile = new File([blob], file.name, {
              type: "image/jpeg", // Convert to JPEG for better compression
              lastModified: Date.now(),
            });

            resolve(optimizedFile);
          },
          "image/jpeg", // Use JPEG for better compression
          0.9 // High quality
        );
      };

      img.onerror = () => reject(new Error("Failed to load image"));
    };

    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

/**
 * Uploads an avatar image to Firebase Storage and returns the download URL
 */
export const uploadAvatarToStorage = async (
  file: File,
  userId: string
): Promise<string> => {
  try {
    // First optimize the image
    const optimizedFile = await optimizeImage(file);

    // Create a unique filename with user ID to avoid conflicts and enable overwriting
    const filename = `avatars/${userId}_${nanoid(6)}.jpg`;
    const storageRef = ref(storage, filename);

    // Set metadata to help with CORS
    const metadata = {
      contentType: "image/jpeg",
      customMetadata: {
        origin: window.location.origin,
      },
    };

    // Upload the file with metadata
    await uploadBytes(storageRef, optimizedFile, metadata);

    try {
      // Get the download URL
      const downloadURL = await getDownloadURL(storageRef);

      // Test if the URL is accessible (optional, can be removed if causing issues)
      try {
        const testRequest = new Request(downloadURL, {
          method: "HEAD",
          mode: "no-cors",
        });
        await fetch(testRequest);
      } catch (fetchError) {
        console.warn("URL might have CORS issues, but proceeding anyway");
      }

      return downloadURL;
    } catch (urlError) {
      console.error("Error getting download URL:", urlError);

      // If we can't get the download URL due to CORS, create a base64 version as fallback
      const base64 = await convertToBase64(optimizedFile);
      return base64;
    }
  } catch (error) {
    console.error("Error uploading to Firebase Storage:", error);
    throw error;
  }
};

/**
 * Helper function to convert a file to base64 as a fallback
 */
const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};
