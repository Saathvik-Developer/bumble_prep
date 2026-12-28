"use server";

import { feedbackSchema } from "@/constants";
import { db } from "@/firebase/admin";
import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
export async function getInterviewByUid(
  userId: string
): Promise<Interview[] | null> {
  // Get interviews created by the user
  const userCreatedInterviews = await db
    .collection("interviews")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .get();

  // Get all feedback documents for the current user
  const userFeedback = await db
    .collection("feedback")
    .where("userId", "==", userId)
    .get();

  // Extract interview IDs that the user has completed
  const completedInterviewIds = userFeedback.docs.map(
    (doc) => doc.data().interviewId
  );

  // If the user hasn't completed any interviews, just return the ones they created
  if (completedInterviewIds.length === 0) {
    return userCreatedInterviews.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Interview[];
  }

  // Filter out IDs of interviews the user themselves created (we already have those)
  const userCreatedIds = new Set(userCreatedInterviews.docs.map((doc) => doc.id));
  const otherCompletedIds = completedInterviewIds.filter(
    (id) => !userCreatedIds.has(id)
  );

  // Fetch only the specific completed interviews by ID using batched 'in' queries
  // Firestore 'in' queries support up to 30 items per batch
  const userCompletedInterviews: Interview[] = [];
  for (let i = 0; i < otherCompletedIds.length; i += 30) {
    const batch = otherCompletedIds.slice(i, i + 30);
    const batchResults = await db
      .collection("interviews")
      .where("__name__", "in", batch)
      .get();
    batchResults.docs.forEach((doc) => {
      userCompletedInterviews.push({
        id: doc.id,
        ...doc.data(),
      } as Interview);
    });
  }

  // Combine user-created interviews with completed interviews
  const allUserInterviews = [
    ...userCreatedInterviews.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })),
    ...userCompletedInterviews,
  ] as Interview[];

  // Sort by creation date in descending order
  allUserInterviews.sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return dateB - dateA;
  });

  return allUserInterviews;
}
export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[] | null> {
  const { userId, limit = 20 } = params;

  // First, get all interviews that are finalized
  const interviews = await db
    .collection("interviews")
    .where("finalized", "==", true)
    .get();

  // Get all feedback documents for the current user
  const userFeedback = await db
    .collection("feedback")
    .where("userId", "==", userId)
    .get();

  // Extract interview IDs that the user has already completed
  const completedInterviewIds = userFeedback.docs.map(
    (doc) => doc.data().interviewId
  );

  // Filter out interviews that:
  // 1. Were created by the current user
  // 2. Have already been completed by the current user
  const availableInterviews = interviews.docs
    .filter((doc) => {
      const data = doc.data();
      return data.userId !== userId && !completedInterviewIds.includes(doc.id);
    })
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    // Sort by createdAt in descending order
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA;
    })
    // Apply limit after filtering and sorting
    .slice(0, limit) as Interview[];

  return availableInterviews;
}
export async function getInterviewById(id: string): Promise<Interview | null> {
  const interview = await db.collection("interviews").doc(id).get();

  return interview.data() as Interview | null;
}

export async function generateFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript } = params;
  try {
    if (!transcript || !Array.isArray(transcript)) {
      throw new Error("Transcript is missing or not an array");
    }

    const formattedTranscript = transcript
      .map(
        (sentence: { role: string; content: string }) =>
          `-${sentence.role}:${sentence.content}\n`
      )
      .join("");

    const {
      object: {
        totalScore,
        categoryScores,
        finalAssessment,
        strengths,
        areasForImprovement,
      },
    } = await generateObject({
      model: google("gemini-2.0-flash-001", {
        structuredOutputs: false,
      }),
      schema: feedbackSchema,
      prompt: `
        You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.
        Transcript:
        ${formattedTranscript}

        Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
        - *Communication Skills*: Clarity, articulation, structured responses.
        - *Technical Knowledge*: Understanding of key concepts for the role.
        - *Problem-Solving*: Ability to analyze problems and propose solutions.
        - *Cultural & Role Fit*: Alignment with company values and job role.
        - *Confidence & Clarity*: Confidence in responses, engagement, and clarity.
        `,
      system:
        "You are a professional interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories",
    });

    const feedback = await db.collection("feedback").add({
      interviewId,
      userId,
      totalScore,
      categoryScores,
      areasForImprovement,
      finalAssessment,
      strengths,
      createdAt: new Date().toISOString(),
    });
    return {
      success: true,
      feedbackId: feedback.id,
    };
  } catch (e) {
    console.log("Error saving feedback", e);
    return {
      success: false,
    };
  }
}
export async function GetFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  const feedback = await db
    .collection("feedback")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .where("interviewId", "==", interviewId)
    .limit(1)
    .get();
  if (feedback.empty) return null;

  const feedbackDoc = feedback.docs[0];
  return {
    id: feedbackDoc.id,
    ...feedbackDoc.data(),
  } as Feedback;
}
