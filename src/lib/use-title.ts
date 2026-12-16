import { useEffect } from "react";
import { profile } from "@/content/profile";

/** Sets the browser tab title for the current page. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${profile.name}` : `${profile.name} · ${profile.title}`;
  }, [title]);
}
