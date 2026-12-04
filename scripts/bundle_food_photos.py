import time,urllib.error,os
import pathlib,json,urllib.request,urllib.parse,concurrent.futures,io,hashlib,re,html
from PIL import Image,ImageOps
queries={"Xihe Village Restaurant and Bar":"Peking duck","Saigon Mama":"Pho bo","Kowloon Icehouse":"Hong Kong French toast","Yulan Korean Barbecue":"Korean barbecue","Northeast People's iron pot stew":"Chinese iron pot stew","ค้นหาร้านเบเกอรี่ในเมือง":"Bakery bread","Wanda Jin Lobby Bar":"Afternoon tea pastries","Ji Café":"Chinese hot pot","Maru Korean Restaurant":"Korean bibimbap","Sheraton Lobby Lounge":"Coffee cup","Sanlitun MianGuan 2":"Chinese hand pulled noodles","Du Hsiao Yueh":"Danzai noodles","HEYTEA":"Fruit tea drink","Fei Niao Zhi Cha":"Matcha tea wagashi","Butterful & Creamorous":"Croissant","Bad Farmers":"Pain au chocolat","Tienstiens":"French patisserie cakes","Shengyongxing":"Peking duck","Jingzun":"Peking duck","Xiaohuangniu Soup Rice":"Korean beef soup rice","Sanmao Cake City":"Sponge cake","Yikou Changbai":"Caffe latte","President Yin":"Strawberry milk drink","Sichuan Leju":"Sichuan noodles","Xuewu Hotpot":"Chinese hot pot","Yunding Restaurant":"Hot tea cup","Haidilao":"Chinese hot pot","Baoyuan Dumplings":"Jiaozi dumplings","Ippudo":"Tonkotsu ramen","Jin Ding Xuan":"Dim sum","Hanmawu Soup Rice":"Korean beef soup rice","Bainian Stone Pot":"Dolsot bibimbap","Changbai Farmhouse Iron Pot Stew":"Chinese iron pot stew","Chalet BBQ":"Grilled meat charcoal","Market Café":"Buffet food"}
root=pathlib.Path('food-photos');root.mkdir(exist_ok=True)
cachefile=root/'metadata.json'
try: cached=json.loads(cachefile.read_text())
except Exception: cached={}
def request(req):
    for attempt in range(5):
        try:
            time.sleep(2)
            return urllib.request.urlopen(req,timeout=25)
        except urllib.error.HTTPError as e:
            if e.code not in (429,503) or attempt==4: raise
            delay=e.headers.get('Retry-After','')
            time.sleep(min(120,max(15, int(delay) if delay.isdigit() else 15*2**attempt)))
def openverse(q):
    try:
        params={'q':q,'license':'cc0,pdm,by,by-sa','category':'photograph','excluded_source':'wikimedia','page_size':8,'mature':'false'}
        headers={'User-Agent':'JJKFamilyTravel/1.0'}
        with urllib.request.urlopen(urllib.request.Request('https://api.openverse.org/v1/images/?'+urllib.parse.urlencode(params),headers=headers),timeout=12) as r:
            rows=json.load(r).get('results',[])
        for v in rows[:5]:
            try:
                if v.get('license') not in ('cc0','pdm','by','by-sa'):continue
                if not v.get('foreign_landing_url') or not v.get('license_url'):continue
                with urllib.request.urlopen(urllib.request.Request(v['url'],headers=headers),timeout=8) as r:raw=r.read(8000000)
                im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB');im.load()
                if im.width<200 or im.height<150:continue
                im.thumbnail((640,480));name=hashlib.sha256(q.encode()).hexdigest()[:16]+'.webp';im.save(root/name,'WEBP',quality=82)
                with Image.open(root/name) as check:check.verify()
                return {'file':name,'title':v.get('title') or q,'artist':v.get('creator') or 'Unknown','license':v['license']+' '+str(v.get('license_version') or '')+' '+v['license_url']+' (resized WebP)','url':v['foreign_landing_url']}
            except Exception as e:print('Openverse candidate skipped',q,str(e),flush=True)
    except Exception as e:print('Openverse unavailable',q,str(e),flush=True)
    return None
def get(q):
    old=cached.get(q)
    if old and (root/old['file']).is_file():
        try:
            with Image.open(root/old['file']) as im: im.verify()
            return q,old
        except Exception: pass
    alternate=openverse(q)
    if alternate:return q,alternate
    if os.getenv('FOOD_FAST')=='1':return q,None
    try:
        params={'action':'query','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':5,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':640,'format':'json'}
        req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':'JJKFamilyTravel/1.0 (public travel guide; Wikimedia image attribution)'})
        with request(req) as r: pages=json.load(r).get('query',{}).get('pages',{})
        for p in sorted(pages.values(),key=lambda p:p.get('index',999)):
            try:
                i=p['imageinfo'][0];m=i['extmetadata'];lic=m.get('LicenseShortName',{}).get('value','')
                if not (lic.startswith('CC BY') or lic in ['CC0','Public domain']):continue
                if not i.get('thumburl'):continue
                with request(urllib.request.Request(i['thumburl'],headers={'User-Agent':'JJKFamilyTravel/1.0 (public travel guide)'})) as r: raw=r.read(8000000)
                im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB');im.load()
                if im.width<200 or im.height<150:continue
                im.thumbnail((640,480));name=hashlib.sha256(q.encode()).hexdigest()[:16]+'.webp';im.save(root/name,'WEBP',quality=82)
                with Image.open(root/name) as check:check.verify()
                artist=html.unescape(re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')))
                return q,{'file':name,'title':p['title'],'artist':artist,'license':lic,'url':i['descriptionurl']}
            except Exception as e:print('Candidate skipped',q,str(e))
    except Exception as e:print('Food photo unavailable',q,str(e))
    return q,None
results={}
for q in dict.fromkeys(queries.values()):
    if os.getenv('FOOD_CACHE_ONLY')=='1':
        v=cached.get(q)
        if v and (root/v['file']).is_file(): results[q]=v
        continue
    _,v=get(q)
    results[q]=v
    if v:
        cached[q]=v
        cachefile.write_text(json.dumps(cached,ensure_ascii=False))
    print('Food progress:',q,bool(v),flush=True)
mapping={n:results[q] for n,q in queries.items() if results.get(q)}
print('Food photos bundled:',len(mapping),'/',len(queries),flush=True)
for path in ['travel/index.html','friends/index.html']:
    p=pathlib.Path(path);h=p.read_text();assert 'const foodPhotos={};' in h;p.write_text(h.replace('const foodPhotos={};','const foodPhotos='+json.dumps(mapping,ensure_ascii=False)+';'))
