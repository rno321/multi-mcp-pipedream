import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MessageContentProps {
  content: string;
  className?: string;
}

export function MessageContent({ content, className = '' }: MessageContentProps) {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Customize rendering of specific elements
          p: ({ children }) => (
            <p className="markdown-paragraph">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="markdown-list markdown-list-unordered">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="markdown-list markdown-list-ordered">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="markdown-list-item">{children}</li>
          ),
          h1: ({ children }) => (
            <h1 className="markdown-heading markdown-h1">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="markdown-heading markdown-h2">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="markdown-heading markdown-h3">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="markdown-heading markdown-h4">{children}</h4>
          ),
          code: ({ node, inline, children, ...props }) => {
            if (inline) {
              return (
                <code className="markdown-code-inline">
                  {children}
                </code>
              );
            }
            // For code blocks, extract language from node data
            const match = /language-(\w+)/.exec(node?.properties?.className?.[0] || '');
            const lang = match ? match[1] : '';
            return (
              <code className={`markdown-code-block ${lang ? `language-${lang}` : ''}`}>
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="markdown-pre">{children}</pre>
          ),
          blockquote: ({ children }) => (
            <blockquote className="markdown-blockquote">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="markdown-strong">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="markdown-em">{children}</em>
          ),
          hr: () => (
            <hr className="markdown-hr" />
          ),
          a: ({ children, href }) => (
            <a 
              href={href} 
              className="markdown-link" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="markdown-table-wrapper">
              <table className="markdown-table">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="markdown-thead">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="markdown-th">{children}</th>
          ),
          td: ({ children }) => (
            <td className="markdown-td">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
} 