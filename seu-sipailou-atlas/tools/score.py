"""Original 36-bar miniature: separated piano strings, gentle bowed harmonics, outdoor ambience."""
import numpy as np,scipy.signal as sig
from scipy.io.wavfile import write
from pathlib import Path
dest=Path(__file__).parent
rg=np.random.default_rng(8245)
sr=48000; N=sr*116; period=2*np.pi
music=np.zeros((N,2),np.float32)
air=np.zeros_like(music)
def wave(t,d):return np.sin(period*t*d)
def hz(m):return 440*2**((m-69)/12)
def mix(buf,time,array,pan=.5,vol=1):
 i=int(sr*time);end=min(i+len(array),N)
 if i>=N:return
 buf[i:end,0]+=array[:end-i]*np.cos(pan*np.pi/2)*vol
 buf[i:end,1]+=array[:end-i]*np.sin(pan*np.pi/2)*vol
def band(x,a,b):return sig.sosfilt(sig.butter(2,[a,b],fs=sr,output='sos',btype='band'),x)
def key(time,m,g=.15,len_=2.85,touch=.7):
 f=hz(m);dur=min(7.2,len_+1.55)
 t=np.arange(int(dur*sr))/sr
 # Soft paired tines with varying hammer transients and a short, inharmonic strike
 x=np.zeros(len(t))
 for k,amp in enumerate([1,.456,.188,.118,.057,.037,.017,.014,.009],1):
  tone=f*k*np.sqrt(1+.000149*k*k)
  ph=period*tone*t+rg.uniform(0,.25)
  x+=amp*touch**(k-1)*(.576*np.sin(ph)+.424*np.sin(ph*(1+.00089+rg.uniform(-.00024,.00024))))*np.exp(-t*(.57+.22*(f/450)**.6+.33*(k-1)**1.21))
 x+=.043*np.exp(-t*16.6)*wave(t,f*3.014)
 x*=(-np.expm1(-t*260))*np.exp(-np.maximum(0,t-len_)*3.3)
 mix(music,time,x, np.clip(.47+(m-60)*.009+rg.normal(0,.045),.19,.78),g*rg.uniform(.92,1.05))
def bow(time,m,length,g):
 t=np.arange(int((length+1.7)*sr))/sr
 env=(1-np.exp(-t*1.58))**1.86*np.exp(-np.maximum(0,t-(length-.83))*1.86)
 f=hz(m)
 for side in [-1,1]:
  phase=period*f*t*(1+side*.00147)+.12*np.sin((3.7+rg.random())*t)+.054*np.sin(period*(4.31+rg.uniform(0,.34))*t)
  v=np.sin(phase)+.27*np.sin(phase*2)+.12*np.sin(phase*3)+.046*np.sin(phase*4)+.037*np.sin(phase*5)
  mix(music,time,v*env,.5+side*.29,g*.57)
chords=[
 (43,50,59,62,69),(38,45,54,62,64),(40,47,55,59,66),(36,43,52,59,62),
 (45,52,55,60,64),(38,45,57,62,67),(43,50,59,62,69),(42,50,57,62,64),
 (40,47,55,59,66),(36,43,52,59,62),(43,50,57,59,62),(38,45,54,57,64),
 (36,43,52,55,62),(38,45,54,62,64),(40,47,55,59,62),(35,42,54,57,62),
 (36,43,52,59,62),(43,50,55,59,62),(45,52,55,60,64),(38,45,55,57,62),
 (40,47,55,59,66),(36,43,55,59,64),(38,45,54,57,62),(43,50,55,59,62)]
melody=[
 [(0,71,1.2),(1.55,69,.55),(2.32,67,1.34)],[(.37,64,.79),(1.18,62,1.73)],
 [(.08,67,.66),(.88,71,.92),(2.16,74,1.41)],[(.71,76,1.34),(2.39,74,1.1)],
 [(.02,72,.75),(.83,71,.75),(1.65,69,1.26)],[(.1,67,1.04),(1.63,66,1.4)],
 [(0,67,1.68),(1.7,74,.58),(2.52,71,.87)],[(.3,69,1.92)],
 [(0,71,1.06),(1.17,74,.9),(2.32,76,1.31)],[(.31,79,1.04),(1.53,76,.6),(2.36,74,.84)],
 [(.13,71,1.44),(1.62,69,.69),(2.44,67,.82)],[(.29,66,1.4),(2.01,62,1.29)],
 [(0,64,1.55),(1.65,67,.82),(2.43,71,1.12)],[(.46,74,1.41),(2.1,69,1.13)],
 [(.19,71,.74),(.96,67,1.43)],[(.55,66,1.32),(2.12,62,1.21)],
 [(0,64,.73),(.81,67,.63),(1.61,71,.75),(2.35,74,1.16)],[(.08,79,1.36),(1.59,78,.79),(2.5,74,.76)],
 [(.28,76,1.1),(1.84,72,.6),(2.5,71,1.05)],[(.11,69,1.57),(2.09,74,1.1)],
 [(.36,76,1.28),(1.67,74,.61),(2.42,71,.91)],[(.03,67,1.38),(1.62,64,1.07)],
 [(.1,62,.98),(1.59,66,.59),(2.44,69,.87)],[(0,67,3.55),(.88,74,2.59),(1.65,79,2.12)]]
# A second, quieter theme for the matching facades; bring the opening back on the aerial.
bridgeChords=[
 (36,43,52,55,62),(38,45,54,57,64),(35,42,54,59,62),(40,47,55,59,66),
 (45,52,55,60,64),(38,45,54,62,64),(43,50,55,59,62),(42,50,57,62,64),
 (36,43,52,59,62),(38,45,54,57,64),(40,47,55,59,62),(38,45,55,57,62)]
