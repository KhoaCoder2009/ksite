#!/usr/bin/env python3
"""Tra cứu điểm VietSchool theo SBD bằng cách gọi thẳng máy chủ (không mở trình duyệt, không đăng nhập)."""
from __future__ import annotations

import argparse
import csv
import importlib
import json
import logging
import re
import subprocess
import sys
import time
import unicodedata
from pathlib import Path
from typing import Any
from urllib.parse import urljoin


def ensure_packages() -> None:
    """Cài `requests` nếu máy chưa có."""
    try:
        import requests  # noqa: F401
    except ImportError:
        print("Đang cài requests...", flush=True)
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "requests"])
        except subprocess.CalledProcessError:
            sys.exit("Cài thất bại. Trên Linux/WSL hãy dùng venv (python3 -m venv .venv).")
        importlib.invalidate_caches()


ensure_packages()
import requests  # noqa: E402

PAGE = "/home/tracuudiemtracnghiem"
API = "/Home/Invoke"
DEFAULT_SCHOOL_ID = "1074112"  # THPT Bình Phú-Bình Dương
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/159.0.0.0 Safari/537.36")
log = logging.getLogger("vietschool")

# ===== Google Sheets: dán 2 giá trị của bạn vào đây =====
SHEET_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxXXwz7dl9ASZvrBZQeA3aN82LkTKIPjs0juOHUBtW6WxMGXQw9W7I8s8NEFDqduWvJRA/exec"              # URL Web app (kết thúc bằng /exec)
SHEET_KEY = "20702009"     # phải giống KEY trong Code.gs


# ===== Nén/giải nén LZString (trang dùng compressToUTF16 cho tham số gửi đi) =====
def compress_utf16(text: str) -> str:
    """LZString.compressToUTF16 (port từ JS)."""
    bits_per_char = 15
    dictionary: dict[str, int] = {}
    to_create: dict[str, bool] = {}
    w = ""
    enlarge, size, nbits = 2, 3, 2
    out: list[str] = []
    st = {"val": 0, "pos": 0}

    def put(bit: int) -> None:
        st["val"] = (st["val"] << 1) | bit
        if st["pos"] == bits_per_char - 1:
            st["pos"] = 0
            out.append(chr(st["val"] + 32))
            st["val"] = 0
        else:
            st["pos"] += 1

    def write(value: int, n: int) -> None:
        for _ in range(n):
            put(value & 1)
            value >>= 1

    def emit(word: str) -> None:
        nonlocal enlarge, nbits
        if word in to_create:
            first = ord(word[0])
            if first < 256:
                write(0, nbits)
                write(first, 8)
            else:
                write(1, nbits)
                write(first, 16)
            enlarge -= 1
            if enlarge == 0:
                enlarge = 2 ** nbits
                nbits += 1
            del to_create[word]
        else:
            write(dictionary[word], nbits)
        enlarge -= 1
        if enlarge == 0:
            enlarge = 2 ** nbits
            nbits += 1

    for c in text:
        if c not in dictionary:
            dictionary[c] = size
            size += 1
            to_create[c] = True
        wc = w + c
        if wc in dictionary:
            w = wc
        else:
            emit(w)
            dictionary[wc] = size
            size += 1
            w = c
    if w != "":
        emit(w)
    write(2, nbits)  # đánh dấu hết dữ liệu
    # Đẩy nốt các bit còn lại. Nếu toàn bit 0 thì bỏ qua: ký tự " " cuối chuỗi đã là phần đệm 0
    # (khớp với chuỗi do chính trang web tạo ra).
    while st["val"] != 0:
        st["val"] <<= 1
        if st["pos"] == bits_per_char - 1:
            out.append(chr(st["val"] + 32))
            break
        st["pos"] += 1
    return "".join(out) + " "


