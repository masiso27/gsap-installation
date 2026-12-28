"""narration.wav + a soft generated pad and cue chimes -> mix.wav. usage: python mix.py"""
import json,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
H=os.path.dirname(os.path.abspath(__file__));T=json.load(open(H+'/timeline.json'));SR=48000;n=int(T['dur']*SR);t=np.arange(n)/SR
v=resample_poly(sf.read(H+'/narration.wav')[0],2,1);v=np.pad(v,(0,max(0,n-len(v))))[:n]
L={l['id']:l for l in T['lines']};W=lambda i,w,k=0:[x['s'] for x in L[i]['words'] if x['w'].lower().strip('.,:')==w][k]
f=lambda m:440*2**((m-69)/12);pad=np.zeros((n,2));C=[[50,57,62,66,69],[47,54,62,66,71],[43,55,59,62,69],[45,57,61,64,69]];D=8.0
for k in range(int(T['dur']/D)+1):
    e=np.clip((t-k*D+1.5)/3,0,1)*np.clip(((k+1)*D+1.5-t)/3,0,1);ix=np.nonzero(e)[0]
    if not len(ix):continue
    tt=t[ix];ee=np.sin(e[ix]*np.pi/2)
    for j,m in enumerate(C[k%4]):
        for c in(0,1):
            w=2*np.pi*f(m)*(1+(-1)**c*.0012);pad[ix,c]+=ee*(np.sin(w*tt+j)+.25*np.sin(2*w*tt)+.08*np.sin(3*w*tt))*(.8+.2*np.sin(.5*tt+j+c))/(1+j*.35)
pad=sosfilt(butter(2,1400,fs=SR,output='sos'),pad,axis=0);pad*=.028/np.sqrt((pad**2).mean())
pad*=(np.clip(t/1.5,0,1)*np.clip((T['dur']-t)/2.2,0,1))[:,None]
ch=np.zeros(n)
for at,m in[(W('bio','fires'),74),(L['mult']['s'],69),(L['add']['s'],71),(L['squash']['s'],74),(W('land','zero'),81),(W('net','connect'),78),(W('recipe','multiply'),69),(W('recipe','add'),74),(W('recipe','squash'),78)]:
    i=int(at*SR);tt=t[:min(int(1.8*SR),n-i)];ch[i:i+len(tt)]+=.03*np.exp(-tt*3.2)*np.minimum(1,tt*200)*(np.sin(2*np.pi*f(m)*tt)+.3*np.sin(4*np.pi*f(m)*tt))
v*=.1/np.sqrt((v[abs(v)>.01]**2).mean())
o=v[:,None]+pad*.55+ch[:,None];sf.write(H+'/mix.wav',o/max(1,abs(o).max()/.95),SR)
