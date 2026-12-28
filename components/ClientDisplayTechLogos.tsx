"use client";

import { mappings } from "@/constants";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useEffect, useState } from "react";

interface TechIcon {
  tech: string;
  url: string;
}

interface ClientTechIconProps {
  techStack: string[];
}

const ClientDisplayTechLogos = ({ techStack }: ClientTechIconProps) => {
  const [techIcons, setTechIcons] = useState<TechIcon[]>([]);

  useEffect(() => {
    // Function to generate tech icons on the client side that matches server behavior
    const generateTechIcons = () => {
      const techIconBaseURL =
        "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";

      return techStack.map((tech) => {
        // Normalize tech name to match server implementation
        const key = tech.toLowerCase().replace(/\.js$/, "").replace(/\s+/g, "");
        const normalized = mappings[key as keyof typeof mappings] || key;

        // Use the same URL pattern as the server component
        return {
          tech,
          url: normalized
            ? `${techIconBaseURL}/${normalized}/${normalized}-original.svg`
            : "/tech.svg",
        };
      });
    };

    // Set initial state with default icons to prevent hydration mismatch
    const initialIcons = techStack.map((tech) => ({
      tech,
      url: "/tech.svg", // Start with fallback for all icons
    }));

    setTechIcons(initialIcons);

    // Then update with the proper icons after hydration is complete
    const timeoutId = setTimeout(() => {
      setTechIcons(generateTechIcons());
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [techStack]);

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
              className="size-5"
              onError={(e) => {
                // If the image fails to load, use the fallback
                const imgElement = e.currentTarget as HTMLImageElement;
                imgElement.src = "/tech.svg";
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ClientDisplayTechLogos;
