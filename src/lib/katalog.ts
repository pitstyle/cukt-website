import { createMarkdownProcessor } from '@astrojs/markdown-remark';

export const DRAFT_BANNER_EN =
  'Working draft — archive catalogue under editorial review and verification through 15 February 2027';
export const DRAFT_BANNER_PL =
  'Wersja robocza — katalog archiwalny w trakcie redakcji i weryfikacji do 15 lutego 2027';

export const MKIDN_CREDIT_EN =
  'Realised with a scholarship from the Minister of Culture and National Heritage';
export const MKIDN_CREDIT_PL =
  'Zrealizowano w ramach stypendium Ministra Kultury i Dziedzictwa Narodowego';

const RESEARCH_HEADINGS = new Set(['białe plamy', 'pytania do rozmowy']);

export type KatalogBodyParts = {
  narrativePl: string;
  english: string;
  researchPl: string;
  summaryEn: string;
};

/** Split a katalog markdown body into PL narrative, EN summary, and research notes. */
export function splitKatalogBody(body: string): KatalogBodyParts {
  const sections = splitMarkdownSections(body);
  const narrativeParts: string[] = [];
  const researchParts: string[] = [];
  let english = '';

  for (const section of sections) {
    const key = section.heading.toLowerCase().trim();
    if (key === 'in english') {
      english = section.content.trim();
      continue;
    }
    if (RESEARCH_HEADINGS.has(key)) {
      researchParts.push(`## ${section.heading}\n\n${section.content.trim()}`);
      continue;
    }
    narrativeParts.push(`## ${section.heading}\n\n${section.content.trim()}`);
  }

  return {
    narrativePl: narrativeParts.join('\n\n').trim(),
    english: english.trim(),
    researchPl: researchParts.join('\n\n').trim(),
    summaryEn: extractEnglishSummary(english),
  };
}

function splitMarkdownSections(body: string): Array<{ heading: string; content: string }> {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const sections: Array<{ heading: string; content: string }> = [];
  let currentHeading = '';
  let currentLines: string[] = [];

  const flush = () => {
    if (!currentHeading && currentLines.every((l) => !l.trim())) return;
    if (currentHeading) {
      sections.push({ heading: currentHeading, content: currentLines.join('\n') });
    } else if (currentLines.some((l) => l.trim())) {
      sections.push({ heading: '', content: currentLines.join('\n') });
    }
    currentHeading = '';
    currentLines = [];
  };

  for (const line of lines) {
    const match = /^##\s+(.+)\s*$/.exec(line);
    if (match) {
      flush();
      currentHeading = match[1].trim();
      continue;
    }
    currentLines.push(line);
  }
  flush();
  return sections.filter((s) => s.heading || s.content.trim());
}

function extractEnglishSummary(englishMarkdown: string): string {
  if (!englishMarkdown.trim()) return '';
  const withoutTitle = englishMarkdown
    .replace(/^\*\*[^*]+\*\*\s*/m, '')
    .replace(/^#+\s+.+\n+/m, '')
    .trim();
  const paragraph = withoutTitle.split(/\n\s*\n/)[0] ?? '';
  return paragraph.replace(/\s+/g, ' ').trim();
}

let markdownProcessor: Awaited<ReturnType<typeof createMarkdownProcessor>> | null = null;

async function getProcessor() {
  if (!markdownProcessor) {
    markdownProcessor = await createMarkdownProcessor({
      shikiConfig: { theme: 'css-variables' },
    });
  }
  return markdownProcessor;
}

export async function renderKatalogMarkdown(markdown: string): Promise<string> {
  if (!markdown.trim()) return '';
  const processor = await getProcessor();
  const result = await processor.render(markdown);
  return result.code;
}

export function statusLabel(status: string, lang: 'en' | 'pl'): string {
  if (status.toLowerCase() === 'szkic') {
    return lang === 'en' ? 'DRAFT' : 'SZKIC';
  }
  return status.toUpperCase();
}
