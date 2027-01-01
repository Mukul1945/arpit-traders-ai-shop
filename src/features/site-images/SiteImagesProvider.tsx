import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  loadSiteImages,
  optimizedImageUrl,
  unavailableImages,
  type Placement,
  type SiteImagesResult,
} from "./public-images";

const ImagesContext = createContext<SiteImagesResult>(unavailableImages);

export function SiteImagesProvider({
  initial,
  children,
}: {
  initial?: SiteImagesResult;
  children: ReactNode;
}) {
  const [fetched, setFetched] = useState(unavailableImages);
  useEffect(() => {
    if (initial?.available) return;
    let active = true;
    void loadSiteImages().then((result) => {
      if (active) setFetched(result);
    });
    return () => {
      active = false;
    };
  }, [initial]);
  return (
    <ImagesContext.Provider value={initial?.available ? initial : fetched}>
      {children}
    </ImagesContext.Provider>
  );
}

export function useSiteImages() {
  return useContext(ImagesContext);
}

// A failed delivery URL falls back to the bundled image, even when the API worked.
export function useSiteImage(
  placement: Placement,
  fallbackSrc: string,
  fallbackAlt: string,
  width: number,
) {
  const { images } = useSiteImages();
  const image = images.find((row) => row.placement === placement);
  const url = image && optimizedImageUrl(image, width);
  const [failed, setFailed] = useState<string>();
  const custom = Boolean(url && url !== failed);
  return {
    src: custom ? url! : fallbackSrc,
    alt: custom ? image!.alt : fallbackAlt,
    custom,
    onError: () => {
      if (url) setFailed(url);
    },
  };
}
