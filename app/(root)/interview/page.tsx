"use client";

import Agent from "@/components/agent";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getInterviewByUid } from "@/lib/actions/general.action";
import Link from "next/link";
import { useEffect, useState } from "react";

const Page = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userInterviews, setUserInterviews] = useState<Interview[] | null>(
    null
  );
  // No company selection state

  // Fetch user and interviews on component mount
  useEffect(() => {
    const fetchData = async () => {
      const userData = await getCurrentUser();
      setUser(userData);

      if (userData?.id) {
        const interviews = await getInterviewByUid(userData.id);
        setUserInterviews(interviews);
      }
    };

    fetchData();
  }, []);

  const hasPastInterviews = userInterviews && userInterviews.length > 0;

  return (
    <>
      <div className="mb-8">
        <h2 className="text-3xl mb-4">Generate a New Interview</h2>
        <p className="mb-6">
          Our AI will create a personalized interview based on your preferences.
          Just start the conversation and tell the AI what kind of interview
          you're looking for.
        </p>

        <div className="bg-black rounded-xl p-6 border-2 border-[#fdd935] shadow-[3px_3px_0px_0px_rgba(253,217,53,0.4)] mb-8">
          {/* Company selection removed */}

          <Agent
            userName={user?.name || ""}
            userId={user?.id}
            type="generate"
          />
        </div>
      </div>

      {hasPastInterviews && (
        <div className="mt-10">
          <h2 className="text-3xl mb-4">Your Previous Interviews</h2>
          <p className="mb-6">
            You can also revisit your previous interviews to improve your
            skills.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userInterviews?.slice(0, 3).map((interview) => (
              <div
                key={interview.id}
                className="bg-black rounded-xl p-6 border-2 border-[#fdd935] shadow-[3px_3px_0px_0px_rgba(253,217,53,0.4)]"
              >
                <h3 className="text-[#fdd935] text-xl mb-2 capitalize">
                  {interview.role} Interview
                </h3>
                <p className="text-[#fdd935] mb-4 capitalize">
                  Type: {interview.type}
                </p>
                {interview.company && (
                  <p className="text-[#fdd935] mb-4">
                    Company: {interview.company}
                  </p>
                )}
                <Button className="btn-secondary w-full">
                  <Link href={`/interview/${interview.id}`}>
                    Continue Interview
                  </Link>
                </Button>
              </div>
            ))}
          </div>

          {userInterviews && userInterviews.length > 3 && (
            <div className="mt-6 text-center">
              <Button className="btn-primary">
                <Link href="/">View All Interviews</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Page;
