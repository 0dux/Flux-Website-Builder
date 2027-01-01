import { ProjectThumbnail } from "@/components/ProjectThumbnail";
import { Button } from "@/components/ui/button";
import api from "@/configs/axios";
import { EASE_OUT, fadeUp } from "@/lib/motion";
import { ArrowUpRight, Compass, Plus, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Project } from "../types";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const SKELETON_COUNT = 6;

const Community = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const navigate = useNavigate();

  const fetchAllProjects = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const { data } = await api.get("/api/v1/project/published");
      setProjects(data.projects);
    } catch (error: any) {
      setHasError(true);
      console.error(error);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllProjects();
  }, []);

  return (
    <section className="relative min-h-[calc(100dvh-5rem)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          {...fadeUp(0.02, 10)}
          className="mb-10 flex flex-col gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
                Community
              </h1>
              {!isLoading && projects.length > 0 ? (
                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 font-mono text-xs font-medium text-muted-foreground tabular-nums">
                  {projects.length}
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Explore live websites generated and published with Flux.
            </p>
          </div>

          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate("/")}
            className="w-fit"
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            <span>Build yours</span>
          </Button>
        </motion.div>

        {/* Loading skeletons */}
        {isLoading ? (
          <div
            aria-label="Loading published projects"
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
                    <div className="h-5 w-24 animate-pulse rounded-full bg-muted/70" />
                    <div className="h-3 w-20 animate-pulse rounded-md bg-muted/70" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : projects.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => {
              const creatorName = project.user?.name || "Creator";
              const initial = creatorName.slice(0, 1).toUpperCase();

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.32,
                    delay: Math.min(index * 0.035, 0.24),
                    ease: EASE_OUT,
                  }}
                >
                  <Link
                    to={`/view/${project.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-[border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    <ProjectThumbnail
                      code={project.current_code}
                      title={project.name}
                    />

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2.5">
                        <h2 className="min-w-0 truncate text-base font-semibold tracking-tight text-foreground">
                          {project.name}
                        </h2>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors group-hover:bg-brand-soft group-hover:text-brand-text">
                          <span>View</span>
                          <ArrowUpRight
                            size={11}
                            strokeWidth={2}
                            aria-hidden="true"
                            className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          />
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {project.initial_prompt}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs">
                        <span className="inline-flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground"
                          >
                            {initial}
                          </span>
                          <span className="truncate font-medium text-foreground">
                            {creatorName}
                          </span>
                        </span>

                        <span className="shrink-0 text-muted-foreground tabular-nums">
                          {dateFormatter.format(new Date(project.createdAt))}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : hasError ? (
          <motion.div
            {...fadeUp(0.08, 12)}
            className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-dashed border-border-strong/70 bg-card/60 px-6 py-20 text-center"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground shadow-2xs">
              <Compass size={24} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
              Couldn&apos;t load community sites
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The server appears unreachable right now. Try refreshing in a
              moment.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={fetchAllProjects}
              className="mt-6"
            >
              <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
              <span>Try again</span>
            </Button>
          </motion.div>
        ) : (
          <motion.div
            {...fadeUp(0.08, 12)}
            className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-dashed border-border-strong/70 bg-card/60 px-6 py-20 text-center"
          >
            <div className="flex size-14 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground shadow-2xs">
              <Compass size={24} strokeWidth={1.6} aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
              No published projects yet
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Be the first to share a site built with Flux in the community
              showcase.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate("/")}
              className="mt-6"
            >
              <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
              <span>Create new</span>
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default Community;
