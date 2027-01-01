import { iframeScript } from "@/assets/assets";
import type { Project } from "@/types";
import { AnimatePresence } from "motion/react";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import EditorPanel from "./EditorPanel";
import LoaderSteps from "./LoaderSteps";

interface ProjectPreviewProps {
  project: Project;
  isGenerating: boolean;
  device?: "phone" | "tablet" | "desktop";
  showEditorPanel?: boolean;
}

export interface ProjectPreviewRef {
  getCode: () => string | undefined;
}

const ProjectPreview = forwardRef<ProjectPreviewRef, ProjectPreviewProps>(
  (
    { project, isGenerating, device = "desktop", showEditorPanel = true },
    ref,
  ) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [selectedElement, setSelectedElement] = useState<any>(null);

    const handleUpdate = (updates: string) => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: "UPDATE_ELEMENT",
            payload: updates,
          },
          "*",
        );
      }
    };

    useImperativeHandle(ref, () => ({
      getCode: () => {
        const doc = iframeRef.current?.contentDocument;
        if (!doc) return undefined;

        const clone = doc.documentElement.cloneNode(true) as HTMLElement;

        clone
          .querySelectorAll(".ai-selected-element, [data-ai-selected]")
          .forEach((el) => {
            el.classList.remove("ai-selected-element");
            el.removeAttribute("data-ai-selected");
            (el as HTMLElement).style.outline = "";
          });

        clone.querySelector("#ai-preview-style")?.remove();
        clone.querySelector("#ai-preview-script")?.remove();

        return `<!DOCTYPE html>\n${clone.outerHTML}`;
      },
    }));

    useEffect(() => {
      const handleMessage = (event: MessageEvent) => {
        if (event.source !== iframeRef.current?.contentWindow) return;
        if (!event.data || typeof event.data !== "object") return;
        if (event.data.type === "ELEMENT_SELECTED") {
          setSelectedElement(event.data.payload);
        } else if (event.data.type === "CLEAR_SELECTION") {
          setSelectedElement(null);
        }
      };
      window.addEventListener("message", handleMessage);
      return () => window.removeEventListener("message", handleMessage);
    }, []);

    const injectPreview = (html: string) => {
      if (!html) return "";

      if (!showEditorPanel) return html;

      if (/<\/body>/i.test(html)) {
        return html.replace(/<\/body>/i, () => `${iframeScript}</body>`);
      }
      return html + iframeScript;
    };

    const isFramedDevice = showEditorPanel && device !== "desktop";
    const deviceFrameClasses =
      device === "phone"
        ? "w-[412px] max-w-full rounded-[28px] border border-border-strong/70 shadow-xl"
        : device === "tablet"
          ? "w-[768px] max-w-full rounded-2xl border border-border-strong/70 shadow-lg"
          : "w-full";

    if (!showEditorPanel) {
      return (
        <div className="relative h-full w-full overflow-hidden bg-white">
          {project.current_code ? (
            <iframe
              ref={iframeRef}
              title={`Preview of ${project.name || "website"}`}
              srcDoc={injectPreview(project.current_code)}
              className="h-full w-full border-0 bg-white"
            />
          ) : null}
        </div>
      );
    }

    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-card shadow-xs ${
          isFramedDevice ? "bg-dot-grid-subtle bg-muted/35 p-4 sm:p-6" : ""
        }`}
      >
        {project.current_code ? (
          <>
            <div
              className={`flex h-full flex-col overflow-hidden bg-white ${deviceFrameClasses}`}
            >
              {device === "phone" ? (
                <div
                  aria-hidden="true"
                  className="flex h-6 shrink-0 items-center justify-center border-b border-border/50 bg-muted/40"
                >
                  <span className="h-1.5 w-14 rounded-full bg-border-strong/70" />
                </div>
              ) : null}
              <iframe
                ref={iframeRef}
                title={`Live preview of ${project.name}`}
                srcDoc={injectPreview(project.current_code)}
                className="min-h-0 w-full flex-1 border-0 bg-white"
              />
            </div>

            <AnimatePresence>
              {selectedElement ? (
                <EditorPanel
                  key="editor-panel"
                  selectedElemet={selectedElement}
                  onUpdate={handleUpdate}
                  onClose={() => {
                    setSelectedElement(null);
                    if (iframeRef.current?.contentWindow) {
                      iframeRef.current.contentWindow.postMessage(
                        {
                          type: "CLEAR_SELECTION_REQUEST",
                        },
                        "*",
                      );
                    }
                  }}
                />
              ) : null}
            </AnimatePresence>
          </>
        ) : isGenerating ? (
          <div className="flex h-full w-full items-center justify-center">
            <LoaderSteps />
          </div>
        ) : null}
      </div>
    );
  },
);

ProjectPreview.displayName = "ProjectPreview";

export default ProjectPreview;
