"""Optional local Chromium regression test.
Install Playwright and its Chromium with an approved package source to run.
Set CHROMIUM_EXECUTABLE to a locally installed Chromium binary if desired.
"""
import math
import os
import threading
import unittest

from app import app
from werkzeug.serving import make_server

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    sync_playwright = None


@unittest.skipUnless(sync_playwright, "Playwright browser test is optional")
class MotionBrowserTest(unittest.TestCase):
    def test_entrance_wheels_and_rest(self):
        server = make_server("127.0.0.1", 0, app)
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            base = f"http://127.0.0.1:{server.server_port}"
            with sync_playwright() as p:
                launch = {"headless": True}
                if os.getenv("CHROMIUM_EXECUTABLE"):
                    launch.update(executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                  args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--single-process"])
                browser = p.chromium.launch(**launch)
                page = browser.new_page(viewport={"width": 1672, "height": 941})
                errors, requests = [], []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("request", lambda req: requests.append(req.url))
                page.goto(base, wait_until="domcontentloaded")
                page.wait_for_function("document.querySelector('#hero').classList.contains('is-driving')")
                page.evaluate("""() => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) { a.pause(); a.currentTime=0; } }""")
                def transforms():
                    return page.evaluate("""() => {
                        const v=document.querySelector('.vehicle'), m=new DOMMatrixReadOnly(getComputedStyle(v).transform);
                        const wheels=[...document.querySelectorAll('.wheel-rotor')];
                        const w=new DOMMatrixReadOnly(getComputedStyle(wheels[0]).transform);
                        return {x:m.m41,width:v.getBoundingClientRect().width,angle:Math.atan2(w.b,w.a),wheels:wheels.length};
                    }""")
                start = transforms()
                courier = page.locator(".courier")
                self.assertEqual(courier.evaluate("el => getComputedStyle(el).opacity"), "0")
                first = courier.locator("canvas").evaluate("el => el.toDataURL()")
                page.evaluate("""() => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) a.currentTime=600; }""")
                mid = transforms()
                self.assertGreater(start["x"], mid["x"])
                self.assertGreater(mid["x"], 0)
                self.assertEqual(mid["wheels"], 2)
                expected = -(start["x"] - mid["x"]) / (111 * mid["width"] / 1774)
                self.assertAlmostEqual(math.sin(expected), math.sin(mid["angle"] - start["angle"]), delta=.02)
                self.assertAlmostEqual(math.cos(expected), math.cos(mid["angle"] - start["angle"]), delta=.02)
                exposure = page.locator(".truck-exposure")
                self.assertGreater(float(exposure.evaluate("el => getComputedStyle(el).opacity")), .5)
                page.evaluate("""() => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) a.currentTime=1800; }""")
                self.assertAlmostEqual(transforms()["x"], 0, delta=.05)
                self.assertEqual(exposure.evaluate("el => getComputedStyle(el).opacity"), "0")
                self.assertEqual(courier.evaluate("el => getComputedStyle(el).opacity"), "0")
                if os.getenv("HERO_PREVIEW"):
                    for ms in (690, 1130, 1980, 2210, 2490, 2720, 3100):
                        page.evaluate("""ms => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) a.currentTime=ms; }""", ms)
                        page.wait_for_timeout(80)
                        page.locator("#hero").screenshot(path=os.path.join(os.environ["HERO_PREVIEW"], f"hero-{ms}.png"))
                for name, ms in (("walking", 2650), ("offering", 3400)):
                    page.evaluate("""ms => {
                        for (const a of document.querySelector('#hero').getAnimations({subtree:true})) a.currentTime=ms;
                    }""", ms)
                    page.wait_for_function("src => document.querySelector('.courier canvas').toDataURL() !== src", arg=first)
                    self.assertEqual(courier.evaluate("el => getComputedStyle(el).opacity"), "1")
                    first = courier.locator("canvas").evaluate("el => el.toDataURL()")
                    if os.getenv("HERO_PREVIEW"):
                        courier.screenshot(path=os.path.join(os.environ["HERO_PREVIEW"], f"hero-{name}.png"))
                page.evaluate("""() => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) a.play(); }""")
                page.wait_for_function("!document.querySelector('#hero').classList.contains('is-driving')")
                self.assertAlmostEqual(transforms()["x"], 0, delta=.05)
                self.assertTrue(courier.is_visible())
                still = courier.locator("canvas").evaluate("el => el.toDataURL()")
                self.assertNotEqual(first, still)
                canvas = courier.locator("canvas")
                page.wait_for_function("src => document.querySelector('.courier canvas').toDataURL() !== src", arg=still)
                self.assertTrue(any(url.endswith("/img/idle.webp") for url in requests))
                canvas.hover()
                page.wait_for_timeout(620)
                hover = canvas.evaluate("el => el.toDataURL()")
                canvas.click()
                page.wait_for_timeout(620)
                smile = canvas.evaluate("el => el.toDataURL()")
                self.assertNotEqual(smile, hover)
                self.assertNotEqual(smile, still)
                if os.getenv("HERO_PREVIEW"):
                    courier.screenshot(path=os.path.join(os.environ["HERO_PREVIEW"], "hero-smile.png"))
                page.wait_for_function("src => document.querySelector('.courier canvas').toDataURL() !== src", arg=smile)
                page.mouse.move(1, 1)
                if os.getenv("HERO_PREVIEW"):
                    page.wait_for_timeout(8200)
                    courier.screenshot(path=os.path.join(os.environ["HERO_PREVIEW"], "hero-adjust.png"))
                page.locator("#replay").click()
                page.wait_for_function("document.querySelector('#hero').classList.contains('is-driving')")
                page.wait_for_function("!document.querySelector('#hero').classList.contains('is-driving')")
                page.locator("#search").fill("HYD-024")
                self.assertEqual(page.locator("#rows tr").count(), 1)
                page.emulate_media(reduced_motion="reduce")
                page.wait_for_function("() => !document.querySelector('.courier canvas').matches(':hover')")
                page.wait_for_timeout(120)
                still = canvas.evaluate("el => el.toDataURL()")
                page.reload(wait_until="networkidle")
                self.assertEqual(courier.locator("canvas").evaluate("el => el.toDataURL()"), still)
                self.assertFalse(page.locator("#replay").is_visible())
                self.assertFalse(page.locator("#hero").evaluate("(e)=>e.classList.contains('is-driving')"))
                if os.getenv("HERO_PREVIEW"):
                    for width in (1440, 851, 390):
                        page.set_viewport_size({"width": width, "height": 900})
                        page.locator("#hero").screenshot(path=os.path.join(os.environ["HERO_PREVIEW"], f"hero-{width}.png"))
                page.set_viewport_size({"width": 390, "height": 844})
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 390)
                if os.getenv("HERO_PREVIEW"):
                    page.emulate_media(reduced_motion="no-preference")
                    for width in (390, 650, 851):
                        page.set_viewport_size({"width": width, "height": 844})
                        page.locator("#replay").click()
                        for ms in (2210, 2570):
                            page.evaluate("""ms => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) {
                                a.pause(); a.currentTime=ms;
                            }}""", ms)
                            page.wait_for_timeout(70)
                            page.locator("#hero").screenshot(path=os.path.join(os.environ["HERO_PREVIEW"], f"hero-{width}-{ms}.png"))
                self.assertFalse(errors, errors)
                self.assertTrue(all(u.startswith(base + "/") for u in requests), requests)
                browser.close()
        finally:
            server.shutdown()
            worker.join(timeout=3)


if __name__ == "__main__":
    unittest.main()
