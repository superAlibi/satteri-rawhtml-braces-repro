/**
 * Vitest repro for Satteri rawHtml curly-brace escaping.
 *
 * Run: pnpm test
 */
import { describe, expect, it } from 'vitest';
import { markdownToHtml } from 'satteri';
import { mermaid } from '@xingwangzhe/satteri-mermaid';

const MERMAID_SOURCE = `flowchart TD
    C{JWT 合法?}`;

const markdown = `\`\`\`mermaid
${MERMAID_SOURCE}
\`\`\``;

function render(plugin) {
  const { html } = markdownToHtml(markdown, {
    features: { gfm: true },
    mdastPlugins: [plugin],
  });
  return html.trim();
}

describe('Satteri rawHtml curly-brace escaping', () => {
  it('preserves literal braces in rawHtml', () => {
    const html = render({
      name: 'literal-raw-html',
      code(node) {
        if (node.lang === 'mermaid') {
          return { rawHtml: `<pre class="mermaid">${node.value}</pre>` };
        }
      },
    });

    expect(html).toContain('C{JWT 合法?}');
    expect(html).not.toContain("{'{'");
  });

  it('preserves braces with @xingwangzhe/satteri-mermaid default render', () => {
    const html = render(mermaid());

    expect(html).toContain('C{JWT 合法?}');
    expect(html).not.toContain("{'{'");
  });

  it('workaround: HTML entities in rawHtml preserve braces', () => {
    const html = render({
      name: 'entity-raw-html',
      code(node) {
        if (node.lang === 'mermaid') {
          const encoded = node.value.replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
          return { rawHtml: `<pre class="mermaid">${encoded}</pre>` };
        }
      },
    });

    expect(html).toContain('C&#123;JWT 合法?&#125;');
    expect(html).not.toContain("{'{'");
  });
});
