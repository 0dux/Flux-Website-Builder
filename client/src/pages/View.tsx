import ProjectPreview from "@/components/ProjectPreview";
import api from "@/configs/axios";
import type { Project } from "@/types";
import { ArrowLeft, Globe, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

const View = () => {
  const { projectId } = useParams();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchCode = async () => {
    try {
      const { data } = await api.get(`/api/v1/project/published/${projectId}`);
      setCode(data.code);
    } catch (error: any) {
      console.error(error);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCode();
  }, [projectId]);

  if (isLoading) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-3 bg-background text-muted-foreground">
        <Loader2
          className="size-6 animate-spin text-foreground"
          aria-hidden="true"
        />
        <span className="text-sm font-medium">Loading site…</span>
      </div>
    );
  }

  if (!code) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground">
          <Globe size={20} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Site unavailable
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This published project could not be loaded right now.
        </p>
        <Link
          to="/community"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Explore community</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="h-dvh w-full">
      <ProjectPreview
        project={{ current_code: code } as Project}
        isGenerating={false}
        showEditorPanel={false}
      />
    </div>
  );
};

export default View;
