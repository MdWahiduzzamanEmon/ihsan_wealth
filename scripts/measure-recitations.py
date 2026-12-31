# The size of every surah's recitation, for src/lib/recitation-sizes.json:
#   python3 -I scripts/measure-recitations.py > src/lib/recitation-sizes.json
import json, sys, urllib.request, concurrent.futures as cf
UA = {"User-Agent": "generic-client"}
def get(url, method="GET"):
    for attempt in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, method=method, headers=UA), timeout=30)
        except Exception:
            if attempt == 3: raise
def full(u):
    return "https:" + u if u.startswith("//") else (u if u.startswith("http") else "https://verses.quran.com/" + u)
def size(u):
    return int(get(u, "HEAD").headers["content-length"])
out = {}
with cf.ThreadPoolExecutor(16) as pool:
    for r in (7, 1, 2, 4):
        kb = []
        for s in range(1, 115):
            files = json.load(get(f"https://api.quran.com/api/v4/recitations/{r}/by_chapter/{s}?per_page=300"))["audio_files"]
            kb.append(round(sum(pool.map(size, [full(f["url"]) for f in files])) / 1000))
        out[str(r)] = kb
        print(r, "total MB", sum(kb) // 1000, file=sys.stderr, flush=True)
print(json.dumps(out, separators=(",", ":")))
