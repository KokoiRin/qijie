"""真实浏览器回归测试。默认使用系统 Chromium，或设置 BROWSER=webkit / firefox。"""
import os
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *_):
        pass


def check(page, base):
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_default_timeout(9000)

    def position():
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())))")
        return page.evaluate("scrollY")

    def expect(route, y):
        page.wait_for_function("hash => location.hash === hash", arg=route)
        actual = position()
        assert abs(actual - y) <= 1, (route, y, actual)
        assert not errors, errors

    def leave(link):
        link.evaluate("a => a.scrollIntoView({block:'center'})")
        y = position()
        link.click()
        return y

    # 同一篇剧情的两次访问必须分开保存。浏览器后退和前进都不触发链接点击。
    page.goto(base + "#story")
    first = leave(page.locator('.episode a[href="#beast-cauldron"]'))
    assert first > 500
    expect("#beast-cauldron", 0)
    page.evaluate("scrollTo(0, 95)")
    detail = position()
    assert detail > 0
    page.evaluate("location.hash = 'story'")
    expect("#story", 0)
    page.evaluate("scrollTo(0, 780)")
    second = position()
    assert abs(second - first) > 10
    page.go_back()
    expect("#beast-cauldron", detail)
    page.go_back()
    expect("#story", first)
    page.go_forward()
    expect("#beast-cauldron", detail)
    page.go_forward()
    expect("#story", second)
    page.reload()
    expect("#story", second)

    # 点击站内的返回链接也要带回筛选条件。主动从顶栏进入则清空筛选。
    page.goto(base + "#forms")
    page.select_option('[data-select="area"]', label="地面")
    page.click('[data-kind="有数值"]')
    row = page.locator(".beast").last
    y = leave(row)
    page.click(".back-form")
    expect("#forms", y)
    assert page.input_value('[data-select="area"]') == "地面"
    assert page.locator('[data-kind="有数值"]').get_attribute("aria-pressed") == "true"
    row.click()
    page.wait_for_selector(".profile")
    page.reload()
    page.click(".back-form")
    expect("#forms", y)
    assert page.input_value('[data-select="area"]') == "地面"
    row.click()
    page.click('nav a[href="#forms"]')
    expect("#forms", 0)
    assert not page.input_value('[data-select="area"]')
    page.go_back()
    page.wait_for_selector(".profile")
    page.go_back()
    expect("#forms", y)
    assert page.input_value('[data-select="area"]') == "地面"

    # 原生无片段首页、目录搜索和主菜单热点。
    page.goto(base)
    y = leave(page.locator("#results .item").last)
    page.wait_for_selector("#entry h1")
    page.go_back()
    expect("", y)
    page.fill("#find", "主菜单")
    y = leave(page.locator('#results a[href="#menu"]'))
    page.click('.choices [data-area="师徒"]')
    hotspot = leave(page.locator('#note a[href="#teacher"]'))
    expect("#teacher", 0)
    page.go_back()
    expect("#menu", hotspot)
    assert page.locator('.choices [aria-pressed=true]').get_attribute("data-area") == "师徒"
    page.click("#detail .return")
    expect("#all", y)
    assert page.input_value("#find") == "主菜单"

    # 资料图尚未加载完就返回，位置不应被浏览器裁到短页底部。
    page.goto(base + "#forge")
    page.click('[data-pic="2"]')
    page.eval_on_selector("#gallery img", "img => img.decode()")
    bottom = leave(page.locator("#entry .related a").last)
    page.wait_for_function("location.hash !== '#forge'")
    pending = []
    page.route("**/atlas/up6.jpg", lambda route: pending.append(route))
    page.go_back()
    expect("#forge", bottom)
    assert page.locator('[data-pic="2"]').get_attribute("aria-pressed") == "true"
    # 有的引擎会直接复用已经解码的图片，此时没有新的网络请求。
    if not pending:
        assert page.eval_on_selector("#gallery img", "img => img.complete && img.naturalWidth > 0")
    for request in pending:
        assert not page.eval_on_selector("#gallery img", "img => img.complete")
        request.continue_()
    page.unroute("**/atlas/up6.jpg")
    page.eval_on_selector("#gallery img", "img => img.decode()")
    expect("#forge", bottom)


def main():
    with ThreadingHTTPServer(("127.0.0.1", 0), Site) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        base = os.environ.get("SITE_URL", f"http://127.0.0.1:{server.server_port}/")
        engine = os.environ.get("BROWSER", "chromium")
        executable = shutil.which("chromium") if engine == "chromium" else None
        browser = pw[engine].launch(executable_path=executable)
        for width in (390, 1360):
            page = browser.new_page(viewport={"width": width, "height": 800})
            check(page, base)
            page.close()
            print("PASS", engine, width, flush=True)
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
