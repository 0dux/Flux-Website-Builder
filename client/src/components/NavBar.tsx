import api from "@/configs/axios";
import { authClient } from "@/lib/auth-client";
import { EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";
import { UserButton } from "@daveyplate/better-auth-ui";
import { ArrowRight, Menu, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { assets } from "../assets/assets";

const HIDE_AFTER_PX = 96;
const SHOW_AFTER_PX = 28;

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [credits, setCredits] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const accumulatedDown = useRef(0);
  const accumulatedUp = useRef(0);

  const { data: session, isPending } = authClient.useSession();
  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Features", to: "/#features" },
    ...(session?.user ? [{ label: "My Projects", to: "/projects" }] : []),
    { label: "Community", to: "/community" },
  ];

  const getCredits = async () => {
    try {
      const { data } = await api.get("/api/v1/user/credits");
      setCredits(data.credits);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.reponse?.data?.message ||
          error.message,
      );
      console.error(error);
    }
  };

  const handleFeaturesClick = () => {
    if (location.pathname !== "/") {
      navigate("/#features");

      requestAnimationFrame(() => {
        setTimeout(() => {
          document
            .getElementById("features")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      });

      return;
    }

    document
      .getElementById("features")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (session?.user) {
      getCredits();
    }
  }, [session?.user]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const diff = currentScrollY - lastScrollY.current;

        setScrolled(currentScrollY > 24);

        if (currentScrollY < 16 || menuOpen) {
          setVisible(true);
          accumulatedDown.current = 0;
          accumulatedUp.current = 0;
        } else if (diff > 0) {
          accumulatedDown.current += diff;
          accumulatedUp.current = 0;
          if (accumulatedDown.current > HIDE_AFTER_PX) {
            setVisible(false);
          }
        } else if (diff < 0) {
          accumulatedUp.current += Math.abs(diff);
          accumulatedDown.current = 0;
          if (accumulatedUp.current > SHOW_AFTER_PX) {
            setVisible(true);
          }
        }

        lastScrollY.current = currentScrollY;
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  const isLinkActive = (to: string) => {
    if (to === "/") return location.pathname === "/" && !location.hash;
    if (to === "/#features") {
      return location.pathname === "/" && location.hash === "#features";
    }
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
        <motion.nav
          aria-label="Primary navigation"
          initial={false}
          animate={{
            y: visible ? 0 : -88,
            opacity: visible ? 1 : 0,
          }}
          transition={{
            duration: 0.28,
            ease: EASE_OUT,
          }}
          className={`pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-2xl px-4 transition-[background-color,border-color,box-shadow] duration-200 sm:px-5 ${
            scrolled
              ? "border border-border/90 bg-card/88 shadow-md backdrop-blur-xl"
              : "border border-border/60 bg-background/72 shadow-2xs backdrop-blur-md"
          }`}
        >
          {/* Brand */}
          <Link
            to="/"
            className="flex shrink-0 items-center rounded-lg py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
            aria-label="FLUX home"
          >
            <motion.img
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              src={assets.logo}
              alt="FLUX"
              width={160}
              height={44}
              className="h-9 w-auto object-contain mix-blend-multiply sm:h-10"
            />
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map(({ label, to }) => {
              const active = isLinkActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={
                    to === "/#features"
                      ? (e) => {
                          e.preventDefault();
                          handleFeaturesClick();
                        }
                      : undefined
                  }
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-xl bg-muted ring-1 ring-border/70"
                    />
                  ) : null}
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            {isPending ? (
              <div
                aria-hidden="true"
                className="h-8 w-24 animate-pulse rounded-full bg-muted"
              />
            ) : !session?.user ? (
              <button
                type="button"
                onClick={() => navigate("/auth/signin")}
                className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-[background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary/90 hover:shadow-sm active:scale-[0.97]"
              >
                <span>Get started</span>
                <ArrowRight
                  size={14}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                />
              </button>
            ) : (
              <>
                <div
                  className="inline-flex h-8.5 items-center gap-1.5 rounded-full border border-brand-border/80 bg-brand-soft px-3 text-xs font-medium text-foreground shadow-2xs sm:text-sm"
                  aria-label={`${credits ?? "loading"} credits remaining`}
                >
                  <Sparkles
                    size={13}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="text-brand-text"
                  />
                  <span className="font-mono text-xs font-medium tabular-nums">
                    {credits ?? "—"}
                  </span>
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    credits
                  </span>
                </div>
                <UserButton size="icon" />
              </>
            )}

            {/* Mobile toggle */}
            <button
              id="open-menu"
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-2xs transition-[background-color,transform] duration-150 hover:bg-muted active:scale-[0.96] md:hidden"
            >
              {menuOpen ? (
                <X size={18} strokeWidth={1.9} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={1.9} aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.nav>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen ? (
          <div className="fixed inset-0 z-40 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
            />

            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="relative mx-3 mt-20 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-xl"
            >
              <div className="flex flex-col gap-0.5">
                {navLinks.map(({ label, to }, i) => {
                  const active = isLinkActive(to);
                  return (
                    <motion.div
                      key={to}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: i * 0.035,
                        duration: 0.22,
                        ease: EASE_OUT,
                      }}
                    >
                      <Link
                        to={to}
                        onClick={
                          to === "/#features"
                            ? (e) => {
                                e.preventDefault();
                                setMenuOpen(false);
                                handleFeaturesClick();
                              }
                            : () => setMenuOpen(false)
                        }
                        className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                          active
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        }`}
                      >
                        <span>{label}</span>
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-accent"
                          />
                        ) : null}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {!isPending && !session?.user ? (
                <div className="mt-2 border-t border-border pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/auth/signin");
                    }}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    <span>Get started free</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </motion.nav>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
};

export default NavBar;
