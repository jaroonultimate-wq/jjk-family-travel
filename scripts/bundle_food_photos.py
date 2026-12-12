import time,urllib.error,os
import pathlib,json,urllib.request,urllib.parse,concurrent.futures,io,hashlib,re,html
from PIL import Image,ImageOps
queries={"Xihe Village Restaurant and Bar":"Xihe Village Restaurant Beijing Taikoo Li","Sheng Yong Xing":"Sheng Yong Xing 晟永兴 Beijing","Jingzun Peking Duck":"Jingzun 京尊烤鸭 Beijing","1949 The Hidden City":"1949 The Hidden City Beijing restaurant","Home Plate BBQ Sanlitun":"Home Plate BBQ Sanlitun Beijing","Duck de Chine":"Duck de Chine Beijing restaurant","Wolfgang's Steakhouse":"Wolfgang's Steakhouse Beijing","Annie's Italian Restaurant":"Annie's Italian Restaurant Sanlitun Beijing","Haidilao Hot Pot":"Haidilao Sanlitun Beijing restaurant","The Taco Bar":"The Taco Bar Sanlitun Beijing","Panorama":"Panorama Sanlitun Beijing restaurant","Slowboat Sanlitun Brewpub":"Slowboat Sanlitun Brewpub Beijing","Butterful & Creamorous":"Butterful Creamorous Beijing Taikoo Li","Bad Farmers Our Bakery":"Bad Farmers Our Bakery Beijing","Tienstiens":"Tienstiens Beijing patisserie","HEYTEA":"HEYTEA 喜茶 Sanlitun Beijing","Matcha Café Sanlitun SOHO":"Matcha Cafe Sanlitun SOHO Beijing","La Saison Verte":"La Saison Verte 三里屯SOHO Beijing","Fei Niao Zhi Cha":"Fei Niao Zhi Cha 飞鸟制茶 Beijing","Starbucks Sanlitun":"Starbucks Taikoo Li Sanlitun Beijing","Xiaohuangniu Soup Rice":"Xiaohuangniu 小黄牛朝鲜族特色汤饭 长白山","Fuji Northeast Home Iron Pot Stew":"Fuji Northeast Home 铁锅炖 长白山","Ohwa Jeongpum Korean BBQ":"Ohwa Jeongpum Korean BBQ 长白山","Laomatou Iron Pot Fish":"Laomatou 老马头铁锅炖江鱼 长白山","Shunda Wild Fish Restaurant":"Shunda 顺达野生小鱼馆 长白山","Songfu Korean Cuisine":"Songfu 松福家 长白山","Hanmawu Soup Rice":"Hanmawu 韩妈屋汤泡饭 长白山","Jinshan Korean Traditional Cuisine":"Jinshan 金善朝鲜族传统菜馆 长白山","Hanxi Bibimbap Korean Cuisine":"Hanxi 韩熙拌饭 长白山","Changbaishan New Yan BBQ":"Changbaishan New Yan BBQ 长白山新延烤串","Northeast People's Iron Pot Stew":"Northeast People's 铁锅炖 长白山","Maru Korean Restaurant":"Maru Korean Restaurant Westin Changbaishan","Kaoshantun Iron Pot Stew":"Kaoshantun 靠山屯铁锅炖 Changbaishan Wanda","Mo Da Xi Lai Deng Chinese Restaurant":"Mo Da Xi Lai Deng Changbaishan Wanda restaurant","Living Room":"Living Room Changbaishan Wanda resort restaurant","Changbai House":"Changbai House Hyatt Changbaishan restaurant","Hannashan Korean BBQ":"Hannashan Korean BBQ Changbaishan Wanda","Lakeside Restaurant":"Lakeside Restaurant Changbaishan Wanda resort","Laolihu BBQ City":"Laolihu BBQ Changbaishan Wanda","Qianfujia Rock Grill":"Qianfujia Rock Grill Changbaishan Wanda","Northeast Old Cuisine House":"Northeast Old Cuisine House Changbaishan","Lijiatun Northeast Cuisine":"Lijiatun Northeast Cuisine Changbaishan","Gaolichun Korean Restaurant":"Gaolichun Korean Restaurant Changbaishan","Yikou Changbai DRINK":"Yikou Changbai 一口长白DRINK","President Yin Korean Folk Milk Tea":"President Yin 银社长朝鲜族民俗奶茶","Rui Xing Coffee":"Luckin Coffee 瑞幸咖啡 Erdaobaihe Changbaishan","Hushu Auntie Tea":"Hushu Auntie 沪上阿姨 Erdaobaihe Changbaishan","Sanmao Cake City":"Sanmao Cake City 三毛蛋糕城 Changbaishan","Wanda Jin Lobby Bar Afternoon Tea":"Wanda Jin Changbaishan lobby bar afternoon tea","Peak Bar":"Peak Bar Changbaishan Wanda resort","WanVita Cafe & Lounge":"WanVita Cafe Changbaishan Wanda resort","Ji Café":"Ji Cafe 吉咖啡 Wanda Jin Changbaishan"}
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
def venue_tokens(name):
    return [t.lower() for t in re.findall(r'[a-z0-9]{4,}',name) if t.lower() not in {'restaurant','beijing','changbaishan','sanlitun','resort','china','cafe','coffee','korean','chinese'}]
