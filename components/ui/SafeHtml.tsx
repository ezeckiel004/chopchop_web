"use client";

import { useEffect, useState, useMemo } from "react";
import DOMPurify from "dompurify";

interface SafeHtmlProps {
  html: string;
  className?: string;
  tag?: "div" | "span" | "p";
}

const ALLOWED_TAGS = [
  "p", "br", "strong", "em", "u", "s", "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li", "a", "img", "blockquote", "code", "pre", "span", "div"
];

const ALLOWED_ATTR = ["href", "src", "alt", "class", "style", "target", "rel"];

function prepareHtmlContent(rawText: string): string {
  if (!rawText) return "";
  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(rawText);
  return hasHtmlTags ? rawText : rawText.replace(/\n/g, "<br />");
}

export default function SafeHtml({ html, className = "", tag: Tag = "div" }: SafeHtmlProps) {
  const prepared = useMemo(() => prepareHtmlContent(html), [html]);
  const [sanitizedHtml, setSanitizedHtml] = useState<string>(prepared);

  useEffect(() => {
    if (!html) return;
    const clean = DOMPurify.sanitize(prepared, { ALLOWED_TAGS, ALLOWED_ATTR });
    setSanitizedHtml(clean);
  }, [html, prepared]);

  if (!html) return null;

  return (
    <Tag
      className={`rich-text-content ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml || prepared }}
    />
  );
}
