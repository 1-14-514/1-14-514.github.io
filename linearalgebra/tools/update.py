#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
线性代数 · 自习室 —— 题库维护脚本
=====================================
用法（在网站根目录或任意目录运行均可）：
  python tools/update.py build                 # 重新生成 data/library.js
  python tools/update.py validate              # 校验题库（不写文件）
  python tools/update.py add-kaoyan 新卷.json   # 导入“轲说专项练习卷”格式的考研 JSON
  python tools/update.py add-final 新卷.json    # 导入本站期末卷 JSON 格式
  python tools/update.py list                  # 列出当前 sources 里的试卷

维护流程：
  1. 考研新卷：直接运行 add-kaoyan 新卷.json；或者把原始“轲说专项练习卷”JSON 直接放进
     sources/kaoyan/ 后运行 build —— 脚本会自动识别、拆分为分年文件、按题号合并，并把原始
     整卷归档到 sources/kaoyan/_raw/。期末新卷：运行 add-final 新期末卷.json。
  2. add-kaoyan / add-final / build 都会重建 data/library.js 并做校验；
  3. 本地直接打开 index.html，或提交到 GitHub Pages。

防转义错误：
  - 所有 JSON 通过 Python json 模块解析/写出，LaTeX 反斜杠自动双写；
  - 校验时会扫描字符串中的控制字符（如 \b、\f），以及 $ 与 \\begin/\\end 是否配对。
