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

function decodeHtmlEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function prepareHtmlContent(rawText: string): string {
  if (!rawText) return "";
  let content = rawText;
  // If the content is entity-encoded HTML like &lt;p&gt;...&lt;/p&gt;
  if (/&lt;[a-z/][\s\S]*&gt;/i.test(content)) {
    content = decodeHtmlEntities(content);
  }
  // Convert non-breaking spaces into normal spaces so text wraps naturally
  content = content.replace(/&nbsp;/gi, " ").replace(/\u00a0/g, " ");

  const hasHtmlTags = /<[a-z][\s\S]*>/i.test(content);
  return hasHtmlTags ? content : content.replace(/\n/g, "<br />");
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
      className={`rich-text-content max-w-full w-full break-words overflow-hidden [overflow-wrap:anywhere] ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml || prepared }}
    />
  );
}
