#!/usr/bin/env python3
"""Build a Chrome/Brave unpacked-extension ZIP from the repository root."""
import json
from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]
if len(sys.argv) > 1 and sys.argv[1] != f"v{version}":
    raise SystemExit(f"Tag {sys.argv[1]} does not match manifest version {version}")

files = [
    "manifest.json", "background.js", "content.js", "themes.js", "style.css",
    "popup.html", "popup.js", "popup-style.css", "assets/donation-bangla-qr.jpg", "icon16.png", "icon48.png",
    "icon128.png", "tinyasr-offscreen.html", "tinyasr-offscreen.js",
    "tinyasr-settings.html", "tinyasr-settings.js", "tinyasr-store.js",
    "tinyasr-worker.js", "tinyasr-worklet.js", "tinyasr/tinyasr.wasm",
    "tinyasr/silero_vad.onnx.gz", "tinyasr/LICENSE",
]
output = root / "dist" / f"bangla-voice-extension-v{version}.zip"
output.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
print(output)