"""
import json
import os
import re
import sys
import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_FINAL = ROOT / "sources" / "final"
SRC_KAOYAN = ROOT / "sources" / "kaoyan"
OUT = ROOT / "data" / "library.js"

SECTION_CHAPTER = {
    "det": "ch1", "mat": "ch2", "eq": "ch3", "vec": "ch4",
    "eig": "ch5", "quad": "ch6", "app": "ch7",
}

# 原始“轲说专项练习卷”没有关联小节，这里按题号维护映射；以后新题未命中时回退到章节。
KAOYAN_SECTION_MAP = {
    ("math2-2026", 8): "mat-2",
    ("math2-2026", 9): "mat-3",
    ("math2-2026", 16): "quad-3",
    ("math2-2026", 22): "vec-3",
    ("math2-2025", 8): "eig-1",
    ("math2-2025", 9): "mat-4",
    ("math2-2025", 10): "mat-3",
    ("math2-2025", 16): "eq-3",
    ("math2-2025", 22): "quad-3",
    ("math2-2024", 8): "mat-4",
    ("math2-2024", 9): "mat-3",
    ("math2-2024", 10): "eig-2",
    ("math2-2024", 16): "vec-2",
    ("math2-2024", 22): "eig-3",
    ("math2-2023", 8): "mat-2",
    ("math2-2023", 22): "eig-2",
    ("math2-2022", 8): "eig-2",
    ("math2-2022", 9): "eq-3",
    ("math2-2022", 10): "det-2",
    ("math2-2022", 16): "mat-4",
    ("math2-2022", 22): "quad-2",
}
KAOYAN_DIFFICULTY = {
    ("math2-2026", 8): 2, ("math2-2026", 9): 2, ("math2-2026", 16): 3, ("math2-2026", 22): 3,
    ("math2-2025", 8): 2, ("math2-2025", 9): 2, ("math2-2025", 10): 3, ("math2-2025", 16): 3, ("math2-2025", 22): 3,
    ("math2-2024", 8): 2, ("math2-2024", 9): 3, ("math2-2024", 10): 3, ("math2-2024", 16): 2, ("math2-2024", 22): 3,
    ("math2-2023", 8): 2, ("math2-2023", 22): 3,
    ("math2-2022", 8): 2, ("math2-2022", 9): 2, ("math2-2022", 10): 2, ("math2-2022", 16): 2, ("math2-2022", 22): 3,
}
CHAPTER_FALLBACK = {"行列式": "det-1", "矩阵": "mat-1", "向量组与线性方程组": "vec-1", "特征值与特征向量": "eig-1", "二次型": "quad-1"}
# 直接放进 sources/kaoyan/ 的原始“轲说专项练习卷”会被自动拆分合并，原文件归档到这里（构建时不扫描子目录）。
RAW_KAOYAN_ARCHIVE = SRC_KAOYAN / "_raw"


def load_json(path):
    with open(path, "r", encoding="utf-8-sig") as f:
        return json.load(f)


def dump_json(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
        f.write("\n")


def md_bold_to_html(text):
    """把 **加粗** 转成 <strong>，不改动 LaTeX。"""
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text, flags=re.S)
    return text


def analysis_to_steps(text, type_name=""):
    """把原始解析（含【分析】【解答】与空行分段）拆成逐步卡片，保留全部公式与推导。"""
    if not text:
        return []
    text = text.replace("\r\n", "\n").replace("\r", "\n").strip()
    text = text.replace("【分析】", "\n\n@@分析@@\n").replace("【解答】", "\n\n@@解答@@\n")
    blocks = [b.strip() for b in re.split(r"\n\s*\n", text) if b.strip()]
    steps = []
    mode = "分析"
    for b in blocks:
        if b == "@@分析@@":
            mode = "分析"; continue
        if b == "@@解答@@":
            mode = "解答"; continue
        b = md_bold_to_html(b)
        # 将单个换行转成 <br>（保留块内公式结构）
        b = re.sub(r"(?<!\\)\n", "<br>", b)
        title = "思路分析" if mode == "分析" else "解答步骤"
        plain = re.sub(r"\*\*|<[^>]+>", "", b)
        if plain.startswith("第一步"):
            title = "第一步"
        elif plain.startswith("第二步"):
            title = "第二步"
        elif plain.startswith("第三步"):
            title = "第三步"
        elif plain.startswith("第四步"):
            title = "第四步"
        elif re.match(r"^[（(]\s*[1-4]\s*[）)]", plain):
            title = "第 " + re.sub(r"[^0-9]", "", plain[:4]) + " 问"
        if type_name == "选择" and mode == "分析" and len(steps) == 0:
            title = "思路分析"
        steps.append({"title": title, "html": b})
    return steps


def normalize_type(t):
    t = str(t or "").strip()
    if "选择" in t: return "选择"
    if "填空" in t: return "填空"
    return "解答"


def normalize_final(paper):
    pid = paper["paperId"]
    out_qs = []
    qs = sorted(paper.get("questions", []), key=lambda q: (0 if str(q.get("no", "")).isdigit() else 1, int(q["no"]) if str(q.get("no", "")).isdigit() else 0))
    # 保留源文件中的顺序（试卷题号顺序）
    qs = paper.get("questions", [])
    for i, q in enumerate(qs, 1):
        sec = q.get("sectionRef") or "mat-1"
        chapter = q.get("chapter") or SECTION_CHAPTER.get(sec.split("-")[0], "ch2")
        qid = q.get("id") or f"{pid}-{i:02d}"
        no = str(q.get("no", i))
        options = q.get("options") or {}
        if isinstance(options, list):
            options = {chr(65 + k): v for k, v in enumerate(options)}
        steps = q.get("steps") or []
        norm_steps = []
        for s in steps:
            if isinstance(s, str):
                norm_steps.append({"title": "步骤", "html": s})
            else:
                norm_steps.append({"title": s.get("title", "步骤"), "html": s.get("html", "")})
        out_qs.append({
            "id": qid, "examType": "final", "paperId": pid, "paperTitle": paper.get("title", ""),
            "paperShort": paper.get("shortTitle", pid), "paperOrder": paper.get("order", 99),
            "no": no, "label": f"{pid} 第 {no} 题" if no.isdigit() else f"{pid} {no}",
            "type": normalize_type(q.get("type")), "score": q.get("score", 0),
            "chapter": chapter, "sectionRef": sec, "difficulty": q.get("difficulty", 2),
            "tags": q.get("tags") or [], "stem": q.get("stem", ""), "options": options,
            "answer": q.get("answer", ""), "keyPoint": q.get("keyPoint", ""),
            "steps": norm_steps, "pitfalls": q.get("pitfalls") or [],
        })
    return out_qs


def normalize_kaoyan(paper):
    pid = paper["paperId"]
    year = paper.get("year")
    subject = paper.get("subject", "数学二")
    out_qs = []
    for q in paper.get("questions", []):
        idx = q.get("index", q.get("no"))
        key = (pid, int(idx)) if str(idx).isdigit() else (pid, idx)
        sec = q.get("sectionRef") or KAOYAN_SECTION_MAP.get(key)
        if not sec:
            sec = CHAPTER_FALLBACK.get(q.get("chapter", ""), "eq-3")
        chapter = SECTION_CHAPTER.get(sec.split("-")[0], "ch2")
        options = q.get("options") or {}
        steps = q.get("steps")
        if not steps:
            steps = analysis_to_steps(q.get("analysis", ""), normalize_type(q.get("type")))
        norm_steps = []
        for s in steps:
            if isinstance(s, str):
                norm_steps.append({"title": "步骤", "html": md_bold_to_html(s)})
            else:
                norm_steps.append({"title": s.get("title", "步骤"), "html": md_bold_to_html(s.get("html", ""))})
        # 若原始解析没有被完全转换（steps 太少而 raw analysis 很长），用完整解析再生成一次
        if q.get("analysis") and len(norm_steps) <= 1:
            norm_steps = analysis_to_steps(q.get("analysis", ""), normalize_type(q.get("type")))
        qtype = normalize_type(q.get("type"))
        out_qs.append({
            "id": q.get("id") or f"K-{pid}-{idx}", "examType": "kaoyan", "paperId": pid,
            "paperTitle": paper.get("title") or f"{year} 年{subject} · 线性代数真题",
            "paperShort": paper.get("shortTitle") or f"{year} {subject}", "year": year, "subject": subject,
            "paperOrder": paper.get("order", -int(year or 0)),
            "no": str(idx), "label": f"{year} {subject} 第 {idx} 题",
            "type": qtype, "score": q.get("score", 0),
            "chapter": chapter, "sectionRef": sec, "difficulty": q.get("difficulty") or KAOYAN_DIFFICULTY.get(key, 3 if qtype == "解答" else 2),
            "tags": [t for t in [q.get("chapter"), q.get("knowledgePoint")] if t],
            "knowledgePoint": q.get("knowledgePoint", ""),
            "stem": q.get("stem", ""), "options": options, "answer": q.get("answer", ""),
            "keyPoint": q.get("keyPoint", ""), "steps": norm_steps,
            "pitfalls": q.get("pitfalls") or [], "wrongOptions": q.get("wrongOptions") or {},
        })
    # 按题号排序
    out_qs.sort(key=lambda x: int(x["no"]) if str(x["no"]).isdigit() else 0)
    return out_qs


def is_raw_kaoyan(obj):
    """判断一个 JSON 是否是原始“轲说专项练习卷”格式（整份卷，未按年份拆分）。"""
    if not isinstance(obj, dict):
        return False
    if obj.get("kind") == "keshuo.math.exercise":
        return True
    qs = obj.get("questions")
    if isinstance(qs, list) and qs and isinstance(qs[0], dict) and "paperId" not in obj:
        return "position" in qs[0] and "paperId" in qs[0]
    return False


def merge_kaoyan_paper(p):
    """把一份考研卷（同 paperId）按题号合并进 sources/kaoyan/<paperId>.json；同题号新题覆盖旧题。"""
    dest = SRC_KAOYAN / f"{p['paperId']}.json"
    if dest.exists():
        old = load_json(dest)
        by_no = {str(x.get("no")): x for x in old.get("questions", [])}
        for x in p.get("questions", []):
            by_no[str(x.get("no"))] = x
        old["questions"] = sorted(by_no.values(), key=lambda x: int(x["no"]) if str(x.get("no", "")).isdigit() else 0)
        old["source"] = p.get("source", old.get("source", ""))
        for k in ("title", "shortTitle", "year", "subject", "order", "paperId"):
            if old.get(k) in (None, "") and p.get(k) not in (None, ""):
                old[k] = p[k]
        dump_json(dest, old)
    else:
        dump_json(dest, p)
    return dest


def ingest_raw_kaoyan_files(verbose=True):
    """自动处理直接放进 sources/kaoyan/ 的原始“轲说专项练习卷”JSON：
    按 paperId 拆分、与已有分年文件按题号合并，然后把原文件移到 sources/kaoyan/_raw/ 归档。
    """
    if not SRC_KAOYAN.exists():
        return []
    ingested = []
    for f in sorted(SRC_KAOYAN.glob("*.json")):
        try:
            obj = load_json(f)
        except Exception as e:
            print(f"[警告] 无法读取 {f.name}：{e}")
            continue
        if not is_raw_kaoyan(obj):
            continue
        papers = kaoyan_raw_to_papers(obj)
        summary = []
        for p in papers:
            dest = merge_kaoyan_paper(p)
            summary.append(f"{p['paperId']}（本次 {len(p['questions'])} 题）")
            ingested.append({"file": f.name, "paperId": p["paperId"], "count": len(p["questions"]), "dest": dest.name})
        RAW_KAOYAN_ARCHIVE.mkdir(parents=True, exist_ok=True)
        target = RAW_KAOYAN_ARCHIVE / f.name
        if target.exists():
            k = 2
            while target.exists():
                target = RAW_KAOYAN_ARCHIVE / f"{f.stem}-{k}{f.suffix}"
                k += 1
        try:
            f.replace(target)
            archived = str(target.relative_to(ROOT))
        except Exception as e:
            archived = f"（归档失败：{e}）"
        if verbose:
            print(f"[自动导入] 检测到原始考研卷 {f.name}：已拆分合并 → " + "、".join(summary) + f"；原文件已归档到 {archived}")
    return ingested


def all_questions():
    # 关键：先自动整理“直接放进 sources/kaoyan/ 的原始 JSON”，避免 build 时 KeyError: 'paperId'
    ingest_raw_kaoyan_files(verbose=True)
    finals = []
    kaoyans = []
    final_meta = []
    kaoyan_meta = []
    for f in sorted(SRC_FINAL.glob("*.json")):
        p = load_json(f)
        qs = normalize_final(p)
        finals.extend(qs)
        final_meta.append({
            "paperId": p.get("paperId", f.stem), "title": p.get("title", ""), "shortTitle": p.get("shortTitle", p.get("paperId", f.stem)),
            "subtitle": p.get("subtitle", ""), "source": p.get("source", ""), "order": p.get("order", 99),
            "questionCount": len(qs), "file": f.name,
        })
    for f in sorted(SRC_KAOYAN.glob("*.json")):
        p = load_json(f)
        if is_raw_kaoyan(p):
            # 正常情况下已在上面自动合并并归档；若归档失败也跳过，避免重复或报错
            print(f"[提示] {f.name} 仍是原始整卷格式，已跳过（内容已合并到分年文件）")
            continue
        qs = normalize_kaoyan(p)
        kaoyans.extend(qs)
        kaoyan_meta.append({
            "paperId": p.get("paperId", f.stem), "title": p.get("title", ""), "shortTitle": p.get("shortTitle", ""),
            "year": p.get("year"), "subject": p.get("subject", "数学二"), "source": p.get("source", ""),
            "order": p.get("order", -int(p.get("year") or 0)), "questionCount": len(qs), "file": f.name,
        })
    final_meta.sort(key=lambda m: (m.get("order", 99), m["paperId"]))
    kaoyan_meta.sort(key=lambda m: (-(m.get("year") or 0), m["paperId"]))
    return finals, kaoyans, final_meta, kaoyan_meta


def iter_strings(obj, path=""):
    if isinstance(obj, str):
        yield path, obj
    elif isinstance(obj, dict):
        for k, v in obj.items():
            yield from iter_strings(v, f"{path}.{k}" if path else str(k))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from iter_strings(v, f"{path}[{i}]")


def validate_questions(qs):
    errors, warnings = [], []
    seen = set()
    for q in qs:
        qid = q.get("id")
        if not qid:
            errors.append("存在没有 id 的题目"); continue
        if qid in seen:
            errors.append(f"题目 id 重复：{qid}")
        seen.add(qid)
        for field in ("stem", "answer"):
            if not str(q.get(field, "")).strip():
                errors.append(f"{qid} 缺少 {field}")
        if not q.get("steps"):
            warnings.append(f"{qid} 没有逐步解析")
        if q.get("type") == "选择":
            opts = q.get("options") or {}
            if len(opts) < 2:
                errors.append(f"{qid} 是选择题但选项不足")
        for path, s in iter_strings({k: v for k, v in q.items() if k not in ("paperTitle", "paperShort", "label")}):
            # 控制字符检查（正常换行/制表符除外）
            bad_ctrl = [hex(ord(ch)) for ch in s if ord(ch) < 32 and ch not in "\n\t"]
            if bad_ctrl:
                errors.append(f"{qid} {path} 含控制字符 {sorted(set(bad_ctrl))}，可能是 JSON 转义错误（如 \\b、\\f）")
            # 美元符号配对（忽略 \$）
            dollars = len(re.findall(r"(?<!\\)\$", s))
            if dollars % 2 != 0:
                warnings.append(f"{qid} {path} 的 $ 数量为奇数（{dollars}），请检查公式配对")
            # \begin / \end 配对
            begins = re.findall(r"\\begin\{([^}]+)\}", s)
            ends = re.findall(r"\\end\{([^}]+)\}", s)
            if len(begins) != len(ends):
                warnings.append(f"{qid} {path} 的 \\begin/\\end 数量不一致（{len(begins)} vs {len(ends)}）")
    return errors, warnings


def build(verbose=True):
    finals, kaoyans, final_meta, kaoyan_meta = all_questions()
    allq = finals + kaoyans
    errors, warnings = validate_questions(allq)
    if errors:
        print("[校验失败] 发现以下错误，未写入 library.js：")
        for e in errors[:60]:
            print("  - " + e)
        if warnings:
            print("[提示]")
            for w in warnings[:30]:
                print("  - " + w)
        return False
    used_labs = []
    meta = {
        "builtAt": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "buildDate": datetime.date.today().isoformat(),
        "counts": {"final": len(finals), "kaoyan": len(kaoyans), "total": len(allq)},
        "finalPapers": final_meta, "kaoyanPapers": kaoyan_meta,
        "chapters": sorted({q["chapter"] for q in allq}),
        "validation": {"errors": 0, "warnings": len(warnings), "warningSamples": warnings[:20]},
    }
    lib = {"meta": meta, "questions": allq}
    text = json.dumps(lib, ensure_ascii=False, separators=(",", ":"))
    text = text.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* 自动生成，请勿手改：修改 sources/ 后运行 python tools/update.py build */\n")
        f.write("window.LA_LIBRARY = " + text + ";\n")
    if verbose:
        print(f"[完成] 期末 {len(finals)} 题（{len(final_meta)} 卷），考研 {len(kaoyans)} 题（{len(kaoyan_meta)} 卷），合计 {len(allq)} 题")
        print(f"[输出] {OUT}（{OUT.stat().st_size / 1024:.1f} KB）")
        if warnings:
            print(f"[提示] {len(warnings)} 条校验提醒（前 10 条）：")
            for w in warnings[:10]:
                print("  - " + w)
    return True


def save_final_paper(p, overwrite=True):
    pid = p.get("paperId")
    if not pid:
        raise ValueError("期末卷 JSON 缺少 paperId")
    p.setdefault("title", f"线性代数期末模拟试卷（{pid}）")
    p.setdefault("shortTitle", f"期末模拟 {pid}")
    p.setdefault("order", 99)
    p.setdefault("questions", [])
    path = SRC_FINAL / f"{pid}.json"
    if path.exists() and not overwrite:
        # 合并同题号题目，新的覆盖旧的
        old = load_json(path)
        by_no = {str(x.get("no")): x for x in old.get("questions", [])}
        for x in p["questions"]:
            by_no[str(x.get("no"))] = x
        old["questions"] = list(by_no.values())
        p = old
    dump_json(path, p)
    return path


def kaoyan_raw_to_papers(raw):
    """把原始 keshuo.math.exercise 格式按 paperId 拆成若干卷。"""
    groups = {}
    for q in raw.get("questions", []):
        pid = q.get("paperId") or f"math2-{q.get('year', 'unknown')}"
        groups.setdefault(pid, []).append(q)
    papers = []
    for pid, qs in groups.items():
        qs_sorted = sorted(qs, key=lambda x: x.get("position", 0))
        first = qs_sorted[0]
        year = first.get("year")
        subject = first.get("subject", "数学二")
        paper = {
            "paperId": pid, "title": f"{year} 年{subject} · 线性代数真题（专项练习）", "shortTitle": f"{year} {subject}",
            "year": year, "subject": subject, "order": -int(year or 0),
            "source": "轲说专项练习卷（原始 JSON 导入）",
            "questions": [],
        }
        for q in qs_sorted:
            idx = q.get("index")
            key = (pid, int(idx)) if str(idx).isdigit() else (pid, idx)
            sec = q.get("sectionRef") or KAOYAN_SECTION_MAP.get(key) or CHAPTER_FALLBACK.get(q.get("chapter", ""), "eq-3")
            paper["questions"].append({
                "no": str(idx), "index": idx, "type": q.get("type", "选择题"),
                "chapter": q.get("chapter", ""), "knowledgePoint": q.get("knowledgePoint", ""),
                "sectionRef": sec, "difficulty": q.get("difficulty") or KAOYAN_DIFFICULTY.get(key, 3 if "解答" in str(q.get("type", "")) else 2),
                "stem": q.get("stem", ""), "options": q.get("options") or {}, "answer": q.get("answer", ""),
                "analysis": q.get("analysis", ""), "keyPoint": q.get("keyPoint", ""),
                "pitfalls": q.get("pitfalls") or [], "wrongOptions": q.get("wrongOptions") or {},
            })
        papers.append(paper)
    return papers


def add_kaoyan(path, rebuild=True):
    raw = load_json(Path(path))
    if raw.get("kind") == "keshuo.math.exercise" or ("questions" in raw and raw["questions"] and "position" in raw["questions"][0]):
        papers = kaoyan_raw_to_papers(raw)
    elif "paperId" in raw and "questions" in raw:
        papers = [raw]
        papers[0].setdefault("source", "外部 JSON 导入")
        papers[0].setdefault("order", -int(papers[0].get("year") or 0))
    else:
        raise ValueError("无法识别的考研 JSON 结构：需要 kind=keshuo.math.exercise 或本站规范格式（含 paperId、questions）")
    for p in papers:
        dest = merge_kaoyan_paper(p)
        print(f"[导入考研] {p['paperId']}：{len(p['questions'])} 题 → {dest.relative_to(ROOT)}")
    if rebuild:
        return build()


def add_final(path, rebuild=True):
    p = load_json(Path(path))
    path_out = save_final_paper(p, overwrite=True)
    print(f"[导入期末] {p.get('paperId')}：{len(p.get('questions', []))} 题 → {path_out.relative_to(ROOT)}")
    if rebuild:
        return build()


def cmd_list():
    finals, kaoyans, final_meta, kaoyan_meta = all_questions()
    print("期末卷：")
    for m in final_meta:
        print(f"  {m['paperId']}  {m['questionCount']:>2} 题  {m['title']}  ← {m['file']}")
    print("考研卷：")
    for m in kaoyan_meta:
        print(f"  {m['paperId']}  {m['questionCount']:>2} 题  {m['title']}  ← {m['file']}")
    print(f"合计：期末 {len(finals)} 题 + 考研 {len(kaoyans)} 题 = {len(finals) + len(kaoyans)} 题")


def cmd_validate():
    finals, kaoyans, _, _ = all_questions()
    errors, warnings = validate_questions(finals + kaoyans)
    print(f"共校验 {len(finals) + len(kaoyans)} 题（期末 {len(finals)}，考研 {len(kaoyans)}）")
    if errors:
        print(f"[错误] {len(errors)} 条：")
        for e in errors[:80]: print("  - " + e)
    else:
        print("[通过] 没有发现结构性错误")
    if warnings:
        print(f"[提醒] {len(warnings)} 条：")
        for w in warnings[:60]: print("  - " + w)
    return not errors


def main():
    args = sys.argv[1:]
    if not args or args[0] == "build":
        ok = build()
        sys.exit(0 if ok else 1)
    elif args[0] == "validate":
        sys.exit(0 if cmd_validate() else 1)
    elif args[0] == "list":
        cmd_list()
    elif args[0] == "add-kaoyan" and len(args) >= 2:
        ok = add_kaoyan(args[1]); sys.exit(0 if ok else 1)
    elif args[0] == "add-final" and len(args) >= 2:
        ok = add_final(args[1]); sys.exit(0 if ok else 1)
    else:
        print(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    main()
