"""Local ACE-Step 1.5 and Audio2Face-3D output adapters."""
import argparse
import csv
import io
import json
import math
from pathlib import Path
import time
from urllib.request import Request, build_opener, HTTPRedirectHandler, ProxyHandler
import wave

OUT = Path(__file__).resolve().parent / "godot"


class LocalOnly(HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError("Redirect rejected")


def validate(audio):
    with wave.open(io.BytesIO(audio)) as wav:
        if wav.getsampwidth() != 2 or wav.getnchannels() not in (1, 2) or not wav.getnframes():
            raise ValueError("Expected PCM16 mono/stereo WAV")
        if len(wav.readframes(wav.getnframes())) != wav.getnframes()*2*wav.getnchannels():
            raise ValueError("Incomplete WAV")
        return wav.getnframes()/wav.getframerate()


def score(port):
    client = build_opener(ProxyHandler({}), LocalOnly())

    def request(path, body=None):
        req = Request(f"http://127.0.0.1:{port}"+path,
                      None if body is None else json.dumps(body).encode(),
                      {"Content-Type": "application/json"})
        with client.open(req, timeout=45) as response:
            payload = response.read(32000001)
            if len(payload)>32000000:
                raise ValueError("Response too large")
            return payload if body is None else json.loads(payload)["data"]

    job = request("/release_task", {
        "prompt": "Original instrumental for a night phone call in Sfax, sparse oud, soft brushed percussion, low strings, intimate suspense, 78 bpm",
        "lyrics": "[Instrumental]", "instrumental": True, "thinking": False,
        "audio_format": "wav", "audio_duration": 30, "batch_size": 1
    })["task_id"]
    deadline = time.monotonic()+900
    while time.monotonic()<deadline:
        result = request("/query_result", {"task_id_list": [job]})[0]
        status = int(result["status"])
        if status == 1:
            rows = result["result"]
            path = (json.loads(rows) if isinstance(rows,str) else rows)[0]["file"]
            if not path.startswith("/v1/audio?path="):
                raise ValueError("Expected ACE-Step local audio path")
            audio = request(path)
            validate(audio)
            (OUT/"music.wav").write_bytes(audio)
            return
        if status != 0:
            raise RuntimeError(f"ACE-Step {job} failed")
        time.sleep(3)
    raise TimeoutError(job)


def import_face(csv_path, voice):
    audio = voice.read_bytes()
    duration = validate(audio)
    frames = []
    with csv_path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            fields = {k.split(".")[-1].lower().replace("_",""):float(v)
                      for k,v in row.items() if k and k.split(".")[-1].lower().replace("_","")
                      in ("timecode","jawopen","eyeblinkleft","eyeblinkright")}
            t = fields["timecode"]
            if not all(map(math.isfinite,fields.values())) or not 0 <= t <= duration+0.1 or (frames and t<frames[-1][0]):
                raise ValueError("Check timeCode in seconds and voice duration")
            frames.append([t]+[min(1,max(0,fields[k])) for k in ("jawopen","eyeblinkleft","eyeblinkright")])
    if not frames:
        raise ValueError("Empty animation")
    (OUT/"voice.wav").write_bytes(audio)
    (OUT/"face.json").write_text(json.dumps(frames))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(required=True, dest="action")
    commands.add_parser("music").add_argument("--port", default=8001,type=int)
    face = commands.add_parser("face")
    face.add_argument("csv",type=Path)
    face.add_argument("wav",type=Path)
    args = parser.parse_args()
    try:
        if args.action == "music":
            score(args.port)
        else:
            import_face(args.csv,args.wav)
    except (OSError,ValueError,KeyError,IndexError,RuntimeError,wave.Error,EOFError) as exc:
        parser.error(str(exc))
