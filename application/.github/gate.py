"""Fail closed before staging. Only the deploy mode writes to Azure."""
import hashlib
import ipaddress
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time

E = os.environ
APP = "example-demo-app"
GROUP = "example-resource-group"
PLAN = "example-service-plan"
REPO = "example-org/example-repository"
BASE = "repos/" + REPO
API = "?api-version=2025-05-01"


def require(ok, label):
    if not ok:
        raise SystemExit("Blocked: " + label)


def read(*args):
    return json.loads(subprocess.check_output(args))


def gh(path):
    return read("gh", "api", BASE + path)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def check_time():
    require(E["GITHUB_RUN_ATTEMPT"] == "1" and 0 < int(E["EXPIRY"]) - time.time() <= 3600,
            "expired, too far ahead or rerun")


def candidate():
    require(E["GITHUB_REPOSITORY"] == REPO and E["GITHUB_REF"] == "refs/heads/main", "main only")
    require(re.fullmatch("[1-9][0-9]*", E["CI_RUN"]) and re.fullmatch("[0-9a-f]{64}", E["ZIP_SHA"]), "inputs")
    commit = E["GITHUB_SHA"]
    require(gh("/commits/main")["sha"] == commit, "main moved")
    ci = gh("/actions/runs/" + E["CI_RUN"])
    require(ci["path"] == ".github/workflows/ci.yml" and ci["event"] in ("push", "workflow_dispatch")
            and ci["run_attempt"] == 1 and ci["head_branch"] == "main" and ci["head_sha"] == commit and ci["conclusion"] == "success",
            "main CI")
    items = gh("/actions/runs/" + E["CI_RUN"] + "/artifacts")["artifacts"]
    require(len(items) == 1 and items[0]["name"] == "sample-staging" and not items[0]["expired"], "CI artifact")
    artifact = str(items[0]["id"])
    return commit, artifact, f"qa-{E['CI_RUN']}-{artifact}-{E['ZIP_SHA']}"


def download(folder):
    subprocess.run(["gh", "run", "download", E["CI_RUN"], "-R", REPO, "-n", "sample-staging",
                    "-D", str(folder)], check=True)
    require(sha((folder / "site.zip").read_bytes()) == E["ZIP_SHA"], "download")


def record():
    check_time()
    require(E["GITHUB_REPOSITORY"] == REPO and E["GITHUB_REF"] == "refs/heads/main", "repository/ref")
    for key in ("CI_RUN", "QA_ID", "GITHUB_RUN_ID"):
        require(re.fullmatch("[1-9][0-9]*", E[key]), key)
    for key in ("SUB", "TENANT", "CLIENT", "AUDIENCE", "DEMO_GROUP"):
        require(re.fullmatch("[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}", E[key]), key)
    allowed_ips()
    require(re.fullmatch("[a-f0-9]{64}", E["ZIP_SHA"]), "ZIP checksum")
    people = [E[k].lower() for k in ("GITHUB_ACTOR", "QA_LOGIN", "REVIEWER")]
    require(all(re.fullmatch("[a-z0-9-]+", p) for p in people) and len(set(people)) == 3, "independent reviewers")
    commit, artifact, marker = candidate()
    qa = gh("/issues/comments/" + E["QA_ID"])
    lines = qa["body"].splitlines()
    require(qa["user"]["login"].lower() == people[1] and len(lines) >= 3 and lines[2] == "GROUP-ONLY VERIFIED / UNASSIGNED DENIED PAGES AND APIS"
            and lines[0] == f"QA PASS {commit} {marker}"
            and re.fullmatch(r"https://github\.com/example-org/example-repository/actions/runs/[1-9][0-9]*", lines[1]),
            "QA author, sign-off or evidence link")
    evidence = gh("/actions/runs/" + lines[1].split("/")[-1])
    require(evidence["conclusion"] == "success" and evidence["head_sha"] == commit
            and evidence["path"] == ".github/workflows/qa.yml" and evidence["head_branch"] == "main"
            and evidence["event"] == "workflow_dispatch" and evidence["run_attempt"] == 1
            and evidence["workflow_id"] == gh("/actions/workflows/qa.yml")["id"]
            and str(evidence["id"]) != E["CI_RUN"], "separate QA run")
    proof = gh(f"/actions/runs/{evidence['id']}/artifacts")["artifacts"]
    require(len(proof) == 1 and not proof[0]["expired"] and proof[0]["name"] == marker, "QA ZIP evidence")
    prs = gh("/commits/" + commit + "/pulls")
    merged = [p for p in prs if p["merged_at"] and p["merge_commit_sha"] == commit and p["base"]["ref"] == "main"]
    require(len(merged) == 1, "reviewed main merge required")
    pr = merged[0]
    head = pr["head"]["sha"]
    runs = gh("/actions/workflows/ci.yml/runs?event=pull_request&head_sha=" + head)["workflow_runs"]
    matches = [run for run in runs if run["head_sha"] == head and run["event"] == "pull_request"
               and any(p["number"] == pr["number"] for p in run["pull_requests"])]
    require(matches and matches[0]["run_attempt"] == 1 and matches[0]["conclusion"] == "success", "clean PR CI required")
    fields = {k: E[k] for k in (
        "GITHUB_SHA GITHUB_ACTOR GITHUB_RUN_ID GITHUB_RUN_ATTEMPT CI_RUN ZIP_SHA QA_ID EXPIRY "
        "SUB TENANT CLIENT AUDIENCE DEMO_GROUP SCM_IP DEMO_IP QA_LOGIN REVIEWER").split()}
    fields.update(pr_ci=matches[0]["id"], app=APP, plan=PLAN, artifact=artifact, qa_proof=proof[0]["id"], group=GROUP, region="australiaeast", qa_hash=sha(qa["body"].encode()))
    return json.dumps(fields, sort_keys=True, indent=2)


