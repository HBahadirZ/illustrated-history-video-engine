import glob,os,subprocess,sys
src,dst=sys.argv[1],sys.argv[2]
fs=sorted(glob.glob(src+'/*.png')); os.makedirs(dst,exist_ok=True)
for f in glob.glob(dst+'/*'): os.remove(f)
for i in range(0,len(fs),4):
    d='out/tmp_sheet'; os.makedirs(d,exist_ok=True)
    for g in glob.glob(d+'/*'): os.remove(g)
    for f in fs[i:i+4]: os.symlink(os.path.abspath(f), os.path.join(d,os.path.basename(f)))
    subprocess.run(['python3','sheet.py',d,f'{dst}/s{i//4:02d}.jpg','2'])
print(sorted(os.listdir(dst)))
