import { iframeScript } from "@/assets/assets";

import type { Project } from "@/types";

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
    const resolution = {
      phone: "w-[412px]",
      tablet: "w-[768px]",
      desktop: "w-full",
    };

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

        // Clone so saving/downloading does not strip preview styles/scripts from the live iframe
        const clone = doc.documentElement.cloneNode(true) as HTMLElement;

        // 1. Remove our selection class / attributes / outline from all elements
        clone
          .querySelectorAll(".ai-selected-element, [data-ai-selected]")
          .forEach((el) => {
            el.classList.remove("ai-selected-element");
            el.removeAttribute("data-ai-selected");
            (el as HTMLElement).style.outline = "";
          });

        // 2. Remove injected style + script from the cloned document
        clone.querySelector("#ai-preview-style")?.remove();
        clone.querySelector("#ai-preview-script")?.remove();

        // 3. Serialize clean HTML with doctype to preserve standards mode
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
    return (
      <div className="relative h-full overflow-hidden border border-border bg-card shadow-md max-sm:ml-2">
        {project.current_code ? (
          <>
            <iframe
              ref={iframeRef}
              srcDoc={injectPreview(project.current_code)}
              className={`h-full max-sm:w-full ${resolution[device]} mx-auto transition-all`}
            />
            {showEditorPanel && selectedElement && (
              <EditorPanel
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
            )}
          </>
        ) : (
          isGenerating && (
            <div className="flex items-center justify-center w-full h-full">
              <LoaderSteps />
            </div>
          )
        )}
      </div>
    );
  },
);

export default ProjectPreview;
