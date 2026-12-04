import { useEffect } from "react";

export const useDocumentTitle = (title, noIndex = false) => {
  useEffect(() => {
    const previousTitle = document.title;
    if (title) {
      document.title = title;
    }

    let metaRobots = document.querySelector('meta[name="robots"]');
    let created = false;
    if (noIndex) {
      if (!metaRobots) {
        metaRobots = document.createElement("meta");
        metaRobots.name = "robots";
        document.head.appendChild(metaRobots);
        created = true;
      }
      metaRobots.content = "noindex, nofollow";
    }

    return () => {
      document.title = previousTitle;
      if (noIndex && metaRobots) {
        if (created) metaRobots.remove();
        else metaRobots.content = "index, follow";
      }
    };
  }, [title, noIndex]);
};