def approved(fingerprint):
    require(E.get("APPROVED_RELEASE") == fingerprint, "owner record")
    reviews = gh("/actions/runs/" + E["GITHUB_RUN_ID"] + "/approvals")
    require(any(r["state"] == "approved" and r["user"]["login"].lower() == E["REVIEWER"].lower()
                and r["comment"] == "APPROVE " + fingerprint
                and any(x["name"] == "sample-staging" for x in r["environments"])
                for r in reviews), "protected review")


def allowed_ips():
    runner = E["SCM_IP"]
    site = {runner, E["DEMO_IP"] or runner}
    require(all(ipaddress.IPv4Address(ip).is_global for ip in site), "public egress IPs")
    return {ip + "/32" for ip in site}, {runner + "/32"}


def network(config):
    require(config.get("scmIpSecurityRestrictionsUseMain") is False, "SCM must be separate")
    for key, expected in zip(("ipSecurityRestrictions", "scmIpSecurityRestrictions"), allowed_ips()):
        require(config.get(key + "DefaultAction") == "Deny", key + " default")
        rules = [r for r in config[key] if r.get("action") != "Deny"]
        require(len(rules) == len(expected) and {r.get("ipAddress") for r in rules} == expected
                and all(r.get("action") == "Allow" and r.get("tag") in (None, "Default")
                        and not r.get("headers") and not r.get("vnetSubnetResourceId") for r in rules),
                key + " exact allowlist")


def controls(config, auth, settings):
    require(config["use32BitWorkerProcess"] is True and settings.get("WEBSITE_NODE_DEFAULT_VERSION") == "~22",
            "runtime")
    network(config)
    for name in ("SCM_DO_BUILD_DURING_DEPLOYMENT", "ENABLE_ORYX_BUILD"):
        require(settings.get(name, "").lower() == "false", name)
    policy = auth["globalValidation"]
    require(auth["platform"]["enabled"] is True and not auth["platform"].get("configFilePath")
            and policy["requireAuthentication"] is True and not policy.get("excludedPaths")
            and policy["unauthenticatedClientAction"] == "Return401", "mandatory authentication")
    providers = auth["identityProviders"]
    for name, provider in providers.items():
        if name != "azureActiveDirectory" and provider:
            require(name != "customOpenIdConnectProviders" and provider.get("enabled") is False, "alternate provider")
    aad = providers["azureActiveDirectory"]
    reg = aad["registration"]
    require(aad["enabled"] is True and reg["clientId"] == E["AUDIENCE"]
            and reg["openIdIssuer"].rstrip("/") == "https://login.microsoftonline.com/" + E["TENANT"] + "/v2.0",
            "Entra tenant and app")
    principals = aad["validation"]["defaultAuthorizationPolicy"]["allowedPrincipals"]
    require(principals["groups"] == [E["DEMO_GROUP"]] and not principals.get("identities"), "group-only access")


