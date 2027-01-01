import { fadeUp } from "@/lib/motion";
import {
  AccountSettingsCards,
  ChangePasswordCard,
  DeleteAccountCard,
} from "@daveyplate/better-auth-ui";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

export default function SettingsPage() {
  return (
    <section className="min-h-[calc(100dvh-5rem)] w-full px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <motion.div
          {...fadeUp(0.02, 10)}
          className="border-b border-border/80 pb-6"
        >
          <Link
            to="/projects"
            className="mb-4 inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground shadow-2xs transition-[background-color,border-color,color] hover:border-border-strong hover:bg-muted/60 hover:text-foreground"
          >
            <ArrowLeft size={14} strokeWidth={1.9} aria-hidden="true" />
            <span>Back to projects</span>
          </Link>

          <h1 className="text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-4xl">
            Account settings
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage your profile, password, and account preferences.
          </p>
        </motion.div>

        <motion.div
          {...fadeUp(0.08, 14)}
          className="auth-shell flex flex-col gap-6"
        >
          <AccountSettingsCards
            className="w-full max-w-none"
            classNames={{
              card: {
                base: "rounded-2xl border border-border bg-card text-card-foreground shadow-xs ring-0 overflow-hidden",
                footer: "border-t border-border/80 bg-muted/40",
              },
            }}
          />

          <ChangePasswordCard
            classNames={{
              base: "w-full max-w-none rounded-2xl border border-border bg-card text-card-foreground shadow-xs ring-0 overflow-hidden",
              footer: "border-t border-border/80 bg-muted/40",
            }}
          />

          <DeleteAccountCard
            classNames={{
              base: "w-full max-w-none rounded-2xl border border-destructive/25 bg-card text-card-foreground shadow-xs ring-0 overflow-hidden",
              footer: "border-t border-destructive/15 bg-destructive/5",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
