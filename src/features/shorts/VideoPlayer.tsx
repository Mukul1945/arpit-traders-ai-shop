import { useState } from "react";

interface Props {
  title: string;
  src: string;
  poster?: string;
  captionsUrl?: string;
  captionsLanguage?: string;
}
export function VideoPlayer({ title, src, poster, captionsUrl, captionsLanguage = "hi" }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="mx-auto w-full max-w-[380px] overflow-hidden rounded-2xl bg-black">
      <video
        aria-label={title}
        src={src}
        poster={poster}
        controls
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        className="aspect-[9/16] w-full object-contain"
      >
        {captionsUrl && (
          <track
            kind="captions"
            src={captionsUrl}
            srcLang={captionsLanguage}
            label={captionsLanguage === "hi" ? "Hindi" : "English"}
            default
          />
        )}
        Your browser does not support HTML video.
      </video>
      {failed && (
        <p role="alert" className="p-4 text-sm text-white">
          Video could not be loaded. Confirm the file format or try again later.
        </p>
      )}
    </div>
  );
}