def anonymous(host, outside=False):
    endpoints = [(host, path) for path in ("/", "/search", "/api/deals", "/api/search")]
    endpoints.append((APP + ".scm.azurewebsites.net", "/api/deployments"))
    for domain, path in endpoints:
        args = ["curl", "-q", "-sS", "--max-time", "15", "-o", os.devnull, "-w", "%{http_code}"]
        if path == "/api/search":
            args.extend(["--json", "{}"])
        status = subprocess.check_output([*args, "https://" + domain + path], text=True)
        require(status == ("403" if outside else "401"), "anonymous access " + domain + path + " returned " + status)


def inspect_site(target):
    resource = f"/subscriptions/{E['SUB']}/resourceGroups/{GROUP}/providers/Microsoft.Web/sites/{APP}"
    site = read("az", "rest", "--method", "get", "--url", "https://management.azure.com" + resource + API, "-o", "json")
    props = site["properties"]
    require(site["id"].lower() == resource.lower() and site["location"].lower().replace(" ", "") == "australiaeast"
            and props["publicNetworkAccess"] == "Enabled" and props["httpsOnly"] is True and props["reserved"] is False, "Azure target")
    plan = f"/subscriptions/{E['SUB']}/resourceGroups/{GROUP}/providers/Microsoft.Web/serverfarms/{PLAN}"
    require(props["serverFarmId"].lower() == plan.lower(), "plan ID")
    meta = read("az", "rest", "--method", "get", "--url", "https://management.azure.com" + plan + API, "-o", "json")
    require(meta["sku"]["name"] == "D1" and meta["properties"]["reserved"] is False, "Windows Shared D1")
    host = props["defaultHostName"]
    require(host == APP + ".azurewebsites.net", "host")
    config = read("az", "webapp", "config", "show", *target, "-o", "json")
    settings = read("az", "webapp", "config", "appsettings", "list", *target, "-o", "json")
    auth = read("az", "rest", "--method", "get", "--url",
                "https://management.azure.com" + resource + "/config/authsettingsV2" + API, "-o", "json")
    controls(config, auth["properties"], {x["name"]: x["value"] for x in settings})
    anonymous(host)


def main(mode):
    if mode == "outside":
        anonymous(APP + ".azurewebsites.net", outside=True)
        return
    if mode == "qa":
        require(E["GITHUB_RUN_ATTEMPT"] == "1", "fresh QA run")
        commit, artifact, marker = candidate()
        root = Path(E["RUNNER_TEMP"])
        download(root)
        require(candidate() == (commit, artifact, marker), "artifact changed")
        (root / "evidence.txt").write_text(commit + " " + marker)
        with open(E["GITHUB_ENV"], "a") as env:
            print("QA_MARKER=" + marker, file=env)
        return
    data = record()
    fingerprint = sha(data.encode())
    if mode == "record":
        Path(E["GITHUB_STEP_SUMMARY"]).write_text("~~~json\n" + data + "\n~~~\n\nRelease fingerprint " + fingerprint)
        return
    approved(fingerprint)
    folder = Path(E["RUNNER_TEMP"]) / ("release-" + E["GITHUB_RUN_ID"])
    archive = folder / "site.zip"
    if mode == "verify":
        folder.mkdir()
        download(folder)
        return
    require(mode == "deploy", "mode")
    target = ["--subscription", E["SUB"], "-g", GROUP, "-n", APP]
    inspect_site(target)
    require(record() == data and sha(archive.read_bytes()) == E["ZIP_SHA"], "release changed")
    check_time()
    try:
        subprocess.run(["az", "webapp", "deploy", *target, "--type", "zip", "--src-path", str(archive),
                        "--output", "none"], check=True)
    finally:
        inspect_site(target)
    print("ZIP deployed. Manual unassigned and assigned user checks pending.")


if __name__ == "__main__":
    main(sys.argv[1])
