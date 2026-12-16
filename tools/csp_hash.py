# Recompute the CSP script-src hash after editing the <script> in index.html.
# Usage: python3 tools/csp_hash.py index.html
import re,hashlib,base64,sys
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
m=re.search(r'<script>(.*?)</script>',s,re.S)
h=base64.b64encode(hashlib.sha256(m.group(1).encode('utf-8')).digest()).decode()
old=re.search(r"script-src 'sha256-[^']+'",s).group(0)
s=s.replace(old,"script-src 'sha256-"+h+"'")
open(p,'w',encoding='utf-8').write(s); print(old,'->',h)