def decompress_utf16(s: str) -> str | None:
    """LZString.decompressFromUTF16 (bản port từ JS)."""
    if not s:
        return ""
    length, reset = len(s), 16384
    get = lambda i: (ord(s[i]) - 32) if i < length else 0
    dictionary: dict[int, str] = {0: 0, 1: 1, 2: 2}  # type: ignore
    st = {"val": get(0), "pos": reset, "idx": 1}

    def bits(n: int) -> int:
        out, power = 0, 1
        while power != 2 ** n:
            resb = st["val"] & st["pos"]
            st["pos"] >>= 1
            if st["pos"] == 0:
                st["pos"] = reset
                st["val"] = get(st["idx"])
                st["idx"] += 1
            out |= (1 if resb > 0 else 0) * power
            power <<= 1
        return out

    enlarge, size, nbits = 4, 4, 3
    first = bits(2)
    if first == 0:
        c = chr(bits(8))
    elif first == 1:
        c = chr(bits(16))
    else:
        return ""
    dictionary[3] = c
    w = c
    result = [c]
    while True:
        if st["idx"] > length:
            return ""
        cc = bits(nbits)
        if cc == 0:
            dictionary[size] = chr(bits(8)); size += 1; cc = size - 1; enlarge -= 1
        elif cc == 1:
            dictionary[size] = chr(bits(16)); size += 1; cc = size - 1; enlarge -= 1
        elif cc == 2:
            return "".join(result)
        if enlarge == 0:
            enlarge = 2 ** nbits; nbits += 1
        if cc in dictionary:
            entry = dictionary[cc]
        elif cc == size:
            entry = w + w[0]
        else:
            return None
        result.append(entry)
        dictionary[size] = w + entry[0]; size += 1; enlarge -= 1
        w = entry
        if enlarge == 0:
            enlarge = 2 ** nbits; nbits += 1


COLUMNS = ["Họ và tên", "Lớp", "Tên đợt chấm", "Điểm"]
# Regex theo thứ tự ưu tiên, so với tên trường đã bỏ dấu, bỏ khoảng trắng và viết thường
PATTERNS = {
    "Họ và tên": [r"^hovaten$", r"^hoten$", r"^tenhocsinh$", r"hovaten|hoten|fullname"],
    "Lớp": [r"^tenlop$", r"^lop$", r"^lophoc$", r"lop"],
    "Tên đợt chấm": [r"^tendotcham$", r"^dotcham$", r"dotcham"],
    "Điểm": [r"^diemso$", r"^diem$", r"^tongdiem$", r"^diemtong$", r"diemso|tongdiem", r"diem"],
}


def norm(text: str) -> str:
    """Chữ thường, bỏ dấu tiếng Việt và khoảng trắng."""
    t = unicodedata.normalize("NFD", str(text).lower().replace("đ", "d"))
    return "".join(c for c in t if unicodedata.category(c) != "Mn" and not c.isspace())


def fmt(value: Any) -> str:
    """Định dạng ô: số thực hiện dạng 1,60 như trên trang."""
    if value is None:
        return ""
    if isinstance(value, float):
        return f"{value:.2f}".replace(".", ",")
    return str(value)


def pick_columns(rec: dict[str, Any]) -> dict[str, str]:
    """Lấy 4 cột cần thiết từ một bản ghi."""
    keys = {k: norm(k) for k, v in rec.items() if not isinstance(v, (dict, list))}
    row = {}
    for label, patterns in PATTERNS.items():
        key = next((k for pat in patterns for k, n in keys.items() if re.search(pat, n)), None)
        row[label] = fmt(rec[key]) if key is not None else ""
    return row


def find_records(obj: Any, depth: int = 0) -> list[dict[str, Any]]:
    """Tìm danh sách bản ghi (list các dict) trong phản hồi, kể cả khi JSON lồng trong chuỗi."""
    if depth > 6:
        return []
    if isinstance(obj, str):
        text = obj.strip()
        if text[:1] in "[{":
            try:
                return find_records(json.loads(text), depth + 1)
            except ValueError:
                pass
        return []
    if isinstance(obj, list):
        if obj and all(isinstance(x, dict) for x in obj):
            return obj
        best: list[dict[str, Any]] = []
        for item in obj:
            found = find_records(item, depth + 1)
            best = found if len(found) > len(best) else best
        return best
    if isinstance(obj, dict):
        best = []
        for value in obj.values():
            found = find_records(value, depth + 1)
            best = found if len(found) > len(best) else best
        if not best and any(not isinstance(v, (dict, list)) for v in obj.values()):
            return [obj]
        return best
    return []


