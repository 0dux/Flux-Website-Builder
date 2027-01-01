import { assets } from "@/assets/assets";
import { Github, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card/60 px-4 py-12 text-sm text-muted-foreground sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          {/* Brand & Tagline */}
          <div className="flex flex-col gap-2.5">
            <Link
              to="/"
              className="inline-flex w-fit items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
              aria-label="FLUX home"
            >
              <img
                src={assets.logo}
                alt="FLUX"
                width={150}
                height={42}
                className="h-9 w-auto object-contain mix-blend-multiply"
              />
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Prompt-based AI website builder for drafting, refining, and
              publishing clean websites.
            </p>
          </div>

          {/* Product links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
          >
            <Link
              to="/"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Home
            </Link>
            <Link
              to="/#features"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Features
            </Link>
            <Link
              to="/prompt"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Create
            </Link>
            <Link
              to="/community"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Community
            </Link>
          </nav>

          {/* Social icons */}
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/0dux"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-2xs transition-[background-color,border-color,color,transform] duration-150 hover:border-border-strong hover:bg-muted hover:text-foreground active:scale-[0.96]"
            >
              <Github size={16} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/dakshyadav0"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-2xs transition-[background-color,border-color,color,transform] duration-150 hover:border-border-strong hover:bg-muted hover:text-foreground active:scale-[0.96]"
            >
              <Linkedin size={16} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border/80 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © 2026 <span className="font-medium text-foreground">Flux</span> AI
            Website Builder. Built by{" "}
            <span className="font-medium text-foreground">Daksh Yadav</span>.
          </p>
          <p className="text-muted-foreground/80">
            Prompt. Generate. Refine. Ship.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
