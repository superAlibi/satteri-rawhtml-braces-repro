/**
 * Minimal repro for Satteri rawHtml curly-brace escaping.
 *
 * Run: pnpm --filter satteri-rawhtml-braces-repro repro
 */
import { markdownToHtml } from 'satteri';
import { mermaid } from '@xingwangzhe/satteri-mermaid';

const MERMAID_SOURCE = `flowchart TD
    C{JWT 合法?}`;

const markdown = `\`\`\`mermaid
${MERMAID_SOURCE}
\`\`\``;

const cases = [
  {
    name: 'literal braces in rawHtml (broken)',
    plugin: {
      name: 'literal-raw-html',
      code(node) {
        if (node.lang === 'mermaid') {
          return { rawHtml: `<pre class="mermaid">${node.value}</pre>` };
        }
      },
    },
    expectIncludes: 'C{JWT 合法?}',
    expectExcludes: "{'{'",
  },
  {
    name: '@xingwangzhe/satteri-mermaid default render (broken)',
    plugin: mermaid(),
    expectIncludes: 'C{JWT 合法?}',
    expectExcludes: "{'{'",
  },
  {
    name: 'HTML entities in rawHtml (workaround)',
    plugin: {
      name: 'entity-raw-html',
      code(node) {
        if (node.lang === 'mermaid') {
          const encoded = node.value.replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
          return { rawHtml: `<pre class="mermaid">${encoded}</pre>` };
        }
      },
    },
    expectIncludes: 'C&#123;JWT 合法?&#125;',
    expectExcludes: "{'{'",
  },
];

let failed = 0;

console.log('Satteri repro: rawHtml curly-brace escaping\n');
console.log('Input Mermaid snippet:\n', MERMAID_SOURCE, '\n');

for (const testCase of cases) {
  const { html } = markdownToHtml(markdown, {
    features: { gfm: true },
    mdastPlugins: [testCase.plugin],
  });

  const includesOk = html.includes(testCase.expectIncludes);
  const excludesOk = !html.includes(testCase.expectExcludes);
  const pass = includesOk && excludesOk;

  console.log(`${pass ? 'PASS' : 'FAIL'}  ${testCase.name}`);
  console.log('  output:', JSON.stringify(html.trim()));
  if (!pass) {
    failed += 1;
    if (!includesOk) console.log(`  missing expected: ${JSON.stringify(testCase.expectIncludes)}`);
    if (!excludesOk) console.log(`  contains broken escape: ${JSON.stringify(testCase.expectExcludes)}`);
  }
  console.log();
}

if (failed > 0) {
  console.log(`Repro complete: ${failed} case(s) show the bug (expected until Satteri fixes rawHtml escaping).`);
  process.exit(1);
}

console.log('All cases passed — bug may be fixed upstream.');
process.exit(0);
