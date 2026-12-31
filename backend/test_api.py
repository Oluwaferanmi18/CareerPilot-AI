import io
import os
import tempfile
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from docx import Document
from backend import main

class ApiTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.env = patch.dict(os.environ, {"REQUIRE_DATABASE":"false", "OPENAI_API_KEY":"", "OPENAI_MODEL":""})
        self.env.start()
        self.config = patch.multiple(main, DATABASE_URL="", SQLITE_PATH=self.temp.name+"/test.db", SECURE=False)
        self.config.start()
        main.limits.clear()
        self.client = TestClient(main.app)
        self.client.__enter__()
        self.addCleanup(self.temp.cleanup)
        self.addCleanup(self.env.stop)
        self.addCleanup(self.config.stop)
        self.addCleanup(self.client.__exit__,None,None,None)

    def register(self, client=None, email="candidate@example.com"):
        c = client or self.client
        return c.post("/api/register", json={"name":"Sample Candidate","email":email,"password":"ExamplePass123!"})

    def job(self, **changes):
        return {"company":"Example Studio","role":"Developer","status":"Saved","date":"2026-12-31","description":"Build React components and test APIs.",**changes}

    def test_health_and_guest(self):
        self.assertEqual(self.client.get("/api/health").json(), {"status":"ok"})
        self.assertIsNone(self.client.get("/api/session").json())
        self.assertEqual(self.client.get("/api/jobs").status_code,401)

    def test_signup_login_logout(self):
        r=self.register()
        self.assertEqual(r.status_code,201)
        self.assertIn("HttpOnly",r.headers["set-cookie"])
        self.assertNotIn("password_hash",r.json())
        self.assertEqual(self.client.get("/api/session").json()["email"],"candidate@example.com")
        self.assertEqual(self.register().status_code,409)
        self.assertEqual(self.client.post("/api/logout").status_code,200)
        self.assertIsNone(self.client.get("/api/session").json())
        self.assertEqual(self.client.post("/api/login",json={"email":"candidate@example.com","password":"wrong"}).status_code,401)
        self.assertEqual(self.client.post("/api/login",json={"email":"candidate@example.com","password":"ExamplePass123!"}).status_code,200)

    def test_job_crud_and_isolation(self):
        self.register()
        r=self.client.post("/api/jobs",json=self.job())
        self.assertEqual(r.status_code,201)
        jid=r.json()["id"]
        self.assertEqual(len(self.client.get("/api/jobs").json()),1)
        self.assertEqual(self.client.put("/api/jobs/"+jid,json=self.job(status="Interview")).json()["status"],"Interview")
        other=TestClient(main.app)
        self.assertEqual(self.register(other,"other@example.com").status_code,201)
        self.assertEqual(other.get("/api/jobs").json(),[])
        self.assertEqual(other.put("/api/jobs/"+jid,json=self.job()).status_code,404)
        self.assertEqual(other.delete("/api/jobs/"+jid).status_code,404)
        self.assertEqual(self.client.delete("/api/jobs/"+jid).status_code,200)
        self.assertEqual(self.client.get("/api/jobs").json(),[])

    def test_validation(self):
        self.register()
        for job in (self.job(company=" "),self.job(status="Unknown"),self.job(date="invalid"),self.job(notes="x"*2001)):
            self.assertEqual(self.client.post("/api/jobs",json=job).status_code,422)
        self.assertEqual(self.client.post("/api/jobs",json=self.job(),headers={"Origin":"https://untrusted.example"}).status_code,403)

    def test_text_and_docx(self):
        self.register()
        cv="Sample Candidate: React developer with Python experience."
        self.assertEqual(self.client.post("/api/extract",files={"file":("cv.txt",cv.encode())}).json()["text"],cv)
        d=Document(); d.add_paragraph(cv); b=io.BytesIO(); d.save(b)
        self.assertEqual(self.client.post("/api/extract",files={"file":("cv.docx",b.getvalue())}).json()["text"],cv)

    def test_file_rejections(self):
        self.register()
        for name,body in [("cv.pdf",b"invalid"),("cv.exe",b"invalid"),("cv.txt",b""),("cv.txt",b"x"*(main.MAX_UPLOAD+1))]:
            self.assertEqual(self.client.post("/api/extract",files={"file":(name,body)}).status_code,422)

    def test_ai_consent_and_unconfigured(self):
        self.register()
        payload={"task":"cv","resume":"React and Python development experience.","description":"Seeking React and Python developer.","consent":False}
        self.assertEqual(self.client.get("/api/config").json(),{"ai_available":False})
        self.assertEqual(self.client.post("/api/ai",json=payload).status_code,422)
        self.assertEqual(self.client.post("/api/ai",json={**payload,"consent":True}).status_code,503)

    def test_database_required(self):
        with patch.dict(os.environ,{"REQUIRE_DATABASE":"true"}):
            with self.assertRaises(RuntimeError):
                main.init()

if __name__=="__main__":
    unittest.main()
