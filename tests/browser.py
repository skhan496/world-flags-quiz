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
    submit = page.locator('#submit')
    assert guess.is_disabled() and submit.is_disabled()
    assert page.locator('#grid button:enabled').count() == 197
    maldives = page.locator('#grid button:has(img[src$="/mv.svg"])')
    maldives.click()
    assert maldives.get_attribute('aria-pressed') == 'true'
    assert guess.evaluate('el=>el===document.activeElement')
    guess.fill('Fiji')
    guess.press('Enter')
    assert page.inner_text('#feedback') == 'Incorrect. Try again!'
    assert page.inner_text('#score') == '0'
    assert not page.inner_text('#grid').strip()
    assert page.evaluate('Array.from(document.querySelectorAll("progress")).every(x=>x.value===0)')
    guess.fill('Maldives')
    page.wait_for_timeout(1100)
    assert page.inner_text('#score') == '0'
    submit.click()
    assert maldives.is_disabled() and maldives.inner_text() == 'Maldives'
    assert guess.is_disabled() and not guess.input_value()
    assert page.locator('progress[aria-label="Asia"]').evaluate('x=>x.value') == 1
    page.locator('#grid img[src$="/us.svg"]').click()
    guess.fill('U.S.A.')
    guess.press('Enter')
    assert page.inner_text('#score') == '2'
    assert page.inner_text('time') != '00:00'
    page.reload(wait_until='networkidle')
    assert page.evaluate(order) == original and page.inner_text('#score') == '2'
    assert page.inner_text('time') != '00:00'
    page.evaluate('window.scrollTo(0,1500)')
    for sel in ['#guess','#regions']:
        assert 0 <= page.locator(sel).bounding_box()['y'] < 50
    page.locator('#grid button:enabled').first.click()
    page.click('#reset')
    page.click('[value=cancel]')
    assert page.inner_text('#score') == '2' and guess.is_enabled()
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
    def reset_quiz():
        page.click('#reset')
        page.click('#confirm')
        page.wait_for_function("document.querySelector('#score').textContent === '0'")
        assert page.evaluate(order) == original
        assert not page.inner_text('#grid').strip()
        assert page.locator('#grid button:enabled[aria-pressed=false]').count() == 197
        assert page.locator('.right, .missed').count() == 0
        assert guess.is_disabled() and not guess.input_value() and submit.is_visible()
        assert page.inner_text('time') == '00:00'
        assert page.evaluate('Array.from(document.querySelectorAll("progress")).every(x=>x.value===0)')

    reset_quiz()
    maldives.click()
    guess.fill('Maldives')
    guess.press('Enter')
    page.locator('#grid button:enabled').first.click()
    guess.fill('pending')
    reset_quiz()
    page.reload(wait_until='networkidle')
    assert page.evaluate(order) == original and page.inner_text('#score') == '0'
    assert page.inner_text('time') == '00:00'
    page.click('#restart')
    with page.expect_navigation(wait_until="networkidle"):
        page.click('#confirm')
    assert page.evaluate(order) != original
    page.evaluate('''async ()=>{
      const input=document.querySelector("input")
      for(const country of await (await fetch("data/countries.json")).json()){
        document.querySelector('#grid img[src$="/'+country.id+'.svg"]').parentElement.click()
        input.value=country.name
        input.dispatchEvent(new Event("input"))
        input.form.requestSubmit()
      }
    }''')
    assert page.inner_text('#score') == '197' and guess.is_disabled()
    assert page.evaluate('Array.from(document.querySelectorAll("progress")).every(x=>x.value===x.max)')
    assert not errors,errors
    print('Browser smoke test passed')
