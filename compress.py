"""Compress the classic game script, keeping the page and its notices intact."""
import base64,gzip
from pathlib import Path
START='/*sf-pack*/"'
END='"/*sf-end*/'
def pack(html):
 end=html.rindex('</script>')
 begin=html.rindex('<script>',0,end)+8
 data=base64.b64encode(gzip.compress(html[begin:end].encode(),compresslevel=6,mtime=0)).decode()
 loader="""(async()=>{
 const encoded="""+START+data+END+""";
 const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
 const source=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 const script=document.createElement('script');
 script.textContent=source;
 document.body.append(script);
 script.remove();
})().catch(err=>{document.body.textContent='Utilise un navigateur récent avec WebGL2 et DecompressionStream. '+err;});"""
 return html[:begin]+loader+html[end:]
def unpack(html):
 if START not in html:return html
 begin=html.index(START)
 end=html.index(END,begin)
 return html[:html.rindex('<script>',0,begin)+8]+gzip.decompress(base64.b64decode(html[begin+len(START):end])).decode()+html[html.index('</script>',end):]
