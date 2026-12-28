"use client";

import { GetFeedbackByInterviewId } from "@/lib/actions/general.action";
import { getRandomInterviewCover } from "@/lib/utils";
import dayjs from "dayjs";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import ClientDisplayTechLogos from "./ClientDisplayTechLogos";
import { Button } from "./ui/button";

// Custom hook to handle hydration mismatch
function useHasMounted() {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return hasMounted;
}

const InterviewCard = ({
  id,
  userId,
  techstack,
  role,
  type,
  createdAt,
  currentUserId,
  company,
}: InterviewCardProps) => {
  // Check if component has mounted to avoid hydration mismatch
  const hasMounted = useHasMounted();

  // Initialize with null for SSR compatibility
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  // Initialize with false for SSR compatibility, will be set to true on client
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Only run on client-side after mounting
    if (!hasMounted) return;

    setIsLoading(true);

    const fetchFeedback = async () => {
      try {
        // Fetch feedback for the interview for the current user only
        const feedbackData = await GetFeedbackByInterviewId({
          interviewId: id,
          userId: currentUserId,
        });

        // Set the feedback data if it exists
        setFeedback(feedbackData);
      } catch (error) {
        console.error("Error fetching feedback:", error);
        setFeedback(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeedback();

    // Clean up localStorage marker if this card was just completed
    if (typeof window !== "undefined") {
      const completedInterviewId = localStorage.getItem(
        "lastCompletedInterview"
      );
      if (completedInterviewId === id) {
        localStorage.removeItem("lastCompletedInterview");
      }
    }
  }, [id, currentUserId, hasMounted]);

  const normalizedType = /mix/gi.test(type) ? "Mixed" : type;

  // Only format date on client-side to avoid hydration mismatch
  const formattedDate = hasMounted
    ? dayjs(feedback?.createdAt || createdAt || Date.now()).format("MMM D,YYYY")
    : "Loading...";
  return (
    <div className="card-border w-[360px] max-sm:w-full min-h-96 transform hover:scale-[1.03] transition-transform">
      <div className="card-interview">
        <div>
          <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-[#fdd935] border-b-4 border-l-4 border-black">
            <p className="badge-text text-black font-bold">{normalizedType}</p>
          </div>
          <div className="flex justify-center">
            <div className="relative">
              <Image
                src={getRandomInterviewCover()}
                alt="cover-image"
                width={100}
                height={100}
                className="rounded-full object-fit size-[100px] border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]"
              />
              {company ? (
                <div className="absolute -bottom-2 -right-2 bg-[#fdd935] text-black rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold border-2 border-black">
                  Co.
                </div>
              ) : (
                <div className="absolute -bottom-2 -right-2 bg-black text-[#fdd935] rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold border-2 border-[#fdd935]">
                  *
                </div>
              )}
            </div>
            {hasMounted && feedback && (
              <div className="absolute -top-2 -right-2 bg-[#fdd935] text-black rounded-full w-8 h-8 flex items-center justify-center font-bold border-4 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]">
                ✓
              </div>
            )}
          </div>
          <h3 className="mt-5 capitalize text-[#FDD935] text-center text-2xl">
            {role} Developer
          </h3>
          {company && (
            <p className="text-[#FDD935] text-center text-sm mt-1">
              at {company}
            </p>
          )}
          <div className="flex flex-row gap-5 mt-3 justify-center">
            <div className="flex flex-row gap-2 items-center">
              <Image
                src="/calendar.svg"
                alt="calendar"
                width={24}
                height={24}
                className={hasMounted ? "animate-bounce" : ""}
              />
              <p className="text-[#FDD935] font-bold">{formattedDate}</p>
            </div>
            <div className="flex flex-row gap-2 items-center">
              <Image
                src="/star.svg"
                alt="star"
                width={24}
                height={24}
                className={hasMounted ? "animate-bounce" : ""}
              />
              <p className="text-[#FDD935] font-bold">
                {feedback?.totalScore || "???"}
                {feedback?.totalScore ? "/100" : ""}
              </p>
            </div>
          </div>
          <div className="bg-black border-2 border-[#fdd935] rounded-lg p-3 mt-5">
            <p className="line-clamp-2 text-[#FDD935] text-center text-sm">
              {feedback?.finalAssessment ||
                "Take this interview to test your skills! 🐝"}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-4 items-center mt-4">
          <div className="flex justify-center">
            <ClientDisplayTechLogos techStack={techstack} />
          </div>
          <Button className="btn-secondary w-full text-center py-3">
            <Link
              href={feedback ? `/interview/${id}/feedback` : `/interview/${id}`}
              className="w-full text-center text-[#FDD935]"
            >
              {/* Use hasMounted to avoid hydration mismatch */}
              {hasMounted && isLoading
                ? "Loading..."
                : feedback
                ? "Check Feedback! 🍯"
                : "Take Interview! 🐝"}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InterviewCard;
