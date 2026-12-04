import pathlib,json,urllib.request,urllib.parse,concurrent.futures,io,hashlib,re,html
from PIL import Image,ImageOps
queries={"Xihe Village Restaurant and Bar":"Peking duck","Saigon Mama":"Pho bo","Kowloon Icehouse":"Hong Kong French toast","Yulan Korean Barbecue":"Korean barbecue","Northeast People's iron pot stew":"Chinese iron pot stew","ค้นหาร้านเบเกอรี่ในเมือง":"Bakery bread","Wanda Jin Lobby Bar":"Afternoon tea pastries","Ji Café":"Chinese hot pot","Maru Korean Restaurant":"Korean bibimbap","Sheraton Lobby Lounge":"Coffee cup","Sanlitun MianGuan 2":"Chinese hand pulled noodles","Du Hsiao Yueh":"Danzai noodles","HEYTEA":"Fruit tea drink","Fei Niao Zhi Cha":"Matcha tea wagashi","Butterful & Creamorous":"Croissant","Bad Farmers":"Pain au chocolat","Tienstiens":"French patisserie cakes","Shengyongxing":"Peking duck","Jingzun":"Peking duck","Xiaohuangniu Soup Rice":"Korean beef soup rice","Sanmao Cake City":"Sponge cake","Yikou Changbai":"Caffe latte","President Yin":"Strawberry milk drink","Sichuan Leju":"Sichuan noodles","Xuewu Hotpot":"Chinese hot pot","Yunding Restaurant":"Hot tea cup","Haidilao":"Chinese hot pot","Baoyuan Dumplings":"Jiaozi dumplings","Ippudo":"Tonkotsu ramen","Jin Ding Xuan":"Dim sum","Hanmawu Soup Rice":"Korean beef soup rice","Bainian Stone Pot":"Dolsot bibimbap","Changbai Farmhouse Iron Pot Stew":"Chinese iron pot stew","Chalet BBQ":"Grilled meat charcoal","Market Café":"Buffet food"}
root=pathlib.Path('food-photos');root.mkdir(exist_ok=True)
def get(q):
    try:
        params={'action':'query','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':5,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':640,'format':'json'}
        req=urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(params),headers={'User-Agent':'JJKFamilyTravel/1.0 (public travel guide; Wikimedia image attribution)'})
        with urllib.request.urlopen(req,timeout=15) as r: pages=json.load(r).get('query',{}).get('pages',{})
        for p in sorted(pages.values(),key=lambda p:p.get('index',999)):
            try:
                i=p['imageinfo'][0];m=i['extmetadata'];lic=m.get('LicenseShortName',{}).get('value','')
                if not (lic.startswith('CC BY') or lic in ['CC0','Public domain']):continue
                if not i.get('thumburl'):continue
                with urllib.request.urlopen(urllib.request.Request(i['thumburl'],headers={'User-Agent':'JJKFamilyTravel/1.0 (public travel guide)'}),timeout=15) as r: raw=r.read(8000000)
                im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB');im.load()
                if im.width<200 or im.height<150:continue
                im.thumbnail((640,480));name=hashlib.sha256(q.encode()).hexdigest()[:16]+'.webp';im.save(root/name,'WEBP',quality=82)
                with Image.open(root/name) as check:check.verify()
                artist=html.unescape(re.sub('<[^>]+>','',m.get('Artist',{}).get('value','')))
                return q,{'file':name,'title':p['title'],'artist':artist,'license':lic,'url':i['descriptionurl']}
            except Exception as e:print('Candidate skipped',q,str(e))
    except Exception as e:print('Food photo unavailable',q,str(e))
    return q,None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool: results=dict(pool.map(get,dict.fromkeys(queries.values())))
mapping={n:results[q] for n,q in queries.items() if results.get(q)}
print('Food photos bundled:',len(mapping),'/',len(queries),flush=True)
for path in ['travel/index.html','friends/index.html']:
    p=pathlib.Path(path);h=p.read_text();assert 'const foodPhotos={};' in h;p.write_text(h.replace('const foodPhotos={};','const foodPhotos='+json.dumps(mapping,ensure_ascii=False)+';'))
