import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import api from "@/configs/axios";
import { EASE_OUT } from "@/lib/motion";
import {
  ArrowUp,
  ExternalLink,
  History,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import type { Message, Project, Version } from "../types";

interface SideBarProps {
  isMenuOpen: boolean;
  project: Project;
  setProject: (project: Project) => void;
  isGenerating: boolean;
  setIsGenerating: (isGenerating: boolean) => void;
}

const timestampFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const SideBar = ({
  isMenuOpen,
  project,
  setProject,
  isGenerating,
  setIsGenerating,
}: SideBarProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const [input, setInput] = useState("");
  const [rollbackTargetId, setRollbackTargetId] = useState<string | null>(null);
  const [isRollingBack, setIsRollingBack] = useState(false);

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopPolling();
  }, []);

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/api/v1/user/project/${project.id}`);
      if (data.project) {
        setProject(data.project);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error(error);
    }
  };

  const handleRevisions = async (e: FormEvent) => {
    e.preventDefault();
    if (isGenerating || !input.trim()) return;

    try {
      setIsGenerating(true);

      stopPolling();
      pollingIntervalRef.current = setInterval(() => {
        fetchProject();
      }, 10 * 1000);

      const { data } = await api.post(
        `/api/v1/project/revision/${project.id}`,
        { message: input },
      );
      await fetchProject();

      toast.success(data.message);
      setInput("");
    } catch (error: any) {
      await fetchProject();
      toast.error(error?.response?.data?.message || error.message);
      console.error(error);
    } finally {
      stopPolling();
      setIsGenerating(false);
    }
  };

  const confirmRollback = async () => {
    if (!rollbackTargetId || isGenerating) return;
    try {
      setIsRollingBack(true);
      setIsGenerating(true);
      const { data } = await api.put(
        `/api/v1/project/rollback/${project.id}/${rollbackTargetId}`,
      );
      const { data: data2 } = await api.get(
        `/api/v1/user/project/${project.id}`,
      );
      toast.success(data.message);
      if (data2.project) {
        setProject(data2.project);
      }
      setRollbackTargetId(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error(error);
    } finally {
      setIsRollingBack(false);
      setIsGenerating(false);
    }
  };

  const timeline = useMemo(
    () =>
      [...project.conversation, ...project.versions].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      ),
    [project.conversation, project.versions],
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [project.conversation.length, project.versions.length, isGenerating]);

  return (
    <>
      <aside
        aria-label="Design assistant and version history"
        className={`relative flex h-full shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-opacity duration-200 ${
          isMenuOpen
            ? "max-sm:hidden sm:w-[340px] lg:w-[368px]"
            : "w-full sm:w-[340px] lg:w-[368px]"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-lg bg-brand-soft text-brand-text ring-1 ring-brand-border/60"
            >
              <Sparkles size={12} strokeWidth={2} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-foreground">
              Assistant
            </span>
          </div>

          {project.versions.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
              <History size={10} aria-hidden="true" />
              {project.versions.length}{" "}
              {project.versions.length === 1 ? "version" : "versions"}
            </span>
          ) : null}
        </div>

        {/* Scrollable Conversation & Version Timeline */}
        <div
          ref={scrollContainerRef}
          className="studio-scrollbar relative flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 py-4"
        >
          {timeline.map((item) => {
            const isMessage = "content" in item;
            if (isMessage) {
              const msg = item as Message;
              const isUser = msg.role === "user";

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className={`flex items-start gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser ? (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border border-brand-border/60 bg-brand-soft text-brand-text"
                    >
                      <Sparkles size={11} strokeWidth={2} />
                    </span>
                  ) : null}

                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? "rounded-br-sm bg-primary text-primary-foreground shadow-2xs"
                        : "rounded-bl-sm border border-border/80 bg-muted/50 text-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {msg.content}
                    </p>
                  </div>
                </motion.div>
              );
            }

            const ver = item as Version;
            const isCurrent = project.current_version_index === ver.id;

            return (
              <motion.div
                key={ver.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className={`my-1 rounded-2xl border p-3.5 transition-colors ${
                  isCurrent
                    ? "border-brand-border/80 bg-brand-soft/45"
                    : "border-border bg-background"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`size-1.5 rounded-full ${
                          isCurrent ? "bg-success" : "bg-border-strong"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-foreground">
                        Snapshot saved
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                      {timestampFormatter.format(new Date(ver.timestamp))}
                    </p>
                  </div>

                  <Link
                    to={`/preview/${project.id}/${ver.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Preview this version in new tab"
                    title="Preview version"
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-2xs transition-[background-color,color,border-color] hover:border-border-strong hover:bg-muted hover:text-foreground"
                  >
                    <ExternalLink size={12} strokeWidth={1.9} aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-3">
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-success-soft px-2.5 py-1 text-[11px] font-medium text-success">
                      <span className="size-1.5 rounded-full bg-success" />
                      Current version
                    </span>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isGenerating}
                      onClick={() => setRollbackTargetId(ver.id)}
                      className="h-7 rounded-lg px-2.5 text-[11px]"
                    >
                      <RotateCcw
                        size={11}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Restore version</span>
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}

          {isGenerating ? (
            <div
              className="flex items-start gap-2.5"
              role="status"
              aria-live="polite"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border border-brand-border/60 bg-brand-soft text-brand-text"
              >
                <Sparkles size={11} strokeWidth={2} />
              </span>
              <div className="relative inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border/80 bg-muted/50 px-3.5 py-3">
                <span className="sr-only">Generating changes…</span>
                <span
                  aria-hidden="true"
                  className="size-1.5 animate-pulse rounded-full bg-muted-foreground/70"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  aria-hidden="true"
                  className="size-1.5 animate-pulse rounded-full bg-muted-foreground/70"
                  style={{ animationDelay: "180ms" }}
                />
                <span
                  aria-hidden="true"
                  className="size-1.5 animate-pulse rounded-full bg-muted-foreground/70"
                  style={{ animationDelay: "360ms" }}
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* Prompt Revision Composer */}
        <form
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleRevisions(e);
            }
          }}
          onSubmit={handleRevisions}
          className="shrink-0 border-t border-border/80 bg-card p-3"
        >
          <div className="relative rounded-2xl border border-border bg-background p-3 transition-[border-color,box-shadow] duration-150 focus-within:border-foreground/25 focus-within:ring-4 focus-within:ring-accent/25">
            <label htmlFor="revision-input" className="sr-only">
              Request website changes
            </label>
            <textarea
              id="revision-input"
              onChange={(e) => setInput(e.target.value)}
              value={input}
              rows={3}
              placeholder="Ask for a layout tweak, copy edit, or new section…"
              className="w-full resize-none bg-transparent pr-10 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/75 disabled:opacity-60"
              disabled={isGenerating}
            />
            <button
              type="submit"
              disabled={isGenerating || !input.trim()}
              aria-label="Send revision prompt"
              className="absolute bottom-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-2xs transition-[background-color,opacity,transform] duration-150 hover:bg-primary/90 active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isGenerating ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ArrowUp size={15} strokeWidth={2.2} aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="mt-1.5 px-1 text-[10px] text-muted-foreground/80">
            Press Enter to send · Shift+Enter for newline
          </p>
        </form>
      </aside>

      <ConfirmDialog
        open={Boolean(rollbackTargetId)}
        title="Restore this version?"
        description="Your live preview will switch back to this saved snapshot. Unsaved manual edits in the current canvas will be replaced."
        confirmLabel="Restore version"
        isLoading={isRollingBack}
        onConfirm={confirmRollback}
        onCancel={() => {
          if (!isRollingBack) setRollbackTargetId(null);
        }}
      />
    </>
  );
};

export default SideBar;
