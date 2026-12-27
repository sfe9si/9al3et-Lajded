import io
import json
import tempfile
import threading
import unittest
import wave
from http.server import HTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from unittest.mock import patch
import media


def silence():
    data = io.BytesIO()
    with wave.open(data, "wb") as wav:
        wav.setparams((1,2,16000,0,"NONE",""))
        wav.writeframes(bytes(32000))
    return data.getvalue()


class Fixture(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path == "/release_task" and body["instrumental"]:
            result = {"task_id":"fixture"}
        elif self.path == "/query_result" and body["task_id_list"] == ["fixture"]:
            result = [{"status":1,"result":json.dumps([{"file":"/v1/audio?path=a"}])}]
        else:
            return self.send_error(400)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps({"data":result}).encode())

    def do_GET(self):
        if self.path != "/v1/audio?path=a":
            return self.send_error(404)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(silence())


class MediaTest(unittest.TestCase):
    def test_adapters(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(media, "OUT", Path(tmp)):
            with HTTPServer(("127.0.0.1",0), Fixture) as server:
                thread = threading.Thread(target=server.serve_forever,daemon=True)
                thread.start()
                try:
                    media.score(server.server_port)
                finally:
                    server.shutdown()
                    thread.join()
            audio = media.OUT/"music.wav"
            self.assertEqual(audio.read_bytes(),silence())
            csv = media.OUT/"a.csv"
            header = ",timeCode,blendShapes.JawOpen,blendShapes.EyeBlinkLeft,blendShapes.EyeBlinkRight\n"
            csv.write_text(header+"0,0.2,0.5,1,0\n")
            media.import_face(csv,audio)
            self.assertEqual(json.loads((media.OUT/"face.json").read_text()),[[0.2,0.5,1,0]])
            csv.write_text(header+"0,4,0.5,1,0\n")
            with self.assertRaises(ValueError):
                media.import_face(csv,audio)


if __name__ == "__main__":
    unittest.main()
