import time
import unittest
from unittest.mock import patch

import gate


class Gates(unittest.TestCase):
    def setUp(self):
        uid = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
        self.env = dict.fromkeys(["TENANT", "CLIENT", "AUDIENCE", "SUB", "DEMO_GROUP"], uid)
        self.env.update(GITHUB_SHA="a"*40, ZIP_SHA="b"*64, GITHUB_ACTOR="author", QA_LOGIN="tester",
                        REVIEWER="reviewer", GITHUB_RUN_ID="23", GITHUB_RUN_ATTEMPT="1",
                        GITHUB_REF="refs/heads/main", GITHUB_REPOSITORY=gate.REPO, EXPIRY=str(int(time.time())+600),
                        CI_RUN="10", QA_ID="17", SCM_IP="8.8.8.8", DEMO_IP="1.1.1.1")
        controls = patch.object(gate, "E", self.env)
        controls.start()
        self.addCleanup(controls.stop)
        self.config = dict(ipSecurityRestrictionsDefaultAction="Deny",
                           ipSecurityRestrictions=[dict(action="Allow", ipAddress=ip + "/32")
                                                   for ip in ("8.8.8.8", "1.1.1.1")],
                           use32BitWorkerProcess=True,
                           scmIpSecurityRestrictionsUseMain=False, scmIpSecurityRestrictionsDefaultAction="Deny",
                           scmIpSecurityRestrictions=[dict(action="Allow", ipAddress="8.8.8.8/32")])
        self.settings = dict(WEBSITE_NODE_DEFAULT_VERSION="~22", SCM_DO_BUILD_DURING_DEPLOYMENT="false", ENABLE_ORYX_BUILD="false")
        self.principals = dict(groups=[uid])
        self.aad = dict(enabled=True, registration=dict(clientId=uid,
                        openIdIssuer="https://login.microsoftonline.com/"+uid+"/v2.0"),
                        validation=dict(defaultAuthorizationPolicy=dict(allowedPrincipals=self.principals)))
        self.auth = dict(platform=dict(enabled=True), identityProviders=dict(azureActiveDirectory=self.aad),
                         globalValidation=dict(requireAuthentication=True, unauthenticatedClientAction="Return401"))

    def test_controls(self):
        def check():
            gate.controls(self.config, self.auth, self.settings)
        check()
        for obj, field, value in [
            (self.config, "ipSecurityRestrictionsDefaultAction", "Allow"),
            (self.config, "scmIpSecurityRestrictionsUseMain", True),
            (self.config["ipSecurityRestrictions"][0], "ipAddress", "0.0.0.0/0"),
            (self.config["scmIpSecurityRestrictions"][0], "ipAddress", "1.1.1.1/32"),
            (self.settings, "SCM_DO_BUILD_DURING_DEPLOYMENT", "true"),
            (self.settings, "ENABLE_ORYX_BUILD", "true"),
            (self.config, "scmIpSecurityRestrictionsDefaultAction", "Allow"),
            (self.config["scmIpSecurityRestrictions"][0], "ipAddress", "0.0.0.0/0"),
            (self.aad["registration"], "openIdIssuer", "common"),
            (self.principals, "groups", []), (self.principals, "identities", ["user"]),
            (self.auth["identityProviders"], "google", {"enabled": True}),
            (self.auth["globalValidation"], "excludedPaths", ["/api"]),
        ]:
            with self.subTest(field=field), patch.dict(obj, {field: value}), self.assertRaises(SystemExit):
                check()

    @patch("gate.gh")
    def test_binding(self, gh):
        commit = self.env["GITHUB_SHA"]
        body = ("QA PASS "+commit+" qa-10-42-"+self.env["ZIP_SHA"]+"\nhttps://github.com/"+gate.REPO+
                "/actions/runs/14\nGROUP-ONLY VERIFIED / UNASSIGNED DENIED PAGES AND APIS")
        qa = dict(user=dict(login="tester"), body=body)
        responses = {"/commits/main": dict(sha=commit),
                          "/actions/runs/10": dict(head_sha=commit, conclusion="success", event="push",
                                                  head_branch="main", run_attempt=1, path=".github/workflows/ci.yml"),
                          "/issues/comments/17": qa,
                          "/actions/runs/14": dict(head_sha=commit, conclusion="success", id=14,
                                                  path=".github/workflows/qa.yml", event="workflow_dispatch",
                                                  head_branch="main", workflow_id=77, run_attempt=1),
                          "/actions/workflows/qa.yml": dict(id=77),
                          "/actions/runs/10/artifacts": dict(artifacts=[dict(name="sample-staging", expired=False, id=42)]),
                          "/actions/runs/14/artifacts": dict(artifacts=[dict(name="qa-10-42-"+self.env["ZIP_SHA"], expired=False, id=80)])}
        pr = dict(number=8, merged_at="now", merge_commit_sha=commit, base=dict(ref="main"), head=dict(sha="e"*40))
        pr_ci = dict(id=5, run_attempt=1, event="pull_request", head_sha="e"*40, pull_requests=[dict(number=8)], conclusion="success")
        responses["/commits/"+commit+"/pulls"] = [pr]
        responses["/actions/workflows/ci.yml/runs?event=pull_request&head_sha="+"e"*40] = dict(workflow_runs=[pr_ci])
        gh.side_effect = responses.__getitem__
        original = gate.record()
        for obj, field, value in [(pr_ci, "run_attempt", 2), (responses["/actions/runs/10"], "run_attempt", 2), (pr, "merged_at", None), (pr_ci, "conclusion", "failure"), (pr_ci, "pull_requests", [])]:
            with patch.dict(obj, {field: value}), self.assertRaises(SystemExit):
                gate.record()
        run = responses["/actions/runs/14"]
        proof = responses["/actions/runs/14/artifacts"]["artifacts"][0]
        for field, value in [("head_sha", "f"*40), ("path", ".github/workflows/other.yml"),
                             ("workflow_id", 78), ("head_branch", "dev"), ("run_attempt", 2),
                             ("conclusion", "failure"), ("event", "push")]:
            with self.subTest(field=field), patch.dict(run, {field: value}), self.assertRaises(SystemExit):
                gate.record()
        for marker in ("qa-11-42-"+self.env["ZIP_SHA"], "qa-10-43-"+self.env["ZIP_SHA"], "qa-10-42-"+"a"*64):
            with self.subTest(marker=marker), patch.dict(proof, name=marker), self.assertRaises(SystemExit):
                gate.record()
        with patch.dict(proof, expired=True), self.assertRaises(SystemExit):
            gate.record()
        with patch.dict(responses["/actions/runs/10/artifacts"]["artifacts"][0], id=43), self.assertRaises(SystemExit):
            gate.record()
        for field, value in [("GITHUB_RUN_ID", "99"), ("SUB", "b"+self.env["SUB"][1:])]:
            with patch.dict(self.env, {field: value}):
                self.assertNotEqual(original, gate.record())
        for field, value in [("GITHUB_RUN_ATTEMPT", "2"), ("EXPIRY", "1"), ("EXPIRY", "9999999999"),
                             ("ZIP_SHA", "c"*64), ("REVIEWER", "author"), ("GITHUB_SHA", "d"*40)]:
            with patch.dict(self.env, {field: value}), self.assertRaises(SystemExit):
                gate.record()
        with patch.dict(qa, body=""), self.assertRaises(SystemExit):
            gate.record()

    @patch("gate.gh")
    def test_approval(self, gh):
        self.env["APPROVED_RELEASE"] = "example"
        gh.return_value = [dict(state="approved", user=dict(login="reviewer"), comment="APPROVE example",
                                environments=[dict(name="sample-staging")])]
        gate.approved("example")
        with self.assertRaises(SystemExit):
            gate.approved("other")
        gh.return_value = []
        with self.assertRaises(SystemExit):
            gate.approved("example")

    @patch("gate.subprocess.check_output")
    def test_anonymous(self, curl):
        curl.return_value = "401"
        gate.anonymous("demo")
        self.assertEqual(curl.call_count, 5)
        with self.assertRaises(SystemExit):
            gate.anonymous("demo", outside=True)
        curl.return_value = "403"
        gate.anonymous("demo", outside=True)
        with self.assertRaises(SystemExit):
            gate.anonymous("demo")
        curl.side_effect = ["401", "401", "200"]
        with self.assertRaises(SystemExit):
            gate.anonymous("demo")


if __name__ == "__main__":
    unittest.main()
