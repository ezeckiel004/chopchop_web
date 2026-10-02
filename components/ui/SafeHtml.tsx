"use client";

import { useEffect, useState } from "react";
import DOMPurify from "dompurify";

interface SafeHtmlProps {
  html: string;
  className?: string;
  tag?: "div" | "span" | "p";
}

export default function SafeHtml({ html, className = "", tag: Tag = "div" }: SafeHtmlProps) {
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");

  useEffect(() => {
    if (!html) {
      setSanitizedHtml("");
      return;
    }

    const hasHtmlTags = /<[a-z][\s\S]*>/i.test(html);
    const contentToSanitize = hasHtmlTags
      ? html
      : html.replace(/\n/g, "<br />");

    const clean = DOMPurify.sanitize(contentToSanitize, {
      ALLOWED_TAGS: [
        "p", "br", "strong", "em", "u", "s", "h1", "h2", "h3", "h4", "h5", "h6",
        "ul", "ol", "li", "a", "img", "blockquote", "code", "pre", "span", "div"
      ],
      ALLOWED_ATTR: ["href", "src", "alt", "class", "style", "target", "rel"],
    });

    setSanitizedHtml(clean);
  }, [html]);

  if (!html) return null;

  const initialContent = /<[a-z][\s\S]*>/i.test(html)
    ? html
    : html.replace(/\n/g, "<br />");

  return (
    <Tag
      className={`rich-text-content ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml || initialContent }}
    />
  );
}
