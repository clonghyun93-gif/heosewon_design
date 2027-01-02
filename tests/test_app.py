import unittest
from app import app

class PreviewTest(unittest.TestCase):
    def test_home(self):
        with app.test_client() as client:
            response = client.get("/")
            self.assertEqual(response.status_code, 200)
            self.assertIn("필요해졌어요".encode(), response.data)
            self.assertIn(b"/static/img/delivery.png", response.data)
            self.assertNotIn(b"http://", response.data.replace(b"http://www.w3.org/2000/svg", b""))
            self.assertIn(b"/static/css/style.css", response.data)
            self.assertIn(b"/static/js/app.js", response.data)
            for asset in ("css/style.css","css/hero-motion.css","js/app.js","js/hero-motion.js","img/delivery.png","img/road.webp","img/courier.webp"):
                with client.get("/static/" + asset) as res:
                    self.assertEqual(res.status_code, 200)
    def test_no_database_endpoints(self):
        with app.test_client() as client:
            self.assertEqual(client.post("/").status_code, 405)

if __name__ == "__main__":
    unittest.main()
