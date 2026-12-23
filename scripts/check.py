from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os,subprocess,time
E=Path('../Материалы проверки')
F=Path('../Figma/Final')
E.mkdir(exist_ok=True);F.mkdir(parents=True,exist_ok=True)
URL='http://127.0.0.1:14180'
server=subprocess.Popen(['npm','run','preview','--','--host','127.0.0.1','--port','14180'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
log=[]
def step(x):log.append(x);print(x,flush=True)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
  ctx=b.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
  ctx.add_init_script("localStorage.setItem('orbita.prefs', JSON.stringify({motion:true,sourceMode:'archive'}))")
  page=ctx.new_page()
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(URL,wait_until='networkidle')
  page.locator('.hero h2').wait_for()
  assert page.locator('.hero h2').inner_text()=='Первое глубокое поле Уэбба'
  def capture(name,slug,full=True,dom=False):
   page.evaluate("Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>null)))")
   page.wait_for_timeout(120)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
   page.screenshot(path=str(E/f'{name}-{slug}.png'),full_page=full)
   if dom:(F/f'{name}.html').write_text(page.evaluate('document.documentElement.outerHTML'))
  capture('01-home','desktop',dom=True);step('Home archive success: local NASA assets')
  assert page.locator('.hero img').evaluate('i=>i.naturalWidth>0')
  page.locator('.hero [data-favorite]').click()
  assert page.locator('.hero [data-favorite]').get_attribute('aria-pressed')=='true'
  page.goto(URL+'/#archive');page.locator('#archive-results .card').first.wait_for()
  capture('02-archive','desktop',dom=True)
  assert page.locator('.card').count()==6
  page.locator('#search').fill('Сатурн');assert page.locator('.card').count()==2
  page.locator('#search').fill('zzz');assert page.locator('.state--empty').count()==1
  capture('06-empty','desktop',dom=True);step('Search and empty state: OK')
  page.locator('[data-action=reset]').click()
  page.locator('[data-category="Планеты"]').click();assert page.locator('.card').count()==1
  page.locator('[data-category="Все"]').click()
  page.locator('#sort').select_option('old');assert 'Киля' in page.locator('.card h3').first.inner_text()
  page.locator('#sort').select_option('new')
  page.goto(URL+'/#detail/2022-07-13');page.locator('.detail').wait_for()
  capture('03-detail','desktop',dom=True);step('Detail view / source / category: OK')
  page.goto(URL+'/#favorites');page.locator('.card').wait_for();capture('04-favorites','desktop',dom=True)
  page.reload();assert page.locator('.card').count()==1;step('Favorites persisted after reload: OK')
  page.goto(URL+'/#settings');page.locator('.settings').wait_for()
  capture('05-settings','desktop',dom=True)
  page.locator('#motion').uncheck();assert page.locator('html').get_attribute('data-motion')=='off'
  page.locator('[data-action=clear]').click();assert page.locator('dialog[open]').count()==1
  page.keyboard.press('Escape');assert page.locator('dialog[open]').count()==0
  step('Settings animation switch and modal Escape: OK')
  for width,height,slug in [(768,1024,'tablet'),(390,844,'mobile')]:
   page.set_viewport_size({'width':width,'height':height})
   for name,route in [('01-home','home'),('02-archive','archive'),('03-detail','detail/2022-07-13'),('04-favorites','favorites'),('05-settings','settings')]:
    page.goto(URL+'/#'+route);page.locator('h1').wait_for()
    capture(name,slug)
   step(f'{slug}: 5 screens, no horizontal overflow')
  page.set_viewport_size({'width':1440,'height':1000})
  page.locator('[data-action=clear]').click();page.locator('dialog button[value=clear]').click();page.wait_for_function("JSON.parse(localStorage.getItem('orbita.favorites')||'[]').length===0")
  page.goto(URL+'/#favorites');page.locator('.state--empty').wait_for();step('Clearing confirmed removes saved items')
  ctx.close()
  ctx=b.new_context(viewport={'width':1440,'height':1000},reduced_motion='reduce')
  p=ctx.new_page();p.route('https://api.nasa.gov/**',lambda r:r.abort('failed'))
  p.goto(URL,wait_until='domcontentloaded');p.locator('.notice--error').wait_for(timeout=10000)
  p.screenshot(path=str(E/'07-error-desktop.png'),full_page=True);step('API error -> clearly labelled local archive')
  p.locator('[data-action=refresh]').click();p.locator('.notice--error').wait_for();step('Retry action: OK')
  p.unroute('https://api.nasa.gov/**')
  pending=[];p.route('https://api.nasa.gov/**',lambda r:pending.append(r))
  p.goto(URL,wait_until='domcontentloaded');p.locator('.notice .spinner').wait_for(timeout=3500)
  p.screenshot(path=str(E/'08-loading-desktop.png'),full_page=True);step('Loading indicator: OK'); [r.abort('failed') for r in pending]; p.locator('.notice--error').wait_for()
  assert not errors,errors
  ctx.close();b.close()
finally:
 server.terminate()
 (E/'Результаты проверки.txt').write_text('\n'.join(log))