bridgeMelody=[
 [(.21,67,1.5),(1.85,71,1.)],[(.05,69,.93),(1.1,66,.73),(2.4,62,1.38)],
 [(.44,66,.93),(1.65,71,1.5)],[(.35,67,1.53),(2.18,64,.91)],
 [(.16,64,1.42),(1.89,67,1.07)],[(.33,66,1.36),(1.96,69,.83),(2.64,71,.61)],
 [(.16,74,1.69),(2.24,71,1.16)],[(.78,69,1.32),(2.42,66,.8)],
 [(.11,67,.88),(.93,71,1.2),(2.54,74,.61)],[(.25,76,.94),(1.56,74,1.31)],
 [(.06,71,1.28),(1.82,67,.68),(2.54,64,.61)],[(.31,62,1.83),(2.16,66,.72)]]
chords[16:16]=bridgeChords;melody[16:16]=bridgeMelody
for j,notes in enumerate(chords):
 t=.43+3.159*j
 intensity=[.68,.75,.78,.84,.9,.86,.77,.65,.64,.78,.91,.93,.98,1,.88,.82,.79,.76,.72,.68,.67,.68,.75,.76,.82,.84,.81,.74,.87,1,.98,1,1.04,.94,.82,.78][j]
 key(t,notes[0],.126*intensity,3.22,.81)
 if j in (4,8,12,16,24,28,32,35):key(t+.042,notes[0]+12,.064*intensity,3.6)
 pat=[(1,1),(2,2),(3,3),(5,1),(6,2),(7,3)] if j%4!=3 else [(1,1),(2,3),(4,2),(6,1)]
 if j in (0,1,7,8,14,15,18,19,20,21,22,23,34):pat=[(2,1),(4,2),(6,3)]
 if j==35:pat=[(.28,1),(.58,2),(.85,3)]
 for k,(beat,n) in enumerate(pat):
  key(t+beat*.4+rg.uniform(-.018,.018),notes[n],(.067 if k%2 else .08)*intensity,1.8,.68)
 for k,(offset,m,length) in enumerate(melody[j]):
  key(t+offset+.021,m,(.145 if k==0 else .119)*intensity,length+.49,.79)
 if j>1:
  for i in [0,2,3]:
   bow(t-.251,notes[i],3.7 if j!=35 else 3.2,(.040 if i==0 else .023)*intensity)
 if j in (4,9,10,12,13,17,22,24,25,28,29,32,33,35):bow(t-.36,notes[3]+12,3.9,.0192*intensity)
for i in range(2):
 x=music[:,i].copy()
 revT=np.arange(int(sr*3.7))/sr
 imp=band(rg.normal(0,1,len(revT)),180,6000)*np.exp(-revT*2.23)*(1-np.exp(-revT*29))
 imp/=np.sqrt((imp**2).sum())
 for d,a in [(.035,.112),(.071,.12),(.103,.08),(.23,.059)]:
  imp[int((d+i*.004)*sr)]+=a
 music[:,i]+=.31*sig.fftconvolve(x,imp,mode='full')[:N]
 music[:,i]=band(music[:,i],39,9200)
# Flight ambience: airy passes, a soft stir in the canopy, and spray in the pool orbit.
def ambient(at,dur,low,high,amp,pan):
 t=np.arange(int(dur*sr))/sr
 noise=band(rg.normal(0,1,len(t)),low,high)
 noise/=noise.std()
 fade=np.sin(t*np.pi/dur)**2
 mix(air,at,noise*fade,pan,amp)
for k in [0,1]:
 ambient(.1,115,80,520,.0044,.16+.67*k)
 ambient(2.7,23.7,650,4300,.0047,.052+.84*k)
 ambient(20.21,16.13,680,8520,.0135,.089+.82*k)
 ambient(22.25,11.72,145,1900,.0066,.15+.72*k)
 for start,duration,amp in [(2.7,5,.0066),(7.4,7.7,.0053),(13,8.8,.008),(23,6.34,.005),(28,6,.006),(37,9.6,.0075),(49,7.43,.004),(59,7.83,.005),(71,9.52,.0055),(80,12,.007),(95,14,.007)]:
  ambient(start+.235*k,duration,75,910,amp,.1+k*.8)
for i in range(320):
 t=rg.uniform(20.8,34.45);g=np.exp(-((t-27.55)/3.47)**2)
 length=rg.uniform(.036,.132);tt=np.arange(int(sr*length))/sr
 f=rg.uniform(670,3070)
 drop=wave(tt,f*(1+.96*tt))*np.exp(-tt*78)*np.sin(np.pi*tt/length)
 mix(air,t,drop,rg.random(),g*rg.uniform(.003,.016))
for i in range(90):ambient(rg.uniform(5.39,22.45),rg.uniform(.115,.49),1200,5800,rg.uniform(.0009,.0037),rg.random())
t=np.arange(N)/sr
master=(music+air)*np.minimum(1,t/.84)[:,None]*np.minimum(1,(116-t)/4.48)[:,None]**1.62
master=np.tanh(master*1.23)
master*=.872/np.max(np.abs(master))
print('Peak and RMS dBFS:',20*np.log10(np.max(abs(master))),20*np.log10(np.mean(master**2)**.5))
write(dest/'autumn.wav',sr,(master*32767).astype('<i2'))
