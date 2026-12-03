"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface CopyLinkButtonProps {
  url: string;
  label?: string;
  className?: string;
}

export function CopyLinkButton({
  url,
  label = "Copiar link",
  className,
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: cn("gap-2", className),
        })}
      >
        {copied ? (
          <>
            <Check
              size={14}
              aria-hidden="true"
              className="text-[var(--color-success)]"
            />
            <span>Link copiado!</span>
          </>
        ) : (
          <>
            <Copy size={14} aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Link de contato copiado para a área de transferência." : ""}
      </span>
    </span>
  );
}
