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

test('names cannot borrow a cell value or create a false dependency', () => {
  const rows = [
    'A1\t12', 'B1\t=A1_total', 'C1\t=C1.label', 'D1\t=A1(2)',
    'E1\t=A0', 'F1\t=A01', 'G1\t=A1000', 'H1\t=SUM($Z$999:$z$998)', 'Z999\t4'
  ];
  assert.equal(evaluate(rows.join('\n')),
    'B1\t#NAME?\nC1\t#NAME?\nD1\t#NAME?\nE1\t#NAME?\nF1\t#NAME?\nG1\t#NAME?\nH1\t4\n');
});

test('unknown calls respect error order, lazy branches and real references', () => {
  const rows = [
    'A1\t=_xlfn.FOO(1/0)', 'B1\t=IF(FALSE,A1(7),8)',
    'C1\t=1/0+A1_total', 'D1\t=UNKNOWN.FN(D1)', 'E1\t=TRUE.extra'
  ];
  assert.equal(evaluate(rows.join('\n')),
    'A1\t#NAME?\nB1\t8\nC1\t#DIV/0!\nD1\t#CIRC!\nE1\t#NAME?\n');
});
