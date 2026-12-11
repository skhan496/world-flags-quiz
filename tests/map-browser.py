"""Run with the static site served on port 3000."""
from playwright.sync_api import sync_playwright
import json
from pathlib import Path

countries = json.loads(Path('data/countries.json').read_text())
ids = {c['id'] for c in countries}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width':1440, 'height':960})
    errors = []
    page.on('pageerror', lambda e: errors.append(e))
    page.goto('http://localhost:3000/map.html', wait_until='networkidle')
    page.wait_for_selector('#world text')
    assert page.locator('#insets .card').count() == 6
    assert not page.locator('.surface title, .surface [title]').count()
    question_ids = """[...document.querySelectorAll('g[data-id]')]
      .filter(g=>g.textContent==='?' && g.getBoundingClientRect().width)
      .map(g=>g.dataset.id)"""
    assert set(page.evaluate(question_ids)) == ids
    assert not page.locator('#answers button').count()
    field = page.locator('#guess')
    field.fill('Niger')
    page.wait_for_timeout(1300)
    assert page.inner_text('#score') == '0'
    field.press('End')
    field.press_sequentially('ia')
    assert page.inner_text('#score') == '1' and not field.input_value()
    assert page.locator('path.correct[data-id=ng]').count() == 7
    field.fill('Nigeria')
    field.fill('invalid')
    assert page.inner_text('#score') == '1'
    field.fill('Niger')
    page.click('#submit')
    assert page.inner_text('#score') == '2'
    page.click('#insets .caption button')
    page.wait_for_selector('.large text')
    field.fill('Germany')
    assert page.locator('.large g[data-id=de]').text_content() == 'Germany'
    page.click('.large [aria-label="Zoom in"]')
    assert 'scale(2)' in page.locator('.large svg > g').first.get_attribute('transform')
    page.click('.large .caption button')
    assert page.inner_text('time') != '00:00'
    page.click('a[href="./"]')
    page.wait_for_selector('#grid button')
    assert page.inner_text('#score') == '0'
    page.click('#grid img[src$="/fj.svg"]')
    field.fill('Fiji')
    field.press('Enter')
    page.click('a[href="map.html"]')
    page.wait_for_selector('#world text')
    assert page.inner_text('#score') == '3'
    assert page.inner_text('time') != '00:00'
    page.click('#give')
    page.click('#confirm')
    page.wait_for_selector('#guess:disabled')
    assert page.locator('#answers button.missed').count() == 194
    assert page.locator('path.correct[data-id=de]').count() == 7
    assert page.locator('path.missed[data-id=fr]').count() == 7
    page.click('#reset')
    page.click('#confirm')
    page.wait_for_selector('#guess:enabled')
    assert page.inner_text('time') == '00:00'
    assert not page.locator('path.correct, path.missed').count()
    assert page.evaluate('Array.from(document.querySelectorAll("progress")).every(x=>x.value===0)')
    for width in [1024,390,320]:
        page.set_viewport_size({'width':width,'height':844})
        page.wait_for_timeout(400)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        seen = set(page.evaluate(question_ids))
        if width < 901:
            for button in page.locator('#insets .caption button').all():
                button.click()
                page.wait_for_selector('.large text')
                assert 0 <= field.bounding_box()['y'] < 100
                seen.update(page.evaluate(question_ids))
                button.click()
        assert seen == ids, ids-seen
    page.evaluate("""names=>{
      const input=document.querySelector('input')
      for(const name of names){
        input.value=name
        input.dispatchEvent(new Event('input'))
        if(input.value)input.form.requestSubmit()
      }
    }""", [c['name'] for c in countries])
    assert page.inner_text('#score') == '197' and field.is_disabled()
    assert page.evaluate('Array.from(document.querySelectorAll("progress")).every(x=>x.value===x.max)')
    page.click('a[href="./"]')
    page.wait_for_selector('#grid .right')
    assert page.inner_text('#score') == '1'
    assert not errors, errors
    print('Map browser checks passed')
