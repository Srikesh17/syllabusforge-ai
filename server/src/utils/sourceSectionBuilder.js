export function buildSourceSections(content) {
  if (!content || typeof content !== 'string') {
    return [];
  }

  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const rawBlocks = normalized.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const sections = [];

  let buffer = '';
  let index = 1;

  for (const block of rawBlocks) {
    if (buffer.length + block.length + 2 <= 1200) {
      buffer = buffer ? `${buffer}\n\n${block}` : block;
    } else {
      if (buffer) {
        sections.push({
          sectionId: `section-${index++}`,
          text: buffer
        });
      }
      if (block.length > 1200) {
        const lines = block.split('\n');
        let lineBuf = '';
        for (const line of lines) {
          if (lineBuf.length + line.length + 1 <= 1200) {
            lineBuf = lineBuf ? `${lineBuf}\n${line}` : line;
          } else {
            if (lineBuf) {
              sections.push({
                sectionId: `section-${index++}`,
                text: lineBuf
              });
            }
            lineBuf = line;
          }
        }
        buffer = lineBuf;
      } else {
        buffer = block;
      }
    }
  }

  if (buffer) {
    sections.push({
      sectionId: `section-${index++}`,
      text: buffer
    });
  }

  return sections;
}

export function formatSectionsForPrompt(sections) {
  return sections
    .map((s) => `[${s.sectionId}]\n${s.text}`)
    .join('\n\n');
}
