"use client";

import { useState } from "react";
import { useApp } from "./Providers";
import { CheckIcon, CopyIcon, MailIcon } from "./Icons";
import { COMPANY_EMAIL } from "@/lib/site";

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Use the legacy path when clipboard permission is unavailable.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(area);
    return copied;
  } catch {
    return false;
  }
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await copyText(COMPANY_EMAIL)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };
  return { copied, copy };
}

export function EmailCopyChip({ className = "" }: { className?: string }) {
  const { t } = useApp();
  const { copied, copy } = useCopy();
  return (
    <button type="button" onClick={copy} data-testid="email-copy-chip" title={t.common.copyEmail} className={`email-copy ${className}`.trim()}>
      <MailIcon className="h-5 w-5" /><span>{COMPANY_EMAIL}</span>{copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}<span aria-live="polite" className="sr-only">{copied ? t.common.emailCopied : ""}</span>
    </button>
  );
}

export function CopyButton({ className = "" }: { className?: string }) {
  const { t } = useApp();
  const { copied, copy } = useCopy();
  return <button type="button" onClick={copy} data-testid="copy-button" className={`action action--ghost copy-button ${className}`.trim()} aria-label={t.common.copyEmail}>{copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}{copied ? t.common.copied : t.common.copy}</button>;
}
