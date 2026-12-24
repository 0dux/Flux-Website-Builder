import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-success" />,
        info: <InfoIcon className="size-4 text-foreground/70" />,
        warning: <TriangleAlertIcon className="size-4 text-brand-text" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin text-muted-foreground" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border !border-border !bg-card !text-card-foreground !shadow-lg !px-4 !py-3 !text-sm",
          title: "!font-medium !text-foreground",
          description: "!text-muted-foreground",
          actionButton:
            "!rounded-lg !bg-primary !text-primary-foreground !font-medium",
          cancelButton: "!rounded-lg !bg-muted !text-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
