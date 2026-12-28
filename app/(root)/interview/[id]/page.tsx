import Agent from "@/components/agent";
import DisplayTechLogos from "@/components/DisplayTechLogos";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  GetFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/actions/general.action";
import { getRandomInterviewCover } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

const Page = async ({ params }: RouteParams) => {
  const user = await getCurrentUser();


  const { id } = await params;
  const interview = await getInterviewById(id);

  if (!interview) redirect("/");

  // Check if this interview has already been taken
  const feedback = await GetFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id!,
  });

  const hasCompletedInterview = !!feedback;

  return (
    <>
      <div className="flex flex-row gap-4 justify-between">
        <div className="flex flex-row gap-4 items-center">
          <div className="flex flex-row gap-4 items-center">
            <Image
              src={getRandomInterviewCover()}
              alt="interview cover"
              width={40}
              height={40}
              className="rounded-full object-cover size-[40px]"
            />
            <h3 className="capitalize">{interview.role}</h3>
          </div>
          <DisplayTechLogos techStack={interview.techstack} />
        </div>
        <p className="bg-dark-200 px-4 py-2 rounded-lg text-[#fdd935] h-fit capitalize">
          {interview.type}
        </p>
      </div>

      {hasCompletedInterview ? (
        <div className="flex flex-col items-center mt-10 gap-6">
          <div className="bg-black rounded-xl p-8 border-2 border-[#fdd935] shadow-[3px_3px_0px_0px_rgba(253,217,53,0.4)] text-center max-w-2xl">
            <h2 className="text-[#fdd935] text-2xl mb-4">
              You've already completed this interview!
            </h2>
            <p className="text-[#fdd935] mb-6">
              You can view your feedback or retake the interview if you'd like
              to improve your score.
            </p>
            <div className="flex gap-4 justify-center">
              <Button className="btn-secondary">
                <Link
                  href={`/interview/${id}/feedback`}
                  className="text-[#fdd935]"
                >
                  View Feedback
                </Link>
              </Button>
              <Button className="btn-primary" asChild>
                <Link href="/">Back to Dashboard</Link>
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <Button className="btn-secondary">
              <Link
                href="#start-interview"
                className="text-[#fdd935]"
                scroll={false}
              >
                Retake Interview Anyway
              </Link>
            </Button>
          </div>
          <div id="start-interview" className="pt-10">
            {feedback && (
              <div className="mb-6 p-4 bg-black rounded-lg border-2 border-[#fdd935]">
                <p className="text-[#fdd935] text-center">
                  Previous score:{" "}
                  <span className="font-bold">{feedback.totalScore}/100</span>
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <div id="interview-section">
        <Agent
          userName={user?.name}
          userId={user?.id}
          interviewId={id}
          type="interview"
          questions={interview.questions}
          userAvatar={user?.avatarUrl}
        />
      </div>
    </>
  );
};

export default Page;
