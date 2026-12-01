import { Camera } from "lucide-react";
import { Badge } from "./ui";
import type { Project } from "../data/projects";

/** The small "video" / "photo" tag beside a project title. */
export default function MediaBadge({ media, suffix = "" }: { media?: Project["media"]; suffix?: string }) {
  // YT/SUBSTACK OFF: no videos are shown, so no tag may promise one. To restore,
  // delete the next two lines, uncomment the three below, import Video from
  // lucide-react again, and print {media} in the badge.
  if (!media || media === "none" || media === "video") return null;
  const icon = <Camera size={11} />;
  // if (!media || media === "none") return null;
  // const icon = media === "video" ? <Video size={11} /> : <Camera size={11} />;
  // (badge text was: {media})
  return (
    <Badge icon={icon}>
      photo
      {suffix}
    </Badge>
  );
}