JS_TOKEN = re.compile(
    r"""\s*(?:(?P<str>'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")"""
    r"""|(?P<date>new\s+Date\([^)]*\))"""
    r"""|(?P<num>-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)"""
    r"""|(?P<word>[A-Za-z_$][\w$]*)"""
    r"""|(?P<punct>[{}\[\]:,]))""", re.S)


def js_to_json(text: str) -> str:
    """Đổi object kiểu JavaScript (nháy đơn, khóa không nháy) sang JSON."""
    def unescape(m: re.Match) -> str:
        e = m.group(1)
        if e[0] in "ux" and len(e) > 1:
            return chr(int(e[1:], 16))
        return {"n": "\n", "r": "\r", "t": "\t", "b": "\b", "f": "\f"}.get(e, e)

    out, pos, text = [], 0, text.strip()
    while pos < len(text):
        m = JS_TOKEN.match(text, pos)
        if not m:
            raise ValueError(f"Không đọc được tại vị trí {pos}")
        pos, kind = m.end(), m.lastgroup
        tok = m.group(kind)
        if kind == "str":
            body = re.sub(r"\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)", unescape, tok[1:-1], flags=re.S)
            tok = json.dumps(body, ensure_ascii=False)
        elif kind == "date" or (kind == "word" and tok not in ("true", "false", "null")):
            tok = json.dumps(tok)
        prev = out[-1] if out else ""
        if tok == "," and prev in ("[", ","):
            out.append("null")  # ô trống trong mảng: [1,,,2]
        elif tok == "]" and prev == ",":
            out.append("null")
        elif tok == "}" and prev == ",":
            out.pop()  # dấu phẩy thừa: {a:1,}
        out.append(tok)
    return "".join(out)


def find_tables(obj: Any) -> list[dict[str, Any]] | None:
    """Đọc các DataTable {Columns, Rows}. Trả về None nếu không có bảng nào."""
    if isinstance(obj, dict):
        cols = obj.get("Columns")
        if isinstance(cols, list):
            names = [c["Name"] for c in cols]
            rows = next((v for k, v in obj.items() if k != "Columns" and isinstance(v, list)), None)
            if rows is None:
                raise ValueError("DataTable không có danh sách dòng")
            return [r if isinstance(r, dict) else dict(zip(names, r)) for r in rows]
        children = list(obj.values())
    elif isinstance(obj, list):
        children = obj
    else:
        return None
    found = [t for t in map(find_tables, children) if t is not None]
    return [r for t in found for r in t] if found else None


def find_named_table(obj: Any, name: str) -> dict[str, Any] | None:
    """Tìm DataTable theo tên."""
    if isinstance(obj, dict) and obj.get("Type") == "DataTable" and obj.get("Name") == name:
        return obj
    children = obj.values() if isinstance(obj, dict) else obj if isinstance(obj, list) else []
    return next((t for t in (find_named_table(c, name) for c in children) if t), None)


def parse_response(text: str) -> list[dict[str, Any]]:
    """Giải mã phản hồi (JSON thường hoặc JSON nén LZString) thành danh sách bản ghi."""
    candidates = [text]
    if text[:1] not in "[{\"":
        try:
            candidates.append(decompress_utf16(text) or "")
        except Exception:  # chuỗi không phải LZString
            pass
    for cand in candidates:
        try:
            try:
                data = json.loads(cand)
            except ValueError:
                data = json.loads(js_to_json(cand))
            if isinstance(data, dict) and data.get("Error"):
                log.error("Máy chủ báo lỗi: %s", data["Error"])
                return []
            # Phản hồi còn có các bảng Header, Visible, Width, Group: chỉ lấy bảng 'Data'
            records = find_tables(find_named_table(data, "Data") or data)
            if records is None:
                records = find_records(data)
        except (ValueError, KeyError, TypeError):
            continue
        if records:
            return records
    return []


def build_parameter(school_id: str, sbd: str) -> str:
    """Tạo tham số đúng định dạng của trang rồi nén."""
    plain = ("{Type:'Array',ValueType:'Object',Data:[{Type:'Array',ValueType:'string',Data:"
             f"['','Type','GetKetQua','TruongID',{school_id},'SBD','{sbd}','TokenID_BaiLam','']}}]}}")
    return compress_utf16(plain)


