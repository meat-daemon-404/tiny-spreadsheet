import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const engine = fileURLToPath(new URL('../main.ts', import.meta.url));

function evaluate(input) {
  const root = mkdtempSync(join(tmpdir(), 'sheet-'));
  try {
    const source = join(root, 'in');
    const target = join(root, 'out');
    mkdirSync(join(source, 'book'), { recursive: true });
    writeFileSync(join(source, 'book', 'workbook.txt'), input);
    execFileSync(process.execPath, [engine], {
      env: { ...process.env, MAKEFUN_INPUT_DIR: source, MAKEFUN_OUTPUT_DIR: target },
      timeout: 5000
    });
    return readFileSync(join(target, 'book', 'values.txt'), 'utf8');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

for (const [label, eol] of [['LF', '\n'], ['CRLF', '\r\n']]) {
  test(label + ': input types, trailing spaces and formula order survive file import', () => {
    const rows = [
      'A1\t2', 'A2\t3.5', 'A3\tFALSE', "A4\t'Hi  ", '',
      'B4\t=A4', 'B1\t=SUM(A1:A2)', 'B2\t=COUNT(A1:A4)', 'B3\t=IF(A3,7,9)', ''
    ];
    assert.equal(evaluate(rows.join(eol)), 'B4\t"Hi  "\nB1\t5.5\nB2\t2\nB3\t9\n');
  });
}

test('mixed-case cells, anchored ranges and literal text', () => {
  const rows = [
    'A1\t5', 'A2\t7', 'b1\t=a1+1', 'B2\t=sum($A$1:$a$2)',
    'C1\t=concat("a1",B1)', 'C2\t=b2/0'
  ];
  assert.equal(evaluate(rows.join('\n')), 'b1\t6\nB2\t12\nC1\t"a16"\nC2\t#DIV/0!\n');
});

test('cycles through mixed-case references still produce #CIRC!', () => {
  assert.equal(evaluate('A1\t=b1\nB1\t=A1\n'), 'A1\t#CIRC!\nB1\t#CIRC!\n');
});
