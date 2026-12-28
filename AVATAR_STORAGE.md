# Avatar Storage Solution

This document explains how user avatars are stored in the application.

## Overview

User avatars are stored using ImgBB's free image hosting service. This provides a reliable, free solution without CORS issues.

## Configuration

The ImgBB API key is stored in the `.env.local` file:

```
NEXT_PUBLIC_IMGBB_API_KEY="your-api-key"
```

## How It Works

1. When a user uploads an avatar, the image is first optimized to reduce size while maintaining quality
2. The optimized image is uploaded to ImgBB using the API key
3. ImgBB returns a direct URL to the image
4. This URL is stored in the user's profile and used to display the avatar

## Implementation Details

### Image Optimization

Before uploading to ImgBB, images are:

- Resized to a maximum of 400x400 pixels
- Converted to JPEG format for better compression
- Optimized with high quality settings

### Error Handling

If the ImgBB upload fails, the system falls back to storing the image as a base64 string.

### Components

- `imgbbStorage.ts`: Handles image optimization and uploading to ImgBB
- `Avatar.tsx`: Displays avatars from various sources (ImgBB URLs, base64, default)

## Changing the API Key

If you need to change the ImgBB API key:

1. Update the `NEXT_PUBLIC_IMGBB_API_KEY` value in `.env.local`
2. Restart the development server

## Benefits of ImgBB

- **Free**: No cost for basic usage
- **No CORS Issues**: ImgBB properly handles CORS
- **No Expiration**: Images don't expire
- **Direct URLs**: Clean, direct image URLs
- **No Account Required**: Works with just an API key
