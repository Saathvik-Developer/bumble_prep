"use server";

import { auth, db } from "@/firebase/admin";
import { cookies } from "next/headers";

export async function signUp(params: SignUpParams) {
  const { uid, name, email, avatarUrl } = params;
  try {
    const userRecord = await db.collection("users").doc(uid).get();
    if (userRecord.exists) {
      return {
        success: false,
        message: "User already exists,sign in",
      };
    }


    // Make sure we have a valid avatar URL
    let finalAvatarUrl = "/user-avatar.png";

    if (avatarUrl) {
      if (avatarUrl.startsWith("data:image")) {
        // Check if the base64 string is not too large for Firestore (1MB limit)
        if (avatarUrl.length > 900000) {
          console.log("Avatar too large for Firestore, using default");
          finalAvatarUrl = "/user-avatar.png";
        } else {
          finalAvatarUrl = avatarUrl;

        }
      } else if (avatarUrl.startsWith("/")) {
        finalAvatarUrl = avatarUrl;

      } else if (avatarUrl.includes("firebasestorage")) {
        finalAvatarUrl = avatarUrl;

      }
    }

    // Store the user data in Firestore
    const userData = {
      name,
      email,
      avatarUrl: finalAvatarUrl,
    };



    await db.collection("users").doc(uid).set(userData);
    return {
      success: true,
      message: "Account created Sucessfully",
    };
  } catch (e: any) {
    console.error("Error creating the user", e);

    if (e.code === "auth/email-already-exists") {
      return {
        success: false,
        message: "This email already in use.",
      };
    }
    return {
      success: false,
      message: "Failed to create account",
    };
  }
}

export async function signIn(params: SignInParams) {
  const { email, idToken } = params;

  try {
    const UserRecord = await auth.getUserByEmail(email);
    if (!UserRecord) {
      return {
        success: false,
        message: "User does not exist.",
      };
    }
    await setSessionCookie(idToken);
  } catch (e) {
    console.log(e);

    return {
      success: false,
      message: "Failed to Login",
    };
  }
}

export async function setSessionCookie(idToken: string) {
  const cookieStore = await cookies();
  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: 60 * 60 * 24 * 7 * 1000, //6
  });
  cookieStore.set("session", sessionCookie, {
    maxAge: 60 * 60 * 24 * 7 * 1000,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "lax",
  });
}
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session")?.value;
  if (!sessionCookie) return null;

  try {
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    // console.log("Decoded User: ", decodedClaims);
    const userRecord = await db
      .collection("users")
      .doc(decodedClaims.uid)
      .get();

    if (!userRecord.exists) return null;

    const userData = userRecord.data();



    return {
      ...userData,
      id: userRecord.id,
    } as User;
  } catch (e) {
    console.log(e);
  }
}
export async function isAuthenticated() {
  const user = await getCurrentUser();
  return !!user;
}
