import ProjectPreview, {
  type ProjectPreviewRef,
} from "@/components/ProjectPreview";
import { Button } from "@/components/ui/button";
import api from "@/configs/axios";
import { authClient } from "@/lib/auth-client";
import { SPRING_SNAPPY } from "@/lib/motion";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  Monitor,
  Save,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import SideBar from "../components/SideBar";
import type { Project } from "../types";

const hasGenerationFailed = (proj: Project): boolean => {
  if (proj.current_code) return false;
  const lastMessage = proj.conversation?.[proj.conversation.length - 1];
  if (!lastMessage || lastMessage.role !== "assistant") return false;
  const content = lastMessage.content.toLowerCase();
  return (
    content.includes("refunded") &&
    (content.includes("failed") ||
      content.includes("error during website generation"))
  );
};

const DEVICE_OPTIONS = [
  { id: "desktop" as const, label: "Desktop preview", icon: Monitor },
  { id: "tablet" as const, label: "Tablet preview", icon: Tablet },
  { id: "phone" as const, label: "Phone preview", icon: Smartphone },
];

const Projects = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();

  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [device, setDevice] = useState<"phone" | "tablet" | "desktop">(
    "desktop",
  );

  const previewRef = useRef<ProjectPreviewRef>(null);

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/api/v1/user/project/${projectId}`);
      if (!data.project) {
        setProject(null);
        setIsGenerating(false);
        return;
      }
      setProject(data.project);
      setIsGenerating(
        !data.project.current_code && !hasGenerationFailed(data.project),
      );
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProject = async () => {
    if (!previewRef.current) return;
    const code = previewRef.current.getCode();
    if (!code) return;
    setIsSaving(true);
    try {
      const { data } = await api.put(`/api/v1/project/save/${projectId}`, {
        code,
      });
      setProject((prev) =>
        prev ? { ...prev, current_version_index: "" } : null,
      );
      toast.success(data.message);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const togglePublish = async () => {
    try {
      const { data } = await api.get(
        `/api/v1/user/publish-toggle/${projectId}`,
      );
      toast.success(data.message);
      setProject((prev) =>
        prev ? { ...prev, isPublished: !prev.isPublished } : null,
      );
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error(error.message);
    }
  };

  const downloadCode = () => {
    const code = previewRef.current?.getCode() || project?.current_code;
    if (!code) {
      return;
    }

    const element = document.createElement("a");
    const file = new Blob([code], { type: "text/html" });
    element.href = URL.createObjectURL(file);
    element.download = "index.html";
    document.body.appendChild(element);
    element.click();
    element.remove();
  };

  const needsPolling = Boolean(
    project && !project.current_code && !hasGenerationFailed(project),
  );

  useEffect(() => {
    if (session?.user) {
      fetchProject();
    } else if (!isPending && !session?.user) {
      navigate("/");
      toast.message("Please login to view your projects");
    }
  }, [session?.user, isPending, projectId]);

  useEffect(() => {
    if (needsPolling) {
      const interval = setInterval(() => {
        fetchProject();
      }, 10 * 1000);
      return () => clearInterval(interval);
    }
  }, [project?.id, needsPolling]);

  if (isLoading) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-3 bg-background text-muted-foreground">
        <Loader2
          className="size-6 animate-spin text-foreground"
          aria-hidden="true"
        />
        <span className="text-sm font-medium">Loading workspace…</span>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Unable to load project
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This project may have been removed or you may not have access to it.
        </p>
        <Button variant="primary" size="lg" onClick={() => navigate("/projects")}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to projects</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-muted/45 text-foreground">
      {/* Studio Top Bar */}
      <header className="z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card/95 px-3 py-2.5 backdrop-blur-md sm:h-14 sm:flex-nowrap sm:gap-4 sm:px-4 sm:py-0">
        {/* Left: Back + Brand + Project Title */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Link
            to="/projects"
            aria-label="Back to my projects"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground shadow-2xs transition-[background-color,color,border-color] hover:border-border-strong hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" />
          </Link>

          <Link
            to="/"
            aria-label="FLUX home"
            className="hidden shrink-0 items-center sm:flex"
          >
            <img
              src="/favicon.png"
              alt="FLUX"
              width={24}
              height={24}
              className="size-6 object-contain mix-blend-multiply"
            />
          </Link>

          <div className="h-5 w-px shrink-0 bg-border hidden sm:block" aria-hidden="true" />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold capitalize tracking-tight text-foreground">
                {project.name}
              </p>
              {isGenerating ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand-text ring-1 ring-brand-border/60">
                  <span className="size-1.5 animate-pulse rounded-full bg-brand-text" />
                  Generating
                </span>
              ) : project.isPublished ? (
                <span className="hidden shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-success" />
                  Live
                </span>
              ) : null}
            </div>
            <p className="hidden truncate text-[11px] text-muted-foreground sm:block">
              Previewing last saved version
            </p>
          </div>

          {/* Mobile sidebar toggle (isMenuOpen=true hides sidebar on mobile) */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? "Show chat panel" : "Hide chat panel"}
            aria-expanded={!isMenuOpen}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground shadow-2xs sm:hidden"
          >
            {isMenuOpen ? (
              <MessageSquare size={16} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <X size={16} strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Center: Segmented Device Switcher */}
        <div
          role="group"
          aria-label="Preview device size"
          className="hidden shrink-0 items-center gap-0.5 rounded-xl border border-border bg-muted/70 p-1 sm:flex"
        >
          {DEVICE_OPTIONS.map(({ id, label, icon: Icon }) => {
            const active = device === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                aria-label={label}
                aria-pressed={active}
                title={label}
                className={`relative inline-flex size-7 items-center justify-center rounded-lg transition-colors duration-150 ${
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="builder-device-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg border border-border/80 bg-card shadow-2xs"
                  />
                ) : null}
                <Icon
                  size={15}
                  strokeWidth={1.9}
                  aria-hidden="true"
                  className="relative z-10"
                />
              </button>
            );
          })}
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:flex-1 sm:justify-end sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={saveProject}
            disabled={isSaving}
            className="max-sm:hidden"
          >
            {isSaving ? (
              <Loader2
                size={14}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Save size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>{isSaving ? "Saving…" : "Save"}</span>
          </Button>

          <Link
            to={`/preview/${projectId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground shadow-2xs transition-[background-color,border-color,transform] duration-150 hover:border-border-strong hover:bg-muted/70 active:scale-[0.97]"
          >
            <ExternalLink size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Preview</span>
          </Link>

          <Button variant="secondary" size="sm" onClick={downloadCode}>
            <Download size={13} strokeWidth={1.9} aria-hidden="true" />
            <span className="max-sm:sr-only">Download</span>
          </Button>

          <Button
            variant={project.isPublished ? "outline" : "primary"}
            size="sm"
            onClick={togglePublish}
          >
            {project.isPublished ? (
              <EyeOff size={13} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Eye size={13} strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>{project.isPublished ? "Unpublish" : "Publish"}</span>
          </Button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="relative flex min-h-0 flex-1 gap-3 overflow-hidden p-2.5 sm:p-3">
        <SideBar
          isMenuOpen={isMenuOpen}
          project={project}
          setProject={(p) => setProject(p)}
          isGenerating={isGenerating}
          setIsGenerating={setIsGenerating}
        />

        <div className="min-w-0 flex-1">
          <ProjectPreview
            project={project}
            isGenerating={isGenerating}
            device={device}
            ref={previewRef}
          />
        </div>
      </div>
    </div>
  );
};

export default Projects;
