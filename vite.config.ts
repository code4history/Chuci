import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { readFileSync } from 'fs';

const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'));
const isPackageBuild = process.env.BUILD_MODE === 'package';

/** `'cc-swiper': CcSwiper;` のような 1 行の宣言。前後の空白は残すので行ごとに照合する */
const declarationLine = /^\s*(['"])([^'"]+)\1\s*:\s*.+;\s*$/;

function declarationName(line: string): string {
  return declarationLine.exec(line)?.[2] ?? '';
}

function declarationNames(text: string): string[] {
  return text.split('\n').flatMap((line) => {
    const name = declarationName(line);
    return name ? [name] : [];
  });
}

function byName(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function braceEnd(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i + 1;
  }
  return text.length;
}

/** `interface HTMLElementTagNameMap` の中の宣言行を名前の昇順に並べ替える */
function sortTagNameMapMembers(block: string): string {
  const match = /interface HTMLElementTagNameMap\s*\{/.exec(block);
  if (!match) return block;
  const bodyStart = match.index + match[0].length;
  const bodyEnd = braceEnd(block, match.index + match[0].length - 1) - 1;
  const lines = block.slice(bodyStart, bodyEnd).split('\n');
  const slots: number[] = [];
  const members: string[] = [];
  lines.forEach((line, index) => {
    if (!declarationLine.test(line)) return;
    slots.push(index);
    members.push(line);
  });
  if (slots.length < 2) return block;
  members.sort((a, b) => byName(declarationName(a), declarationName(b)));
  slots.forEach((slot, i) => {
    lines[slot] = members[i];
  });
  return block.slice(0, bodyStart) + lines.join('\n') + block.slice(bodyEnd);
}

/**
 * `declare global` の並びを build ごとに一定にする。
 *
 * vite-plugin-dts の `bundleTypes`（api-extractor）が束ねる順が不定で、
 * `dist/index.d.ts` の `declare global` が build ごとに入れ替わる。
 * 生成後に宣言単位（`declare global` ブロックと `HTMLElementTagNameMap` の中の行）を
 * タグ名の昇順へ並べ替えて決定化する。それ以外の文字列はそのまま残す。
 */
// 前提: declare global の各ブロックは 1 メンバー 1 行でコメントを持たない（vite-plugin-dts の今の出力）。
// この前提が崩れるとコメントの付き先がずれたり、並べ替えが効かなくなる（中身は落ちない）。
export function canonicalizeDeclareGlobal(content: string): string {
  type Block = { start: number; end: number; text: string; key: string };
  const blocks: Block[] = [];
  const opener = /declare global\s*\{/g;
  let match: RegExpExecArray | null;
  while ((match = opener.exec(content)) !== null) {
    const start = match.index;
    const end = braceEnd(content, start + match[0].length - 1);
    const text = sortTagNameMapMembers(content.slice(start, end));
    const names = declarationNames(text);
    blocks.push({ start, end, text, key: names.length ? names.join('\n') : text });
    opener.lastIndex = end;
  }
  if (blocks.length === 0) return content;
  const ordered = [...blocks].sort((a, b) => byName(a.key, b.key));
  let out = content.slice(0, blocks[0].start);
  for (let i = 0; i < blocks.length; i++) {
    if (i > 0) out += content.slice(blocks[i - 1].end, blocks[i].start);
    out += ordered[i].text;
  }
  return out + content.slice(blocks[blocks.length - 1].end);
}

export default defineConfig({
  base: './',
  build: isPackageBuild ? {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es', 'umd'],
      name: 'Chuci',  // UMDグローバル変数名
      fileName: (format) => {
        switch(format) {
          case 'es':
            return 'chuci.js';
          case 'umd':
            return 'chuci.umd.js';
          default:
            return `chuci.${format}.js`;
        }
      }
    },
    rollupOptions: {
      external: [],
      output: {
        globals: {}
      }
    },
    copyPublicDir: false
  } : {
    outDir: 'dist-demo',
    emptyOutDir: true
  },
  plugins: [
    ...(isPackageBuild ? [
      dts({
        outDir: 'dist',
        exclude: ['tests', 'node_modules'],
        bundleTypes: true,
        skipDiagnostics: true,
        tsconfigPath: './tsconfig.json',
        logLevel: 'silent',
        insertTypesEntry: true,
        staticImport: true,
        copyDtsFiles: true,
        beforeWriteFile(_filePath, content) {
          return { content: canonicalizeDeclareGlobal(content) };
        }
      })
    ] : [])
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts']
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src')
    }
  },
  define: {
    'import.meta.env.APP_VERSION': JSON.stringify(packageJson.version)
  }
});