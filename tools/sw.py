#!/usr/bin/env python3
# Service Worker auffrischen: VERSION +1 und APP_FILES aus den Dateien im Repo neu erzeugen.
# Aufruf im Projektordner: python3 tools/sw.py
import re, subprocess

AUSSER = re.compile(r'^(lernzettel|tests|docs|supabase|tools|\.claude)/|\.md$|^\.|^sw\.js$')
dateien = subprocess.run(['git', 'ls-files', '--cached', '--others', '--exclude-standard'],
                         capture_output=True, text=True, check=True).stdout.split('\n')
dateien = sorted(d for d in dateien if d and not AUSSER.search(d))

s = open('sw.js').read()
s, n = re.subn(r"const VERSION = 'v(\d+)'", lambda m: f"const VERSION = 'v{int(m[1]) + 1}'", s)
liste = "const APP_FILES = [\n  './',\n" + ''.join(f"  './{d}',\n" for d in dateien)
s, k = re.subn(r"const APP_FILES = \[\n.*?(?=  // Supabase-Bibliothek)", liste, s, flags=re.S)
assert n == 1 and k == 1, 'sw.js: VERSION oder APP_FILES nicht gefunden'
open('sw.js', 'w').write(s)
print(re.search(r"VERSION = '(v\d+)'", s)[1], len(dateien) + 1, 'Dateien')
