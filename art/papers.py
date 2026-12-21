"""Seamless-enough aged paper textures. blender -b -P art/papers.py -- <outdir>"""
import bpy, sys, numpy as np
OUT = sys.argv[-1]; N = 640; rng = np.random.default_rng(1998)
def noise(freq, oct=5):
    f = np.fft.fftfreq(N)[:,None]**2 + np.fft.fftfreq(N)[None,:]**2; f[0,0] = 1; k = np.sqrt(f)*N
    a = np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))/(1+(k/freq)**2)**1.1).real; a -= a.min(); return a/a.max()
def save(name, base, stain, fibre, crease, dark):
    y, x = np.mgrid[0:N,0:N]/N; img = np.ones((N,N,4), np.float32); g = np.ones((N,N))
    g -= stain*np.clip(noise(5)-.45,0,1); g -= fibre*(noise(90)-.5); g += fibre*.5*(rng.random((N,N))-.5)
    e = np.minimum(np.minimum(x,1-x),np.minimum(y,1-y)); g -= dark*np.exp(-e*16)*(.5+noise(8))
    for p, ax in crease: d = (y if ax else x)-p-(noise(4)-.5)*.004; g += .07*np.exp(-(d*260)**2)-.10*np.exp(-((d-.006)*150)**2)
    tint = np.array(base); w = np.clip(1-g,0,1)[...,None]; img[...,:3] = np.clip(tint*g[...,None]*(1-w*np.array([.0,.12,.32])),0,1)
    i = bpy.data.images.new(name, N, N); i.colorspace_settings.name = 'sRGB'; i.pixels.foreach_set(img.astype(np.float32).ravel()); i.filepath_raw = f'{OUT}/{name}.jpg'; i.file_format = 'JPEG'; i.save()
save('paper',(.90,.85,.74),.30,.07,[(.5,1),(.33,0)],.20); save('news',(.80,.75,.63),.34,.14,[(.5,1)],.26); save('receipt',(.93,.90,.84),.16,.05,[(.4,1)],.10)
save('kraft',(.74,.57,.36),.30,.12,[],.20); save('sticky',(.95,.84,.42),.12,.04,[],.10); save('print',(.88,.88,.80),.14,.05,[(.66,1)],.12)
