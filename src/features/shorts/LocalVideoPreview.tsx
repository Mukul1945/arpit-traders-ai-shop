import { useEffect, useState } from "react";
import { VideoPlayer } from "./VideoPlayer";

export function LocalVideoPreview() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return (
    <section className="mt-12 rounded-2xl border border-dashed border-border bg-card p-6">
      <h2 className="text-xl font-bold text-secondary">Local video preview (development only)</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Select an existing promotional MP4 to test playback. The file stays on your device; nothing
        is uploaded or published.
      </p>
      <label className="mt-5 block text-sm font-bold text-secondary">
        Select video
        <input
          type="file"
          accept="video/*"
          className="mt-2 block w-full rounded-lg border border-border p-3 text-sm"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </label>
      {url && file && (
        <div className="mt-6">
          <VideoPlayer key={url} src={url} title={file.name} />
          <p className="mt-3 text-center text-sm text-muted-foreground">{file.name}</p>
        </div>
      )}
    </section>
  );
}
