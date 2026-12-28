"use client";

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
 * Uploads an avatar image to ImgBB using their free API
 * ImgBB offers free image hosting with no account required
 */
export const uploadAvatarToStorage = async (
  file: File,
  userId: string
): Promise<string> => {
  try {
    // First optimize the image
    const optimizedFile = await optimizeImage(file);

    // Convert to base64 for ImgBB API
    const base64Image = await convertToBase64(optimizedFile);
    // Remove the data:image/jpeg;base64, prefix
    const base64Data = base64Image.split(",")[1];

    // Create FormData for the upload
    const formData = new FormData();
    formData.append("image", base64Data);

    // Upload to ImgBB (free API)
    // Using the ImgBB API key from environment variables
    // Images will be stored in your ImgBB account
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    // Check if API key is available
    if (!apiKey) {
      throw new Error(
        "ImgBB API key is missing. Please check your environment variables."
      );
    }
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error("Failed to upload to ImgBB");
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error?.message || "ImgBB upload failed");
    }

    // Return the direct image URL
    return data.data.url;
  } catch (error) {
    // Fallback to base64 if ImgBB upload fails
    try {
      return await convertToBase64(file);
    } catch (base64Error) {
      // If both ImgBB and base64 fallback fail, throw the original error
      throw error;
    }
  }
};

/**
 * Helper function to convert a file to base64
 */
const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};
