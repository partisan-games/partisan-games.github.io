from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
plan = root / 'docs/PLAN.md'
before = plan.read_text(encoding='utf-8')
mode = sys.argv[1]
with (root / f'tmp/PLAN-before-neretva-variety-{mode}.md').open('x', encoding='utf-8') as f:
    f.write(before)
rows = [line for line in before.splitlines(keepends=True) if line.startswith('| 17 |')]
assert len(rows) == 1
row = rows[0]
if mode == 'claim':
    assert '| Claude | 📋 TODO |' in row
    replacement = row.replace('| Claude | 📋 TODO |', '| Codex | 🔄 In progress |')
    after = before.replace(row, replacement, 1)
    assert after.replace(replacement, row, 1) == before
else:
    start = before.index('<a id="neretva-enemy-variety"></a>')
    end = before.index('<a id="krupanj-enemy-fire-sound"></a>', start)
    section = before[start:end]
    assert section.count('\n## ') == 1
    after = before.replace(row, '', 1).replace(section, '', 1)
    assert after == before[:start].replace(row, '', 1) + before[end:]
assert plan.read_text(encoding='utf-8') == before
plan.write_text(after, encoding='utf-8')
assert plan.read_text(encoding='utf-8') == after
print('Only requested plan item changed:', mode)
