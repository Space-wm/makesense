"""Build the public web version (GitHub Pages) into site/.
Same index.html as the Claude artifact, plus a CSP that only lets the page talk to the four AI APIs."""
import os,shutil,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=os.path.join(R,'site')
shutil.rmtree(O,ignore_errors=True);os.makedirs(O)
s=open(os.path.join(R,'index.html'),encoding='utf8').read()
# fonts from this site, not Google: visitors' IPs stay with GitHub only
s=s.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n','',1)
s=s.replace('<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">','<link href="fonts/noto.css" rel="stylesheet">',1)
assert 'fonts.googleapis' not in s
# allow exactly the one inline script (its hash), nothing injected later
import hashlib,base64
scripts=re.findall(r'<script>([\s\S]*?)</script>',s);assert len(scripts)==1
h=base64.b64encode(hashlib.sha256(scripts[0].encode('utf8')).digest()).decode()
CSP=("default-src 'self'; script-src 'sha256-"+h+"'; style-src 'self' 'unsafe-inline'; "
     "font-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; "
     "connect-src 'self' blob: data: https://api.openai.com https://api.anthropic.com https://generativelanguage.googleapis.com https://openrouter.ai; "
     "worker-src 'self' blob:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'")
s=s.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="'+CSP+'">\n<meta name="referrer" content="no-referrer">',1)
assert 'Content-Security-Policy' in s
open(os.path.join(O,'index.html'),'w',encoding='utf8').write(s)
for f in ['first_color.mp4','first_color.jpg','first_mono.mp4','first_mono.jpg','Make_sense_GPT.md']:shutil.copy(os.path.join(R,f),O)
shutil.copytree(os.path.join(R,'first'),os.path.join(O,'first'))
shutil.copytree(os.path.join(R,'web_assets','fonts'),os.path.join(O,'fonts'))
open(os.path.join(O,'.nojekyll'),'w').close()
shutil.copy(os.path.join(R,'web_assets','README.md'),os.path.join(O,'README.md'))
print('site/ ready:',sorted(os.listdir(O)))
