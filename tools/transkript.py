"""Schreibt Sprachnachrichten auf (Whisper large-v3-turbo, lokal auf der CPU). Aufruf über tools/tickets.mjs:
   python transkript.py <modellordner> <datei> …   → je Datei eine JSON-Zeile {"datei","text"}"""
import json,subprocess,sys
import numpy as np
import sherpa_onnx
SR=16000
def stuecke(x):
    """Whisper hört höchstens 30 s am Stück: an der leisesten Stelle zwischen 18 und 28 s teilen."""
    while len(x)>28*SR:
        a,f=18*SR,SR//5
        e=np.square(x[a:28*SR]).reshape(-1,f).mean(1)
        c=a+int(e.argmin())*f+f//2
        yield x[:c];x=x[c:]
    if len(x)>SR//2:yield x
d=sys.argv[1]+'/turbo-'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='de',num_threads=4)
for f in sys.argv[2:]:
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True)
    if p.returncode and not p.stdout:print(json.dumps({'datei':f,'fehler':p.stderr.decode()[-300:]}),flush=True);continue
    t=[]
    for s in stuecke(np.frombuffer(p.stdout,'<f4')):
        if np.abs(s).max()<.004:continue # Stille: Whisper erfindet sonst Text
        q=r.create_stream();q.set_option('max_tokens_per_second','25');q.accept_waveform(SR,s);r.decode_stream(q);t.append(q.result.text.strip())
    print(json.dumps({'datei':f,'text':' '.join(t)},ensure_ascii=False),flush=True)
