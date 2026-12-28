import InterviewCard from "@/components/InterviewCard";
import InterviewCompletedNotification from "@/components/InterviewCompletedNotification";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getInterviewByUid,
  getLatestInterviews,
} from "@/lib/actions/general.action";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

const page = async ({
  searchParams,
}: {
  searchParams:
    | { interviewCompleted?: string }
    | Promise<{ interviewCompleted?: string }>;
}) => {
  // Await searchParams if it's a Promise
  const resolvedParams = await searchParams;

  const user = await getCurrentUser();
  const [userInterviews, latestInterviews] = await Promise.all([
    getInterviewByUid(user?.id!),
    getLatestInterviews({ userId: user?.id! }),
  ]);

  const hasPastInterviews = userInterviews?.length > 0;
  const hasUpcomingInterviews = latestInterviews?.length > 0;
  const interviewCompleted = resolvedParams?.interviewCompleted === "true";

  return (
    <>
      {interviewCompleted && (
        <Suspense fallback={null}>
          <InterviewCompletedNotification
            latestInterview={hasPastInterviews ? userInterviews![0] : null}
          />
        </Suspense>
      )}
      <section className="card-cta relative overflow-hidden rounded-3xl">
        <div className="absolute top-0 left-0 w-full h-full bg-black opacity-90 pattern"></div>
        <div className="flex flex-col gap-6 max-w-lg relative z-10">
          <h2 className="animate-pulse text-[#FDD935] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] text-4xl">
            Buzz into Success with BumblePrep Interviews! 🐝
          </h2>
          <p className="text-lg text-[#FDD935]">
            Sweet practice on Real-World questions with honey-rich feedback! 🍯
          </p>
          <Button
            asChild
            className="btn-primary max-sm:w-full animate-bounce border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-lg py-6"
          >
            <Link href="/interview">Start Buzzing Now! 🐝</Link>
          </Button>
        </div>
        <div className="relative max-sm:hidden z-10">
          <div className="absolute -top-10 -left-10 bg-[#fdd935] text-black p-4 rounded-full transform rotate-12 border-4 border-black font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-lg">
            Let's Buzz!
          </div>
          <div className="bg-[#FDD935] rounded-full p-4 border-4 border-black shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]">
            <Image src="/robot.png" alt="robot" width={380} height={380} />
          </div>
          <div className="absolute -bottom-5 -right-5 bg-[#fdd935] text-black p-4 rounded-full transform -rotate-12 border-4 border-black font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-lg">
            I'll bee your guide!
          </div>
        </div>
      </section>
      <section className="flex flex-col gap-6 mt-12">
        <div className="flex items-center justify-center mb-4">
          <h2 className="mr-3 text-4xl">Your Hive of Interviews 🐝</h2>
          <div className="bg-black text-[#fdd935] px-4 py-2 rounded-full border-4 border-[#fdd935] font-bold transform rotate-3 shadow-[2px_2px_0px_0px_rgba(253,217,53,0.5)]">
            Past Buzzes!
          </div>
        </div>
        <div className="interviews-section">
          {hasPastInterviews ? (
            userInterviews?.map((interview) => (
              <InterviewCard
                {...interview}
                key={interview.id}
                currentUserId={user?.id}
              />
            ))
          ) : (
            <div className="bg-black rounded-xl p-8 border-4 border-[#fdd935] shadow-[5px_5px_0px_0px_rgba(253,217,53,0.5)] text-center mx-auto max-w-2xl">
              <p className="text-[#fdd935] text-xl">
                You haven&apos;t taken any interviews yet! Time to start
                buzzing! 🐝
              </p>
              <Button asChild className="btn-primary mt-6 text-lg">
                <Link href="/interview">Start Your First Interview!</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
      <section className="flex flex-col gap-6 mt-16">
        <div className="flex items-center justify-center mb-4">
          <h2 className="mr-3 text-4xl">Collect More Nectar 🍯</h2>
          <div className="bg-black text-[#fdd935] px-4 py-2 rounded-full border-4 border-[#fdd935] font-bold transform -rotate-2 shadow-[2px_2px_0px_0px_rgba(253,217,53,0.5)]">
            New Challenges!
          </div>
        </div>
        <div className="interviews-section">
          {hasUpcomingInterviews ? (
            latestInterviews?.map((interview) => (
              <InterviewCard
                {...interview}
                key={interview.id}
                currentUserId={user?.id}
              />
            ))
          ) : (
            <div className="bg-black rounded-xl p-8 border-4 border-[#fdd935] shadow-[5px_5px_0px_0px_rgba(253,217,53,0.5)] text-center mx-auto max-w-2xl">
              <p className="text-[#fdd935] text-xl">
                There are no new interviews available right now! The hive will
                be buzzing again soon! 🐝
              </p>
              <Button asChild className="btn-primary mt-6 text-lg">
                <Link href="/">Check Back Later!</Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default page;
