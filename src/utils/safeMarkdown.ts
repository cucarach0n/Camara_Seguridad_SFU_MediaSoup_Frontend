function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInline(escapedLine: string): string {
  return escapedLine
    .replace(
      /`([^`]+)`/g,
      '<code class="px-1 py-0.5 rounded bg-zinc-800 text-teal-300 font-mono text-[11px]">$1</code>',
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, '$1<em class="italic text-zinc-200">$2</em>')
    .replace(
      /\[#(\d+)\]/g,
      '<span class="inline-block px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 font-mono text-[10px] font-bold align-middle">#$1</span>',
    );
}

/**
 * Convierte un subconjunto seguro de Markdown (títulos, negritas, cursivas, código,
 * listas ordenadas/viñetas y etiquetas [#ID]) a HTML limpio escapando primero todo HTML crudo.
 */
export function renderSafeMarkdown(rawText: string | null | undefined): string {
  const escaped = escapeHtml(rawText || '').replace(/\r\n/g, '\n');
  const lines = escaped.split('\n');

  const htmlParts: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const closeList = () => {
    if (listType) {
      htmlParts.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      closeList();
      htmlParts.push(
        `<h4 class="font-bold text-white text-[13px] mt-2.5 mb-1">${formatInline(headingMatch[1])}</h4>`,
      );
      continue;
    }

    const ulMatch = line.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        closeList();
        listType = 'ul';
        htmlParts.push('<ul class="list-disc pl-4 space-y-1 my-1.5">');
      }
      htmlParts.push(`<li>${formatInline(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        closeList();
        listType = 'ol';
        htmlParts.push('<ol class="list-decimal pl-4 space-y-1 my-1.5">');
      }
      htmlParts.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    htmlParts.push(`<p class="my-1">${formatInline(line)}</p>`);
  }

  closeList();
  return htmlParts.join('');
}
