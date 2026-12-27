import React from 'react';

interface MarkdownProps {
  text: string;
  /** Lets the caller decorate plain text, for example with glossary links. */
  renderText?: (text: string) => React.ReactNode;
}

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`)/g;

function inline(text: string, renderText: (t: string) => React.ReactNode) {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return <code key={i}>{part.slice(1, -1)}</code>;
    return part ? <React.Fragment key={i}>{renderText(part)}</React.Fragment> : null;
  });
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

/** Renders the small part of Markdown the lessons use: headings, lists, tables, code and bold. */
export const Markdown: React.FC<MarkdownProps> = ({ text, renderText = t => t }) => {
  const lines = text.split('\n');
  const out: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    const key = i;

    if (!trimmed) { i++; continue; }

    if (trimmed.startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      i++;
      out.push(<pre key={key} tabIndex={0}><code>{code.join('\n')}</code></pre>);
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      // The lessons number their sections across several nodes, so the numbers mean nothing here.
      const label = heading[2].replace(/^\d+\.\s*/, '');
      const Tag = heading[1].length > 3 ? 'h4' : 'h3';
      out.push(<Tag key={key}>{inline(label, t => t)}</Tag>);
      i++;
      continue;
    }

    if (trimmed.startsWith('|') && /^\|?[\s:|-]+$/.test(lines[i + 1]?.trim() || ' x')) {
      const head = cells(trimmed);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]));
      out.push(
        <div key={key} className="md-table" tabIndex={0}>
          <table>
            <thead><tr>{head.map((c, n) => <th key={n}>{inline(c, renderText)}</th>)}</tr></thead>
            <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}>{inline(c, renderText)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^([-*•]|\d+\.)\s+/.test(trimmed)) {
      const ordered = /^\d/.test(trimmed);
      const items: string[] = [];
      while (i < lines.length && /^([-*•]|\d+\.)\s+/.test(lines[i].trim())) items.push(lines[i++].trim().replace(/^([-*•]|\d+\.)\s+/, ''));
      const List = ordered ? 'ol' : 'ul';
      out.push(<List key={key}>{items.map((t, n) => <li key={n}>{inline(t, renderText)}</li>)}</List>);
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) { out.push(<hr key={key} />); i++; continue; }

    const para = [trimmed];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\||[-*•]\s|\d+\.\s)/.test(lines[i].trim())) para.push(lines[i++].trim());
    out.push(<p key={key}>{inline(para.join(' '), renderText)}</p>);
  }

  return <div className="md">{out}</div>;
};
