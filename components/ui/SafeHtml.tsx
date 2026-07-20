"use client";

import DOMPurify from "dompurify";

interface SafeHtmlProps {
  html: string;
  className?: string;
  tag?: "div" | "span" | "p";
}

export default function SafeHtml({ html, className = "", tag: Tag = "div" }: SafeHtmlProps) {
  const sanitized = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "br", "strong", "em", "u", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a", "img", "blockquote", "code", "pre"],
    ALLOWED_ATTR: ["href", "src", "alt", "class", "target", "rel"],
  });

  return <Tag className={className} dangerouslySetInnerHTML={{ __html: sanitized }} />;
}
