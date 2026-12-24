import { Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ProjectThumbnailProps {
  code?: string;
  title: string;
}

const FRAME_WIDTH = 1280;
const FRAME_HEIGHT = 800;

export function ProjectThumbnail({ code, title }: ProjectThumbnailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / FRAME_WIDTH);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col overflow-hidden border-b border-border/80 bg-muted/50">
      {/* Subtle browser chrome strip */}
      <div
        aria-hidden="true"
        className="flex h-7 items-center gap-1.5 border-b border-border/60 bg-muted/70 px-3"
      >
        <span className="size-2 rounded-full bg-border-strong/75" />
        <span className="size-2 rounded-full bg-border-strong/75" />
        <span className="size-2 rounded-full bg-border-strong/75" />
      </div>

      {/* Responsive proportionally scaled iframe viewport */}
      <div
        ref={containerRef}
        className="relative aspect-[16/10] w-full overflow-hidden bg-background"
      >
        {code ? (
          <iframe
            srcDoc={code}
            title={`Preview of ${title}`}
            loading="lazy"
            tabIndex={-1}
            sandbox="allow-scripts allow-same-origin"
            className="pointer-events-none absolute left-0 top-0 origin-top-left border-0 bg-white"
            style={{
              width: `${FRAME_WIDTH}px`,
              height: `${FRAME_HEIGHT}px`,
              transform: `scale(${scale})`,
            }}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-muted/40 text-muted-foreground">
            <Globe size={20} strokeWidth={1.6} aria-hidden="true" />
            <span className="text-xs font-medium">Draft in progress</span>
          </div>
        )}
      </div>
    </div>
  );
}
