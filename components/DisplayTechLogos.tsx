import { cn, getTechLogos } from "@/lib/utils";
import Image from "next/image";

interface TechIconProps {
  techStack: string[];
}

const DisplayTechLogos = async ({ techStack }: TechIconProps) => {
  const techIcons = await getTechLogos(techStack);
  return (
    <div className="flex flex-row">
      {techIcons.slice(0, 3).map(({ tech, url }, index) => (
        <div
          key={tech}
          className={cn(
            "relative group bg-black border-2 border-[#FDD935] rounded-full p-2 flex-center transform hover:scale-110 transition-transform",
            index >= 1 && "-ml-3"
          )}
        >
          <span className="tech-tooltip">{tech}</span>
          <div className="bg-[#FDD935] rounded-full p-1">
            <Image
              src={url}
              alt={tech}
              width={100}
              height={100}
              className="size-5 "
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default DisplayTechLogos;
