#!/usr/bin/env python3
"""对主题仓库做本地结构、哈希、引用、契约和通用敏感串检查。"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

CANDIDATE_FILES = {
    "assets/ui.428ee5016ef8.css",
    "assets/app.914c55747fd4.css",
    "assets/custom.0b0c6234bad6.css",
    "assets/site.fed7dad97e4b.css",
    "assets/vendor.06a79db9c559.js",
    "assets/ui.51032d5f993a.js",
    "assets/app.683b2a66ca9d.js",
    "assets/custom.d2306b9c85cb.js",
    "assets/site.0db9e598facf.js",
    "dashboard.blade.php",
}

I18N_FILES = {
    "assets/i18n/en-US.js",
    "assets/i18n/fa-IR.js",
    "assets/i18n/ja-JP.js",
    "assets/i18n/ko-KR.js",
    "assets/i18n/vi-VN.js",
    "assets/i18n/zh-CN.js",
    "assets/i18n/zh-TW.js",
}
THEME_FILES = {
    "assets/theme/black.css",
    "assets/theme/darkblue.css",
    "assets/theme/default.css",
    "assets/theme/green.css",
}
OLD_RESOURCE_NAMES = {
    "components.chunk.css",
    "umi.css",
    "custom.css",
    "taohua-ui-v2.css",
    "vendors.async.js",
    "components.async.js",
    "umi.js",
    "custom.js",
    "env.example.js",
}
REQUIRED_CONTRACTS = (
    "authorization",
    "umi_locale",
    "window.settings",
    "webpackJsonp",
    "/api/v1",
    "/theme/default/assets/theme/",
)
# 只检查通用的密钥形态；生产域名和账号由仓库外的审计流程单独提供。
GENERIC_SECRET_PATTERNS = (
    re.compile(r"-----BEGIN (?:RSA|OPENSSH|EC|DSA) PRIVATE KEY-----"),
    re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b"),
    re.compile(r"\b(?:ghp|github_pat)_[A-Za-z0-9_]{20,}\b"),
    re.compile(r"\b(?:xox[baprs])-[A-Za-z0-9-]{16,}\b"),
    re.compile(r"\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b"),
)


def rel(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def text_paths() -> list[Path]:
    paths: list[Path] = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or ".git" in path.parts:
            continue
        if path.suffix.lower() in {".js", ".css", ".php", ".json", ".conf", ".md", ".txt"}:
            paths.append(path)
    return paths


def runtime_text_paths() -> list[Path]:
    paths = []
    for path in [ROOT / "dashboard.blade.php", ROOT / "config.json", ROOT / "assets"]:
        candidates = [path] if path.is_file() else list(path.rglob("*"))
        for item in candidates:
            if item.is_file() and item.suffix.lower() in {".js", ".css", ".php", ".json"}:
                paths.append(item)
    return paths


def check_structure(issues: list[str]) -> dict[str, int]:
    # Git 元数据不属于发布载荷，克隆后存在 .git 时应忽略其内容和计数。
    all_paths = [p for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts]

    for path in all_paths:
        name = path.name
        if ".bak" in name or name in OLD_RESOURCE_NAMES or name.startswith("env.example"):
            issues.append(f"发现不应发布的旧资源、备份或示例文件：{rel(path)}")

    for item in sorted(CANDIDATE_FILES | {"config.json"}):
        if not (ROOT / item).is_file():
            issues.append(f"缺少必需文件：{item}")
    for item in sorted(I18N_FILES | THEME_FILES):
        if not (ROOT / item).is_file():
            issues.append(f"缺少运行时支持文件：{item}")

    return {"files": len(all_paths), "bytes": sum(p.stat().st_size for p in all_paths)}


def check_hashes(issues: list[str]) -> dict[str, str]:
    hashes: dict[str, str] = {}
    pattern = re.compile(r"^[^.]+\.([0-9a-f]{12})\.(?:css|js)$")
    for item in sorted(CANDIDATE_FILES):
        path = ROOT / item
        if not path.is_file() or path.suffix not in {".css", ".js"}:
            continue
        match = pattern.match(path.name)
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        hashes[item] = digest
        if not match:
            issues.append(f"候选资源文件名没有十二位内容哈希：{item}")
        elif digest[:12] != match.group(1):
            issues.append(f"资源哈希与文件名不一致：{item}")
    return hashes


def check_template_and_config(issues: list[str]) -> dict[str, object]:
    template_path = ROOT / "dashboard.blade.php"
    template = template_path.read_text(encoding="utf-8") if template_path.is_file() else ""
    for item in sorted(CANDIDATE_FILES - {"dashboard.blade.php"}):
        if Path(item).name not in template:
            issues.append(f"模板未引用候选资源：{item}")

    refs = re.findall(r"/theme/\{\{\$theme\}\}/assets/([^\"']+)", template)
    for value in refs:
        value = value.split("?", 1)[0]
        if value and not (ROOT / "assets" / value).is_file():
            issues.append(f"模板引用的资源不存在：assets/{value}")

    for item in OLD_RESOURCE_NAMES:
        if item in template:
            issues.append(f"模板仍引用旧资源：{item}")

    config_path = ROOT / "config.json"
    config: dict[str, object] = {}
    if config_path.is_file():
        try:
            config = json.loads(config_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            issues.append(f"config.json 不是有效 JSON：{exc}")
        if config.get("images") not in {"", None}:
            issues.append("config.json 的 images 应为空模板值，不能绑定固定背景地址。")
    return {"template_references": len(refs), "config_name": config.get("name", "")}


def check_contracts(issues: list[str]) -> list[str]:
    scope_parts: list[str] = []
    for path in runtime_text_paths():
        try:
            scope_parts.append(path.read_text(encoding="utf-8"))
        except UnicodeDecodeError:
            continue
    scope = "\n".join(scope_parts)
    missing = [item for item in REQUIRED_CONTRACTS if item not in scope]
    if missing:
        issues.append("缺少运行契约标记：" + ", ".join(missing))
    return missing


def check_generic_secrets(issues: list[str], extra_forbidden: list[str]) -> list[str]:
    findings: list[str] = []
    patterns = list(GENERIC_SECRET_PATTERNS)
    patterns.extend(re.compile(re.escape(value)) for value in extra_forbidden if value)
    for path in runtime_text_paths():
        try:
            data = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for pattern in patterns:
            if pattern.search(data):
                findings.append(f"{rel(path)}：匹配 {pattern.pattern}")
    if findings:
        issues.append("发现通用敏感串，请人工复核：" + "；".join(findings))
    return findings


def check_css_balance(issues: list[str]) -> None:
    for path in sorted(ROOT.glob("assets/*.css")):
        text = path.read_text(encoding="utf-8")
        if text.count("{") != text.count("}"):
            issues.append(f"CSS 花括号数量不平衡：{rel(path)}")
        if text.count("(") != text.count(")"):
            issues.append(f"CSS 括号数量不平衡：{rel(path)}")


def check_js_syntax(node: str | None, issues: list[str]) -> dict[str, object]:
    js_files = sorted(ROOT.glob("assets/*.js")) + sorted(ROOT.glob("assets/i18n/*.js"))
    binary = node or shutil.which("node")
    if not binary:
        return {"engine": "未找到 Node.js", "passed": False, "skipped": True}
    errors: list[str] = []
    for path in js_files:
        result = subprocess.run(
            [binary, "--check", str(path)],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if result.returncode:
            errors.append(f"{rel(path)}：{(result.stderr or result.stdout).strip()[:500]}")
    if errors:
        issues.append("JavaScript 语法检查失败：" + "；".join(errors))
    return {"engine": binary, "passed": not errors, "files": len(js_files), "errors": errors}


def main() -> int:
    parser = argparse.ArgumentParser(description="检查主题仓库的结构、哈希和运行契约")
    parser.add_argument("--node", default="", help="可选的本地 Node.js 可执行文件路径")
    parser.add_argument("--forbid", action="append", default=[], help="额外的审计字符串，由仓库外审计流程传入")
    args = parser.parse_args()

    issues: list[str] = []
    summary = check_structure(issues)
    hashes = check_hashes(issues)
    template = check_template_and_config(issues)
    missing_contracts = check_contracts(issues)
    secret_findings = check_generic_secrets(issues, args.forbid)
    check_css_balance(issues)
    js = check_js_syntax(args.node or None, issues)
    result = {
        "passed": not issues,
        "repository": str(ROOT),
        "files": summary["files"],
        "bytes": summary["bytes"],
        "candidate_hashes": hashes,
        "template": template,
        "missing_contracts": missing_contracts,
        "generic_sensitive_findings": secret_findings,
        "javascript": js,
        "issues": issues,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
