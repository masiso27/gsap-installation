"""script.json -> clips/*.wav, narration.wav, timeline.json (word times by forced alignment).
usage: python voice.py <kokoro model dir>   needs: kokoro-onnx soundfile pocketsphinx scipy"""
import json,sys,re,os,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor
M=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(H+'/script.json')); SR=24000
def synth(ls):
    from kokoro_onnx import Kokoro
    k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin'); out=[]
    for l in ls:
        s,_=k.create(l['say'],voice=J['voice'],speed=J['speed']); out.append((l['id'],s))
    return out
def norm(w): return re.sub(r"[^a-z']",'',w.lower())
def align(say,s):
    from pocketsphinx import Decoder
    from scipy.signal import resample_poly
    x=(np.clip(resample_poly(s,2,3),-1,1)*32000).astype(np.int16).tobytes()
    d=Decoder(samprate=16000,loglevel='FATAL')
    for w,p in {'sigmoid':'S IH G M OY D','ai':'EY AY','nudges':'N AH JH IH Z','neuron':'N UH R AA N','neurons':'N UH R AA N Z'}.items():
        if d.lookup_word(w) is None: d.add_word(w,p,True)
    toks=say.split(); ws=[norm(t) for t in toks]
    miss=[w for w in ws if d.lookup_word(w) is None]
    if miss: raise SystemExit(f'not in dictionary: {miss}')
    d.set_align_text(' '.join(ws)); d.start_utt(); d.process_raw(x,full_utt=True); d.end_utt()
    segs=[(re.sub(r'\(\d+\)','',g.word),g.start_frame/100,(g.end_frame+1)/100) for g in d.seg() if g.word[0] not in '<[']
    assert [g[0] for g in segs]==ws,(ws,segs)
    return [{'w':t,'s':g[1],'e':g[2]} for t,g in zip(toks,segs)]
if __name__=='__main__':
    os.makedirs(H+'/clips',exist_ok=True); L=J['lines']
    with ProcessPoolExecutor(2) as ex: C=dict(sum(ex.map(synth,[L[::2],L[1::2]]),[]))
    t=J['lead']; T=[]; parts=[]
    for l in L:
        s=C[l['id']]; nz=np.where(abs(s)>.008)[0]; s=s[max(0,nz[0]-600):nz[-1]+2400]
        sf.write(f"{H}/clips/{l['id']}.wav",s,SR)
        ws=align(l['say'],s); d=len(s)/SR
        T.append({'id':l['id'],'say':l['say'],'cap':l.get('cap',l['say']),'s':round(t,3),'e':round(t+d,3),'words':[{'w':w['w'],'s':round(w['s']+t,2),'e':round(w['e']+t,2)} for w in ws]})
        parts.append((t,s)); t+=d+l['gap']
    dur=round(t+J['tail'],2); a=np.zeros(int(dur*SR)+1)
    for o,s in parts: i=int(o*SR); a[i:i+len(s)]+=s
    sf.write(H+'/narration.wav',a,SR); json.dump({'dur':dur,'lines':T},open(H+'/timeline.json','w'),indent=1)
    print(dur); [print(x['id'],x['s'],x['e'],' '.join(f"{w['w']}@{w['s']}" for w in x['words'])) for x in T]
