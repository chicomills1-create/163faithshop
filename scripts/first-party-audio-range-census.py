#!/usr/bin/env python3
"""Read-only technical range audit; no audio files, no claim of listening quality."""
import concurrent.futures, json, pathlib, re, urllib.request, urllib.parse, time
M=json.loads(pathlib.Path("qa/first-party-audio-source-census.json").read_text())
entries=M["entries"]
assert len(entries)==818
assert sum(x["label"]=="kairo" for x in entries)==349
assert sum(x["label"]=="faith" for x in entries)==469
def allowed(url):
    p=urllib.parse.urlsplit(url)
    return p.scheme=="https" and not p.username and not p.password and not p.port and not p.query and not p.fragment and (
        (p.hostname=="kairobot.ai" and p.path.startswith("/kairo-records/audio/")) or
        (p.hostname=="storage.googleapis.com" and p.path.startswith("/faith-films/assets/audio/")))
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**kw):
        return None
opener=urllib.request.build_opener(NoRedirect)
def probe(url, start, end):
    assert allowed(url), "non-first-party address"
    req=urllib.request.Request(url,headers={"Range":f"bytes={start}-{end}","Accept-Encoding":"identity","User-Agent":"KairoFaithReadOnlyQA/1"})
    with opener.open(req,timeout=15) as r:
        mime=r.headers.get("Content-Type","").split(";")[0].lower()
        cr=r.headers.get("Content-Range","")
        match=re.fullmatch(r"bytes (\d+)-(\d+)/(\d+)",cr)
        assert r.status==206 and match, f"range not honored: {r.status}, {cr}"
        lo,hi,size=map(int,match.groups())
        assert lo==start and hi==min(end,size-1) and hi>=lo and size>1024, "incorrect range or empty file"
        assert mime.startswith("audio/") or mime=="application/octet-stream", f"non-audio MIME: {mime}"
        data=r.read(hi-lo+1)
        assert len(data)==hi-lo+1, "short body"
        return size,mime,data
def check(url):
    out={"url":url,"ok":False}
    try:
        size,mime,data=probe(url,0,1023)
        assert data.startswith(b"ID3") or (len(data)>1 and data[0]==255 and data[1]&224==224), "missing MP3 header"
        tail,_,_=probe(url,size-1024,size-1)
        assert tail==size, "size changed between ranges"
        out.update(ok=True,size=size,mime=mime)
    except Exception as e:
        out["error"]=str(e)[:250]
    return out
urls=sorted({x["url"] for x in entries})
assert len(urls)==808 and all(allowed(u) for u in urls)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    results=list(pool.map(check,urls))
lookup={r["url"]:r for r in results}
report={"scope":"HTTP 206, exact first and last ranges, MP3 header, and MIME only. NOT decode, full playback, track finish, rights clearance or edition proof.","source":M["source"],"unique_urls":len(urls),"passed":sum(r["ok"] for r in results),"failed":sum(not r["ok"] for r in results),"rows":[{**e,"probe":lookup[e["url"]]} for e in entries]}
out=pathlib.Path("qa-first-party-audio-evidence")
out.mkdir(exist_ok=True)
(out/"report.json").write_text(json.dumps(report,indent=2)+"\n")
for label in ["kairo","faith"]:
    rows=[r for r in report["rows"] if r["label"]==label]
    print(label,json.dumps({"references":len(rows),"unique":len({r["url"] for r in rows}),"passing_references":sum(r["probe"]["ok"] for r in rows),"failed_references":sum(not r["probe"]["ok"] for r in rows)}))
for r in results:
    if not r["ok"]: print("FAIL",json.dumps(r))
if report["failed"]: raise SystemExit(1)
