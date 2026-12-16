from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
plan = root / 'docs/PLAN.md'
before = plan.read_text(encoding='utf-8')
mode = sys.argv[1]
with (root / f'tmp/PLAN-before-krupanj-audio-{mode}.md').open('x', encoding='utf-8') as f:
    f.write(before)
row, = [line for line in before.splitlines(keepends=True) if line.startswith('| 16 |')]
if mode == 'claim':
    assert '| Claude | 📋 TODO |' in row
    new = row.replace('| Claude | 📋 TODO |', '| Codex | 🔄 In progress |')
    after = before.replace(row, new, 1)
    assert after.replace(new, row, 1) == before
else:
    start = before.index('<a id="krupanj-enemy-fire-sound"></a>')
    end = before.index('<a id="instanced-copies"></a>', start)
    section = before[start:end]
    assert section.count('\n## ') == 1
    after = before.replace(row, '', 1).replace(section, '', 1)
    header = '**Kvarovi**\n\n| # | ID | Posao | Ko | Status |\n|---|---|---|---|---|\n\n'
    after = after.replace(header, '', 1)
    assert after == (before[:start].replace(row, '', 1) + before[end:]).replace(header, '', 1)
assert plan.read_text(encoding='utf-8') == before
plan.write_text(after, encoding='utf-8')
assert plan.read_text(encoding='utf-8') == after
print('Only the audio task changed:', mode)
