import { EASE_OUT } from "@/lib/motion";
import { SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

interface EditorPanelProps {
  selectedElemet: {
    tagName: string;
    className: string;
    text: string;
    styles: {
      padding: string;
      margin: string;
      backgroundColor: string;
      fontSize: string;
      color: string;
    };
  };
  onUpdate: (updates: any) => void;
  onClose: () => void;
}

function toHexColor(color: string, fallback = "#ffffff"): string {
  if (!color) return fallback;
  if (/^#[0-9a-f]{6}$/i.test(color)) return color;
  const match = color.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i,
  );
  if (!match) return fallback;
  if (match[4] !== undefined && parseFloat(match[4]) === 0) return fallback;
  const hex = (n: string) =>
    Math.max(0, Math.min(255, parseInt(n, 10)))
      .toString(16)
      .padStart(2, "0");
  return `#${hex(match[1])}${hex(match[2])}${hex(match[3])}`;
}

const inputBaseClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground shadow-2xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-foreground/30 focus:ring-2 focus:ring-accent/30";

const EditorPanel = ({
  selectedElemet,
  onUpdate,
  onClose,
}: EditorPanelProps) => {
  const [values, setValues] = useState(selectedElemet);

  useEffect(() => {
    setValues(selectedElemet);
  }, [selectedElemet]);

  if (!selectedElemet || !values) return null;

  const handleChange = (field: string, value: string) => {
    const newValues = { ...values, [field]: value };
    if (field in values.styles) {
      newValues.styles = { ...values.styles, [field]: value };
    }
    setValues(newValues);
    onUpdate({ [field]: value });
  };

  const handleStyleChange = (styleName: string, value: string) => {
    const newStyles = { ...values.styles, [styleName]: value };
    setValues({ ...values, styles: newStyles });
    onUpdate({ styles: { [styleName]: value } });
  };

  const bgHex = toHexColor(values.styles.backgroundColor, "#ffffff");
  const textHex = toHexColor(values.styles.color, "#000000");

  return (
    <motion.aside
      aria-label="Edit selected element"
      initial={{ opacity: 0, x: 16, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 12, scale: 0.98 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="studio-scrollbar absolute right-4 top-4 z-50 max-h-[calc(100%-2rem)] w-80 max-w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border border-border/90 bg-card/95 p-4 text-card-foreground shadow-xl backdrop-blur-xl"
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-border/80 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground"
          >
            <SlidersHorizontal size={13} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold leading-tight text-foreground">
              Edit Element
            </h3>
            <span className="inline-flex font-mono text-[10px] font-medium uppercase tracking-wide text-brand-text">
              &lt;{values.tagName.toLowerCase()}&gt;
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close element editor"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        <div>
          <label
            htmlFor="editor-text"
            className="mb-1.5 block text-[11px] font-medium text-muted-foreground"
          >
            Text content
          </label>
          <textarea
            id="editor-text"
            value={values.text}
            rows={3}
            className={`${inputBaseClass} min-h-20 resize-y leading-relaxed`}
            onChange={(e) => handleChange("text", e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="editor-class"
            className="mb-1.5 block text-[11px] font-medium text-muted-foreground"
          >
            Class names
          </label>
          <input
            id="editor-class"
            type="text"
            value={values.className || ""}
            spellCheck={false}
            className={`${inputBaseClass} font-mono`}
            onChange={(e) => handleChange("className", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="editor-padding"
              className="mb-1.5 block text-[11px] font-medium text-muted-foreground"
            >
              Padding
            </label>
            <input
              id="editor-padding"
              type="text"
              value={values.styles.padding}
              spellCheck={false}
              className={`${inputBaseClass} font-mono tabular-nums`}
              onChange={(e) => handleStyleChange("padding", e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="editor-margin"
              className="mb-1.5 block text-[11px] font-medium text-muted-foreground"
            >
              Margin
            </label>
            <input
              id="editor-margin"
              type="text"
              value={values.styles.margin}
              spellCheck={false}
              className={`${inputBaseClass} font-mono tabular-nums`}
              onChange={(e) => handleStyleChange("margin", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="editor-font-size"
            className="mb-1.5 block text-[11px] font-medium text-muted-foreground"
          >
            Font size
          </label>
          <input
            id="editor-font-size"
            type="text"
            value={values.styles.fontSize}
            spellCheck={false}
            className={`${inputBaseClass} font-mono tabular-nums`}
            onChange={(e) => handleStyleChange("fontSize", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">
              Background
            </span>
            <label
              htmlFor="editor-bg-color"
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-1.5 shadow-2xs transition-colors hover:border-border-strong"
            >
              <input
                id="editor-bg-color"
                type="color"
                value={bgHex}
                className="size-5 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-transparent p-0"
                onChange={(e) =>
                  handleStyleChange("backgroundColor", e.target.value)
                }
              />
              <span className="truncate font-mono text-[11px] uppercase text-foreground">
                {bgHex}
              </span>
            </label>
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">
              Text color
            </span>
            <label
              htmlFor="editor-text-color"
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-1.5 shadow-2xs transition-colors hover:border-border-strong"
            >
              <input
                id="editor-text-color"
                type="color"
                value={textHex}
                className="size-5 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-transparent p-0"
                onChange={(e) => handleStyleChange("color", e.target.value)}
              />
              <span className="truncate font-mono text-[11px] uppercase text-foreground">
                {textHex}
              </span>
            </label>
          </div>
        </div>
      </div>
    </motion.aside>
  );
};

export default EditorPanel;
