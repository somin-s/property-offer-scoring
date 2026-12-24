"""Create the Windows ZIP, or smoke-test the same ZIP from CI."""
import hashlib
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import zipfile

root = Path(os.environ["RUNNER_TEMP"])
archive = root / "site.zip"
token = os.environ["NEXT_PUBLIC_MAPBOX_TOKEN"]
fixture = "pk.whitetail_pr.fixture"
if os.environ.get("GITHUB_EVENT_NAME") == "pull_request":
    if sys.argv[1] != "pack" or token != fixture:
        sys.exit("PR requires its non-release fixture")
elif token == fixture or os.environ.get("GITHUB_REF") != "refs/heads/main":
    sys.exit("Release requires main and a restricted public token")
if not re.fullmatch(r"pk\.[\w-]+\.[\w-]+", token, re.ASCII):
    sys.exit("Set the restricted public Mapbox token")
if sys.argv[1] == "pack":
    site = root / "site"
    shutil.copytree(".next/standalone", site)
    shutil.copytree("public", site / "public", dirs_exist_ok=True)
    shutil.copytree(".next/static", site / ".next/static", dirs_exist_ok=True)
    shutil.copyfile(".github/iis.cjs", site / "iis.js")
    shutil.copyfile(".github/web.config", site / "web.config")
    if any(site.rglob(".env*")):
        sys.exit("Environment file in package")
    shutil.make_archive(str(root / "site"), "zip", site)
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
if sys.argv[1] != "pack" and digest != os.environ["ZIP_SHA"]:
    sys.exit("Wrong ZIP")
dest = root / "extracted"
dest.mkdir()
with zipfile.ZipFile(archive) as z:
    if sum(x.file_size for x in z.infolist()) + archive.stat().st_size > 400 * 1024**2:
        sys.exit("Review D1 shared storage headroom")
    z.extractall(dest)
if not any(token.encode() in p.read_bytes() for p in (dest / ".next/static").rglob("*.js")):
    sys.exit("Mapbox token missing from browser bundle")
subprocess.run(["node", ".github/smoke.cjs", str(dest)], check=True, timeout=120)
with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as out:
    print(os.environ["GITHUB_SHA"], digest, file=out)
