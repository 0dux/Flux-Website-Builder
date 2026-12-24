import { ProjectThumbnail } from "@/components/ProjectThumbnail";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import api from "@/configs/axios";
import { authClient } from "@/lib/auth-client";
import { EASE_OUT, fadeUp } from "@/lib/motion";
import {
  ArrowUpRight,
  ExternalLink,
  FolderOpen,
  Plus,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Project } from "../types";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const SKELETON_COUNT = 6;

const MyProjects = () => {
  const { data: session, isPending } = authClient.useSession();
  const [isLoading, setIsLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/api/v1/user/get-all-projects");
      setProjects(data.projects);
    } catch (error: any) {
      console.error(error);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const confirmDeleteProject = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const { data } = await api.delete(`/api/v1/project/${deleteTarget.id}`);
      toast.success(data.message);
      setDeleteTarget(null);
      await fetchProjects();
    } catch (error: any) {
      console.error(error);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    if (session?.user && !isPending) {
      fetchProjects();
    }
    if (!session?.user && !isPending) {
      navigate("/");
      toast.message("Please login to view your projects");
    }
  }, [session?.user, isPending]);

  return (
    <section className="relative min-h-[calc(100dvh-5rem)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        {/* Header bar */}
        <motion.div
          {...fadeUp(0.02, 10)}
          className="mb-10 flex flex-col gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
                My Projects
              </h1>
              {!isLoading && projects.length > 0 ? (
                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  {projects.length}
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Open a workspace to keep refining, preview drafts, or publish live.
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate("/prompt")}
            className="w-fit"
          >
            <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>Create new</span>
          </Button>
        </motion.div>

        {/* Loading skeletons */}
        {isLoading ? (
          <div
            aria-label="Loading projects"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
              >
                <div className="h-7 border-b border-border/60 bg-muted/60" />
                <div className="aspect-[16/10] w-full animate-pulse bg-muted/50" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-2/3 animate-pulse rounded-md bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3 w-full animate-pulse rounded-md bg-muted/70" />
                    <div className="h-3 w-4/5 animate-pulse rounded-md bg-muted/70" />
                  </div>
                  <div className="flex items-center justify-between pt-3">
                    <div className="h-3 w-20 animate-pulse rounded-md bg-muted/70" />
                    <div className="flex gap-2">
                      <div className="h-8 w-16 animate-pulse rounded-lg bg-muted" />
                      <div className="h-8 w-16 animate-pulse rounded-lg bg-muted" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : projects.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {projects.map((project, index) => (
                <motion.article
                  key={project.id}
                  layout="position"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.32,
                    delay: Math.min(index * 0.035, 0.24),
                    ease: EASE_OUT,
                  }}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
                >
                  {/* Delete button (accessible & visible on touch/focus/hover) */}
                  <button
                    type="button"
                    aria-label={`Delete ${project.name}`}
                    onClick={() => setDeleteTarget(project)}
                    className="absolute right-2.5 top-9.5 z-20 inline-flex size-8 items-center justify-center rounded-xl border border-border/80 bg-card/95 text-muted-foreground opacity-90 shadow-sm backdrop-blur-sm transition-[opacity,background-color,color,border-color,transform] duration-150 hover:border-destructive/30 hover:bg-destructive hover:text-destructive-foreground active:scale-[0.96] focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                  >
                    <Trash2 size={14} strokeWidth={1.9} aria-hidden="true" />
                  </button>

                  {/* Live scaled preview (opens workspace) */}
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${project.id}`)}
                    aria-label={`Open ${project.name} workspace`}
                    className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60"
                  >
                    <ProjectThumbnail
                      code={project.current_code}
                      title={project.name}
                    />
                  </button>

                  {/* Card body */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2.5">
                      <h2 className="min-w-0 truncate text-base font-semibold tracking-tight text-foreground">
                        {project.name}
                      </h2>
                      {project.isPublished ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                          <span className="size-1.5 rounded-full bg-success" />
                          Live
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          Draft
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {project.initial_prompt}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs">
                      <span className="text-muted-foreground tabular-nums">
                        {dateFormatter.format(new Date(project.createdAt))}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/preview/${project.id}`)}
                        >
                          <ExternalLink
                            size={12}
                            strokeWidth={1.9}
                            aria-hidden="true"
                          />
                          <span>Preview</span>
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate(`/projects/${project.id}`)}
                        >
                          <span>Open</span>
                          <ArrowUpRight
                            size={12}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          /* Empty state */
          <motion.div
            {...fadeUp(0.08, 12)}
            className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-dashed border-border-strong/70 bg-card/60 px-6 py-20 text-center"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground shadow-2xs">
              <FolderOpen size={24} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
              No projects yet
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Start with a short prompt and Flux will draft your first editable
              website in minutes.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate("/prompt")}
              className="mt-6"
            >
              <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
              <span>Create your first site</span>
            </Button>
          </motion.div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this project?"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” and all its saved versions will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete project"
        destructive
        isLoading={isDeleting}
        onConfirm={confirmDeleteProject}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
      />
    </section>
  );
};

export default MyProjects;
