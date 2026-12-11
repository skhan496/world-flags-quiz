"""Smoke test using Python Playwright and system Chromium."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(e))
    page.goto('http://localhost:3000/', wait_until='networkidle')
    order = 'Array.from(document.querySelectorAll("#grid img"), x=>x.src)'
    original = page.evaluate(order)
    assert len(set(original)) == 197
    assert page.evaluate('Array.from(document.images).every(x=>x.naturalWidth && !x.title)')
    assert not page.inner_text('#grid').strip()
    guess = page.locator('#guess')
    guess.press_sequentially('Nigeria', delay=40)
    guess.fill('Niger')
    page.wait_for_timeout(1000)
    guess.fill('Nigeria')
    guess.fill('wrong')
    assert page.inner_text('#score') == '2'
    assert page.inner_text('time') != '00:00'
    page.reload(wait_until='networkidle')
    assert page.evaluate(order) == original and page.inner_text('#score') == '2'
    assert page.inner_text('time') != '00:00'
    page.evaluate('window.scrollTo(0,1500)')
    for sel in ['#guess','#regions']:
        assert 0 <= page.locator(sel).bounding_box()['y'] < 50
    page.click('#give')
    page.click('[value=cancel]')
    assert guess.is_enabled()
    page.click('#give')
    page.click('#confirm')
    page.wait_for_selector('#guess:disabled')
    frozen = page.inner_text('time')
    page.wait_for_timeout(1100)
    page.reload(wait_until='networkidle')
    assert frozen == page.inner_text('time')
    assert page.locator('.right').count() == 2 and page.locator('.missed').count() == 195
    for width in [320,360,390,581,768,982,1221,1440]:
        page.set_viewport_size({'width':width,'height':800})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        assert page.evaluate('Array.from(document.querySelectorAll("#grid span")).every(x=>x.offsetHeight<=30)'),width
    page.click('#restart')
    page.click('#confirm')
    page.wait_for_selector('#guess:enabled')
    assert page.evaluate(order) != original
    page.evaluate('''async ()=>{
      const input=document.querySelector("input")
      for(const country of await (await fetch("data/countries.json")).json()){
        input.value=country.name
        input.dispatchEvent(new Event("input"))
        if(input.value)input.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"}))
      }
    }''')
    assert page.inner_text('#score') == '197' and guess.is_disabled()
    assert page.evaluate('Array.from(document.querySelectorAll("progress")).every(x=>x.value===x.max)')
    assert not errors,errors
    print('Browser smoke test passed')
