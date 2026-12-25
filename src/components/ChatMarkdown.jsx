import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import { formatLinkLabel, normalizeMarkdownLinks, safeHref } from '../utils/chatMarkdown.mjs';

const autoDirection = { dir: 'auto' };

function getChildText(children) {
  if (typeof children === 'string') return children;
  if (Array.isArray(children) && children.every((item) => typeof item === 'string')) return children.join('');
  return '';
}

function SafeLink({ node: _node, href, children, ...props }) {
  const safeUrl = safeHref(href || '');
  if (!safeUrl) return <span>{children}</span>;

  const external = /^https?:/i.test(safeUrl);
  const childText = getChildText(children).trim();
  const isRawPhone = /^\+?\d[\d\s-]{6,}$/.test(childText) && /wa\.me|whatsapp\.com/i.test(safeUrl);
  const display = !childText || /^https?:\/\//i.test(childText) || /^mailto:/i.test(childText) || isRawPhone
    ? formatLinkLabel(safeUrl)
    : children;

  return (
    <a
      {...props}
      href={safeUrl}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      title={safeUrl}
    >
      {display}
    </a>
  );
}

const markdownComponents = {
  p: ({ node: _node, ...props }) => <p {...autoDirection} {...props} />,
  h1: ({ node: _node, ...props }) => <h1 {...autoDirection} {...props} />,
  h2: ({ node: _node, ...props }) => <h2 {...autoDirection} {...props} />,
  h3: ({ node: _node, ...props }) => <h3 {...autoDirection} {...props} />,
  h4: ({ node: _node, ...props }) => <h4 {...autoDirection} {...props} />,
  h5: ({ node: _node, ...props }) => <h5 {...autoDirection} {...props} />,
  h6: ({ node: _node, ...props }) => <h6 {...autoDirection} {...props} />,
  ul: ({ node: _node, ...props }) => <ul {...autoDirection} {...props} />,
  ol: ({ node: _node, ...props }) => <ol {...autoDirection} {...props} />,
  li: ({ node: _node, ...props }) => <li {...autoDirection} {...props} />,
  blockquote: ({ node: _node, ...props }) => <blockquote {...autoDirection} {...props} />,
  table: ({ node: _node, ...props }) => <table {...autoDirection} {...props} />,
  th: ({ node: _node, ...props }) => <th {...autoDirection} {...props} />,
  td: ({ node: _node, ...props }) => <td {...autoDirection} {...props} />,
  a: SafeLink,
  pre: ({ node: _node, ...props }) => <pre dir="ltr" {...props} />,
  code: ({ node: _node, ...props }) => <code dir="ltr" {...props} />
};

export default function ChatMarkdown({ source }) {
  return <div className="chat-markdown" dir="auto">
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]} components={markdownComponents} skipHtml>
      {normalizeMarkdownLinks(source)}
    </ReactMarkdown>
  </div>;
}
