# Satteri `rawHtml` 花括号转义 — 最小复现

## 问题

Satteri 在把 MDAST `rawHtml` 节点序列化为 HTML 时，会把字面量 `{` / `}` 转成 `{'{'}` / `{'}'}`。这会破坏 Mermaid 菱形节点等依赖花括号的语法。

## 复现

```bash
pnpm install
pnpm --filter satteri-rawhtml-braces-repro repro
```

预期：**前两个用例 FAIL**（证明 bug 存在），第三个用例 PASS（`&#123;` / `&#125;` 实体可绕过）。

## 最小输入

````markdown
```mermaid
flowchart TD
    C{JWT 合法?}
```
````

## 实际输出（节选）

```html
<pre class="mermaid">flowchart TD
    C{'{'}JWT 合法?{'}'}</pre>
```

## 期望输出

```html
<pre class="mermaid">flowchart TD
    C{JWT 合法?}</pre>
```

## 责任边界

| 组件 | 是否有责 |
|------|----------|
| Markdown 作者 | 否 |
| Mermaid | 否 |
| `@xingwangzhe/satteri-mermaid` | 否（仅生成 `rawHtml`） |
| **`satteri`** | **是**（`rawHtml` → HTML 序列化） |

## 上游 issue

可向 [bruits/satteri](https://github.com/bruits/satteri) 提交，附上本目录与 `pnpm repro` 输出。

## 临时规避

在写入 `rawHtml` 前将 `{` / `}` 替换为 `&#123;` / `&#125;`（见 `entity-raw-html` 用例）。