def new_session(base_url: str, timeout: int) -> requests.Session:
    """Mở trang tra cứu một lần để nhận cookie phiên (ASP.NET_SessionId)."""
    session = requests.Session()
    session.headers.update({"User-Agent": UA, "Accept-Language": "vi-VN,vi;q=0.9"})
    session.get(urljoin(base_url, PAGE), timeout=timeout).raise_for_status()
    return session


def lookup(session: requests.Session, base_url: str, school_id: str, sbd: str,
           timeout: int) -> tuple[list[dict[str, Any]], str]:
    """Gọi API tra cứu, trả về (bản ghi, nội dung phản hồi gốc)."""
    resp = session.post(
        urljoin(base_url, API), timeout=timeout,
        data={"className": "Elearning.Core.HSTraCuuDiemThi", "functionName": "HS_TraCuuDiemThi",
              "parameter": build_parameter(school_id, sbd)},
        headers={"X-Requested-With": "XMLHttpRequest", "Origin": base_url.rstrip("/"),
                 "Referer": urljoin(base_url, PAGE), "Accept": "text/plain, */*; q=0.01"})
    resp.raise_for_status()
    return parse_response(resp.text), resp.text


def full_row(sbd: str, rec: dict[str, Any]) -> dict[str, Any]:
    """Giữ TẤT CẢ các trường máy chủ trả về, kèm SBD đã tra."""
    row: dict[str, Any] = {"SBD tra cứu": sbd}
    for key, value in rec.items():
        if value is None:
            value = ""
        elif isinstance(value, (dict, list)):
            value = json.dumps(value, ensure_ascii=False)
        row[key] = value
    return row


def save_all(rows: list[dict[str, Any]], out: Path, url: str) -> bool:
    """Lưu bảng tổng hợp ra CSV trên máy, rồi đẩy lên Google Sheets."""
    headers = list(dict.fromkeys(k for r in rows for k in r))
    stamp = time.strftime("%Y-%m-%d %H.%M.%S")
    path = out / f"tong_hop_{stamp}.csv"
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows([[fmt(r.get(h)) for h in headers] for r in rows])
    log.info("Đã lưu bản tổng hợp trên máy: %s", path)
    if not url:
        log.warning("Chưa có URL Google Sheets (SHEET_WEBAPP_URL hoặc --sheet) nên chưa đẩy lên mạng")
        return False
    payload = {"key": SHEET_KEY, "tab": f"Tra cứu {stamp}", "headers": headers,
               "rows": [[r.get(h, "") for h in headers] for r in rows]}
    try:
        resp = requests.post(url, json=payload, timeout=120)
        resp.raise_for_status()
        result = resp.json()
    except (requests.RequestException, ValueError) as exc:
        log.error("Không đẩy được lên Google Sheets: %s (kiểm tra URL và quyền triển khai)", exc)
        return False
    if not result.get("ok"):
        log.error("Google Sheets báo lỗi: %s", result.get("error"))
        return False
    print(f"\nĐã ghi {len(rows)} dòng lên Google Sheets: {result['url']}")
    return True


def print_table(headers: list[str], rows: list[list[str]], max_width: int = 40) -> None:
    """In bảng có kẻ ô bằng ký tự ASCII."""
    def cut(text: str) -> str:
        text = unicodedata.normalize("NFC", " ".join(str(text).split()))
        return text if len(text) <= max_width else text[: max_width - 3] + "..."

    table = [[cut(c) for c in r] for r in rows]
    widths = [max(len(h), *(len(r[i]) for r in table)) for i, h in enumerate(headers)]
    line = "+" + "+".join("-" * (w + 2) for w in widths) + "+"
    row_text = lambda cells: "| " + " | ".join(c.ljust(w) for c, w in zip(cells, widths)) + " |"
    print(line)
    print(row_text(headers))
    print(line.replace("-", "="))
    for r in table:
        print(row_text(r))
        print(line)


