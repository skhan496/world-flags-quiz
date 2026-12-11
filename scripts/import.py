"""Run from project root with the extracted world-countries package and flag-icons paths."""
import json, sys, shutil
from pathlib import Path
source = Path(sys.argv[1])
aliases = dict(us='US|USA|America|United States of America',gb='UK|Britain|Great Britain|United Kingdom of Great Britain and Northern Ireland',ae='UAE|Emirates',kr='Republic of Korea|ROK|Korea South',kp='DPRK|Korea North|Democratic Peoples Republic of Korea',ci='Ivory Coast',cd='DRC|Democratic Republic of the Congo|Democratic Republic of Congo|Congo Kinshasa|Zaire',cg='Congo|Congo Brazzaville|Republic of Congo',cz='Czech Republic',sz='Swaziland',mm='Burma',tr='Turkey',tl='East Timor',cv='Cabo Verde',va='Vatican|Holy See',nl='Holland',nz='NZ',pg='PNG',ba='Bosnia|Bosnia Herzegovina',mk='Macedonia',cf='CAR',do='Dominican Rep',ru='Russian Federation',fm='Federated States of Micronesia|FSM',cn='PRC|Peoples Republic of China',tw='Republic of China|Taiwan ROC',ps='State of Palestine',bs='The Bahamas',gm='The Gambia',st='Sao Tome',tt='Trinidad',vc='St Vincent and the Grenadines|Saint Vincent|St Vincent',lc='St Lucia',kn='St Kitts and Nevis|St Kitts|Saint Kitts',ag='Antigua',vn='Viet Nam',la='Lao PDR',za='RSA',sv='Salvador',sa='KSA',br='Brasil',de='Deutschland',es='Espana',it='Italia',jp='Nippon',kh='Kampuchea',bn='Brunei Darussalam',ch='Schweiz',gw='Guinea Bissau')
rows=[]
for c in json.loads((source/'countries.json').read_text()):
    code=c['cca2'].lower()
    if not c['unMember'] and code not in ('tw','ps','va','xk'): continue
    region=c['region']
    if region=='Americas':
        region='South America' if c['subregion']=='South America' else 'North America'
    if code=='cy': region='Asia'
    rows.append(dict(id=code,name="Côte d’Ivoire" if code=='ci' else c['name']['common'],continent=region,aliases=aliases[code].split('|') if code in aliases else []))
    if code not in ('sy','kg'):
        shutil.copyfile(source/'data'/(c['cca3'].lower()+'.svg'), 'assets/flags/'+code+'.svg')
Path('data/countries.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
shutil.copyfile(source/'LICENSE','data/LICENSE.txt')
icons = Path(sys.argv[2])
shutil.copyfile(icons/'LICENSE','assets/flag-icons-LICENSE.txt')
for code,width in [('kg',800),('sy',720)]:
    svg=(icons/'flags'/'4x3'/(code+'.svg')).read_text()
    svg=svg.replace('0 0 640 480',f'{(640-width)//2} 0 {width} 480')
    svg=svg.replace('M0 0h640',f'M{(640-width)//2} 0h{width}')
    Path('assets/flags/'+code+'.svg').write_text(svg)
