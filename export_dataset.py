import json, sys
from collections import defaultdict
from pathlib import Path
import openpyxl

book = Path(sys.argv[1])
dest = Path(sys.argv[2])
w = openpyxl.load_workbook(book, read_only=True, data_only=True)
groups = defaultdict(list)
for r in list(w['Major cycles'].values)[4:]:
    if not r or not r[0]:
        continue
    i, peak, high, low, close, loss, final = r[:7]
    groups[i].append(dict(peak=peak, high=high, low=low, close=close, loss=loss,
        confirmed=final == 'Yes', days=r[11], recovered=r[15], underwater=r[18], known=r[20]))
indices = [dict(symbol=r[0], name=r[1], asOf=r[5], first=r[4], cycles=groups[r[0]])
    for r in list(w['Overview'].values)[4:] if r and r[0] in groups]
assert len(indices) == len(groups) and sum(len(i['cycles']) for i in indices) == sum(map(len,groups.values()))
tests=[dict(symbol=r[0], rule=r[1], alerts=r[2], events=r[3], baseline=r[4], peers=r[5])
    for r in list(w['Forward test'].values)[4:] if r and r[0]]
dest.write_text(json.dumps(dict(version=1, tests=tests, source=f'Private workbook: {book.name}. Major cycles and Overview worksheets.', indices=indices), ensure_ascii=False), encoding='utf-8')