def main() -> int:
    """Đọc tham số, tra từng SBD và lưu kết quả."""
    p = argparse.ArgumentParser(description="Tra cứu điểm VietSchool theo SBD (gọi thẳng máy chủ)")
    p.add_argument("--sbd", nargs="+", help="một hoặc nhiều số báo danh (bỏ trống sẽ được hỏi)")
    p.add_argument("--tu", type=int, help="tra theo khoảng: SBD bắt đầu (số thường, dùng kèm --den)")
    p.add_argument("--den", type=int, help="tra theo khoảng: SBD kết thúc (số thường, dùng kèm --tu)")
    p.add_argument("--truong", default=DEFAULT_SCHOOL_ID, help="mã số trường (TruongID)")
    p.add_argument("--url", default="https://truonghocviet.vn")
    p.add_argument("--output", default="./output")
    p.add_argument("--timeout", type=int, default=20)
    p.add_argument("--debug", action="store_true", help="lưu phản hồi gốc của máy chủ")
    p.add_argument("--sheet", default=SHEET_WEBAPP_URL, help="URL Web app của Google Sheets")
    p.add_argument("--nghi", type=float, default=0.5, help="số giây nghỉ giữa hai lần tra")
    args = p.parse_args()
    logging.basicConfig(format="%(levelname)s %(message)s", level=logging.INFO)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if not args.truong.isdigit():
        p.error("--truong phải là mã số, ví dụ 1074112 (muốn nhập theo tên hãy dùng vietschool_diemthi.py)")
    if (args.tu is None) != (args.den is None):
        p.error("--tu và --den phải đi kèm nhau")

    # Không truyền tham số nào trên dòng lệnh -> hỏi người dùng chọn kiểu tra cứu
    if args.sbd is None and args.tu is None and args.den is None:
        print("1. Tra một hoặc vài số báo danh lẻ")
        print("2. Tra theo khoảng số báo danh (từ ... đến ...)")
        choice = input("Chọn (1/2): ").strip()
        if choice == "2":
            args.tu = int(input("Từ SBD: ").strip())
            args.den = int(input("Đến SBD: ").strip())
        else:
            args.sbd = input("Số báo danh (cách nhau bằng dấu cách): ").split()

    if args.tu is not None and args.den is not None:
        if args.tu > args.den:
            p.error("--tu phải nhỏ hơn hoặc bằng --den")
        range_sbds = [str(n) for n in range(args.tu, args.den + 1)]
        sbds = (args.sbd or []) + range_sbds
    else:
        sbds = args.sbd or []
    bad = [x for x in sbds if not x.isalnum()]
    if bad:
        p.error(f"SBD chỉ gồm chữ và số: {bad}")
    out = Path(args.output)
    out.mkdir(parents=True, exist_ok=True)
    code = 0
    all_rows: list[dict[str, Any]] = []
    try:
        t0 = time.perf_counter()
        session = new_session(args.url, args.timeout)
        log.info("Nhận phiên: %.1fs", time.perf_counter() - t0)
        for sbd in sbds:
            time.sleep(args.nghi)
            t1 = time.perf_counter()
            records, raw = lookup(session, args.url, args.truong, sbd, args.timeout)
            if args.debug or not records:
                (out / f"phanhoi_{sbd}.txt").write_text(raw, encoding="utf-8")
            if not records:
                log.error("SBD %s: không đọc được kết quả. Phản hồi (300 ký tự đầu): %r "
                          "(đã lưu file phanhoi_%s.txt)", sbd, raw[:300], sbd)
                code = 2
                continue
            all_rows.extend(full_row(sbd, r) for r in records)
            rows = [pick_columns(r) for r in records]
            with open(out / f"diem_{sbd}.csv", "w", newline="", encoding="utf-8-sig") as f:
                writer = csv.DictWriter(f, fieldnames=COLUMNS)
                writer.writeheader()
                writer.writerows(rows)
            (out / f"diem_{sbd}.json").write_text(
                json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
            print(f"\nSBD {sbd}: tìm thấy {len(rows)} bài ({time.perf_counter() - t1:.1f}s)")
            print_table(COLUMNS, [[r[c] for c in COLUMNS] for r in rows])
    except requests.RequestException as exc:
        log.error("Lỗi mạng: %s", exc)
        code = 1
    except KeyboardInterrupt:
        log.warning("Đã dừng, đang lưu phần đã tra được...")
        code = 1
    if all_rows and not save_all(all_rows, out, args.sheet):
        code = code or 3
    return code


if __name__ == "__main__":
    sys.exit(main())