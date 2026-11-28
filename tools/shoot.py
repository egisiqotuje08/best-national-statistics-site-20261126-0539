"""Capture the site's four screenshots from the running local server.

Runs headless Chromium against http://localhost:8080, waits for fonts and charts, and writes
JPEGs at quality 82 into screenshots/. Sizes are checked afterwards against the gate's limits.
"""

from playwright.sync_api import sync_playwright
import os
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else 'screenshots'
BASE = 'http://localhost:8080/'
CHROME = '/home/agentuser/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'

SHOTS = [
    ('1-home.jpg', '#/', 1280, 800),
    ('2-indicator.jpg', '#/indicator/population', 1280, 800),
    ('3-provinces.jpg', '#/provinces', 1280, 800),
    ('4-phone.jpg', '#/indicator/gdp', 390, 844),
]

os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    for name, route, width, height in SHOTS:
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
        page.goto(BASE + route, wait_until='networkidle')
        page.wait_for_selector('#view h1')
        page.wait_for_timeout(600)
        page.wait_for_timeout(500)
        # Kill the sticky-header blur so the JPEG stays crisp and small.
        page.add_style_tag(content='.site-head{backdrop-filter:none !important}')
        page.screenshot(path=os.path.join(OUT, name), type='jpeg', quality=82)
        print(name, os.path.getsize(os.path.join(OUT, name)), 'bytes')
        page.close()
    browser.close()
