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
                page.evaluate("""() => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) a.currentTime=600; }""")
                mid = transforms()
                self.assertGreater(start["x"], mid["x"])
                self.assertGreater(mid["x"], 0)
                self.assertEqual(mid["wheels"], 5)
                expected = -(start["x"] - mid["x"]) / (96 * mid["width"] / 2172)
                self.assertAlmostEqual(math.sin(expected), math.sin(mid["angle"]), delta=.02)
                self.assertAlmostEqual(math.cos(expected), math.cos(mid["angle"]), delta=.02)
                page.evaluate("""() => { for (const a of document.querySelector('#hero').getAnimations({subtree:true})) {a.currentTime=2749;a.play();} }""")
                page.wait_for_function("!document.querySelector('#hero').classList.contains('is-driving')")
                self.assertAlmostEqual(transforms()["x"], 0, delta=.05)
                page.locator("#replay").click()
                page.wait_for_function("document.querySelector('#hero').classList.contains('is-driving')")
                page.wait_for_function("!document.querySelector('#hero').classList.contains('is-driving')")
                page.locator("#search").fill("HYD-024")
                self.assertEqual(page.locator("#rows tr").count(), 1)
                page.emulate_media(reduced_motion="reduce")
                page.reload(wait_until="networkidle")
                self.assertFalse(page.locator("#replay").is_visible())
                self.assertFalse(page.locator("#hero").evaluate("(e)=>e.classList.contains('is-driving')"))
                page.set_viewport_size({"width": 390, "height": 844})
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), 390)
                self.assertFalse(errors, errors)
                self.assertTrue(all(u.startswith(base + "/") for u in requests), requests)
                browser.close()
        finally:
            server.shutdown()
            worker.join(timeout=3)


if __name__ == "__main__":
    unittest.main()
