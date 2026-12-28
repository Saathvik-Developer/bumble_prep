"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";

interface InterviewCompletedNotificationProps {
  latestInterview: Interview | null;
}

const InterviewCompletedNotification = ({
  latestInterview,
}: InterviewCompletedNotificationProps) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Auto-hide notification after 10 seconds
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed top-24 right-4 z-50 max-w-md animate-slideIn">
      <div className="bg-black rounded-xl p-6 border-2 border-[#fdd935] shadow-[3px_3px_0px_0px_rgba(253,217,53,0.4)]">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-[#fdd935] text-xl">Interview Completed! 🎉</h3>
          <button
            onClick={() => setIsVisible(false)}
            className="text-[#fdd935] hover:text-white"
          >
            ✕
          </button>
        </div>

        <p className="text-[#fdd935] mb-4">
          Your interview has been completed and feedback is now available.
        </p>

        {latestInterview && (
          <div className="flex gap-3">
            <Button className="btn-secondary flex-1">
              <Link href={`/interview/${latestInterview.id}/feedback`}>
                View Feedback
              </Link>
            </Button>
            <Button
              className="text-[#fdd935] bg-transparent hover:bg-transparent border-none shadow-none"
              onClick={() => setIsVisible(false)}
            >
              Later
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewCompletedNotification;