def venue_match(identity,name):
    tokens=venue_tokens(name)
    if not tokens:return False
    hits=sum(1 for t in set(tokens) if t in identity.lower())
    return hits>=min(2,len(set(tokens)))
def openverse(q,venue):
    try:
        params={'q':q,'license':'cc0,pdm,by,by-sa','category':'photograph','excluded_source':'wikimedia','page_size':8,'mature':'false'}
        headers={'User-Agent':'JJKFamilyTravel/1.0'}
        with urllib.request.urlopen(urllib.request.Request('https://api.openverse.org/v1/images/?'+urllib.parse.urlencode(params),headers=headers),timeout=12) as r:
            rows=json.load(r).get('results',[])
        for v in rows[:8]:
            try:
                # Only accept a result whose title or source page identifies the exact venue.
                identity=' '.join([str(v.get('title') or ''),str(v.get('foreign_landing_url') or ''),str(v.get('creator') or '')]).lower()
                if not venue_match(identity,venue): continue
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
def get(q,venue):
    old=cached.get(q)
    if old and old.get('venue_query')==q and (root/old['file']).is_file():
        try:
            with Image.open(root/old['file']) as im: im.verify()
            return q,old
        except Exception: pass
    alternate=openverse(q,venue)
    if alternate:return q,alternate
    if os.getenv('FOOD_FAST')=='1':return q,None
    try:
        params={'action':'query','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':5,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':640,'format':'json'}
        req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':'JJKFamilyTravel/1.0 (public travel guide; Wikimedia image attribution)'})
        with request(req) as r: pages=json.load(r).get('query',{}).get('pages',{})
        for p in sorted(pages.values(),key=lambda p:p.get('index',999)):
            try:
                # Reject generic food photos: the Commons file title must identify this venue.
                title=p.get('title','').lower()
                if not venue_match(title,venue): continue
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
for n,q in queries.items():
    if os.getenv('FOOD_CACHE_ONLY')=='1':
        v=cached.get(q)
        if v and v.get('venue_query')==q and (root/v['file']).is_file(): results[q]=v
        continue
    _,v=get(q,n)
    results[q]=v
    if v:
        v['venue_query']=q
        cached[q]=v
        cachefile.write_text(json.dumps(cached,ensure_ascii=False))
    print('Food progress:',n,bool(v),flush=True)
mapping={n:results[q] for n,q in queries.items() if results.get(q)}
print('Food photos bundled:',len(mapping),'/',len(queries),flush=True)
for path in ['travel/index.html','friends/index.html']:
    p=pathlib.Path(path);h=p.read_text();assert 'const foodPhotos={};' in h;p.write_text(h.replace('const foodPhotos={};','const foodPhotos='+json.dumps(mapping,ensure_ascii=False)+';'))
