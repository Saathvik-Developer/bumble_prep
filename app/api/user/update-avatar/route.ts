import { auth } from "@/firebase/admin";
import { getFirestore } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Get the session token from the cookies
    const sessionCookie = request.cookies.get("session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Unauthorized - No session cookie" },
        { status: 401 }
      );
    }

    // Verify the session cookie
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    const uid = decodedClaims.uid;

    if (!uid) {
      return NextResponse.json(
        { error: "Unauthorized - Invalid session" },
        { status: 401 }
      );
    }

    // Get the request body
    const { avatarUrl } = await request.json();

    if (!avatarUrl) {
      return NextResponse.json(
        { error: "Bad Request - Missing avatarUrl" },
        { status: 400 }
      );
    }

    // Update the user's avatar URL in Firestore
    const db = getFirestore();
    await db.collection("users").doc(uid).update({
      avatarUrl: avatarUrl,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      { success: true, message: "Avatar updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating avatar:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
