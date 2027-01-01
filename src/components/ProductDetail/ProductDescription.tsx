import React, { useState } from 'react';
import { t, isEnglish } from '../../i18n';
import { ChevronDown } from 'lucide-react';

type Block =
  | { type: 'title' | 'text'; text: string }
  | { type: 'list'; items: string[] };

const BULLET = /^[•▪●✅✔–—-]\s*/;
const LABEL = /^([^:.!?]{2,60}?)\s*:\s+(\S.*)$/;

// The shop's texts are typed as plain lines: this finds their titles, lists and paragraphs again
export const readDescription = (text: string): Block[] => {
  const lines: string[] = [];
  text.replace(/\r/g, '').split('\n').forEach(raw => {
    const line = raw.replace(/\s+/g, ' ').trim();
    const last = lines.length - 1;
    // A sentence cut in two lines
    if (line && last >= 0 && lines[last] && /^[a-zàâçéèêëîïôûù]/.test(line) && !LABEL.test(line) && !/[.!?:;]$/.test(lines[last])) lines[last] += ' ' + line;
    else lines.push(line);
  });

  const blocks: Block[] = [];
  let previousEmpty = true;
  lines.forEach((line, i) => {
    if (!line) { previousEmpty = true; return; }
    const before = blocks[blocks.length - 1];
    const next = lines.slice(i + 1).find(Boolean);
    if (BULLET.test(line) || LABEL.test(line)) {
      const item = line.replace(BULLET, '');
      if (before?.type === 'list') before.items.push(item);
      else blocks.push({ type: 'list', items: [item] });
    } else if (line.length <= 90 && !/[.!?;,]$/.test(line) && next && !(before?.type === 'text' && !previousEmpty && line.length > 60)) {
      blocks.push({ type: 'title', text: line.replace(/\s*:$/, '') });
    } else {
      blocks.push({ type: 'text', text: line });
    }
    previousEmpty = false;
  });

  // Three short lines or more in a row are a list typed without bullets, not a pile of titles
  const isHeading = (block?: Block) => block?.type === 'title' && block.text.length <= 60 && !/^\d/.test(block.text);
  const result: Block[] = [];
  for (let i = 0; i < blocks.length; ) {
    let end = i;
    while (blocks[end]?.type === 'title') end++;
    if (end - i < 3) { result.push(...blocks.slice(i, Math.max(end, i + 1))); i = Math.max(end, i + 1); continue; }
    const first = isHeading(blocks[i]) ? i + 1 : i;
    const last = end < blocks.length && isHeading(blocks[end - 1]) ? end - 1 : end;
    result.push(...blocks.slice(i, first));
    result.push({ type: 'list', items: blocks.slice(first, last).map(b => (b.type === 'list' ? '' : b.text)) });
    result.push(...blocks.slice(last, end));
    i = end;
  }
  return result;
};

const Item: React.FC<{ text: string }> = ({ text }) => {
  const [, label, value] = LABEL.exec(text) || [];
  return label ? <><strong className="font-semibold text-black">{label}{isEnglish() ? ':' : ' :'}</strong> {value}</> : <>{text}</>;
};

export const ProductDescription: React.FC<{ text: string }> = ({ text }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > 900;

  return (
    <div>
      <div className={`relative space-y-3 ${isLong && !isOpen ? 'max-h-[300px] overflow-hidden' : ''}`}>
        {readDescription(text).map((block, i) =>
          block.type === 'list' ? (
            <ul key={i} className="space-y-2">
              {block.items.map((item, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-[10px] h-1.5 w-1.5 flex-shrink-0 rotate-45 bg-brand" />
                  <span className="min-w-0"><Item text={item} /></span>
                </li>
              ))}
            </ul>
          ) : block.type === 'title' ? (
            <h3 key={i} className="pt-3 first:pt-0 text-lg font-bold leading-snug text-black">{block.text}</h3>
          ) : (
            <p key={i}>{block.text}</p>
          )
        )}
        {isLong && !isOpen && <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />}
      </div>
      {isLong && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl btn-o px-5 text-sm font-semibold"
        >
          <span>{isOpen ? t('Réduire') : t('Lire la suite')}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
};
