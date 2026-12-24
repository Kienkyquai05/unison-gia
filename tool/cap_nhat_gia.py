# Tạo gia.json cho web Unison từ giá PriceLabs + phòng trống OnePMS.
# Chạy: python3 -I cap_nhat_gia.py <file chuỗi xác thực> <thư mục kết quả PriceLabs> <file cấu hình> <gia.json mới> [gia.json cũ]
# File cấu hình (riêng tư, KHÔNG để trong kho này) dạng:
#   {"hotels": {"U": "<hotelID OnePMS>", ...},
#    "rooms": {"harmony:0": {"lid": "<đuôi listing PriceLabs>", "hotel": "U", "rt": "<roomTypeID OnePMS>", "min": ..., "max": ..., "ct": {...}}, ...}}
#   "ct" = công thức giá web (anh Kiên chốt 25/12/2026), G = giá PriceLabs của đêm đó:
#     căn lẻ:      {"k": hệ số, "c": cộng thêm, "gk": trừ mỗi khách thiếu, "d": đệm, "b": số khách ít nhất, "x": tối đa} -> (G*k + c - gk*khách thiếu)*d
#     nguyên tầng: {"them": cộng mỗi khách thêm, "b", "x", "le": [2 căn lẻ]} -> G + them*khách thêm, không cao hơn tổng 2 căn lẻ
#     nguyên nhà:  {"k", "d", "don": phí dọn 1 lần ở} -> G*k*d mỗi đêm, phí dọn tính riêng
#   "trip" = [hệ số, cộng thêm] đang cài trên CMS kênh Trip: giá web (đủ khách) thấp hơn giá này thì báo LỖI. Không có "trip" = không kiểm tra.
# gia.json mỗi phòng: p = giá số khách ít nhất, q = [giá theo từng mức khách], b = số khách mức đầu, f = phí dọn, a = phòng trống, m = số đêm tối thiểu
# Kết quả: dòng cuối "OK ..." là thành công (có thể kèm các dòng "lưu ý: ..." – vẫn đẩy lên nhưng cần báo).
# Lỗi nghiêm trọng: thoát với dòng "LỖI: ..." – KHÔNG được đẩy file lên.
import json, sys, glob, os, time, datetime, urllib.request, urllib.error

TOK, PLDIR, CFG, OUT = sys.argv[1:5]
OLD = sys.argv[5] if len(sys.argv) > 5 else None
DAYS = 180
VN = datetime.timezone(datetime.timedelta(hours=7))
now = datetime.datetime.now(VN)
start = now.date()
dates = [start + datetime.timedelta(days=i) for i in range(DAYS)]
cfg = json.load(open(CFG))
HOT, ROOMS = cfg["hotels"], cfg["rooms"]
notes = []

def die(msg):
    sys.exit("LỖI: " + msg)

# 1) Giá PriceLabs
pl, fresh = {}, {}
files = sorted(glob.glob(os.path.join(PLDIR, "**", "*Pricelabs-get_listing_prices*"), recursive=True), key=os.path.getmtime)
for f in files:
    try:
        d = json.load(open(f))["data"][0]
    except Exception:
        continue
    lid = d["id"].split("___")[-1]
    pl[lid] = {x["date"]: x for x in d["data"]}
    fresh[lid] = d.get("last_refreshed_at")
miss = [k for k, r in ROOMS.items() if r["lid"] not in pl]
if miss:
    die("thiếu giá PriceLabs " + ", ".join(miss))

# 2) Phòng trống OnePMS (tự thử lại khi lỗi mạng hoặc bị giới hạn tần suất)
tok = open(TOK).read().strip()
def call(fn, body):
    last = "không rõ"
    for _ in range(5):
        r = urllib.request.Request(f"https://us-central1-neutron-pms.cloudfunctions.net/api-{fn}",
            data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "authentication": tok, "Accept-Language": "vi"})
        try:
            j = json.loads(urllib.request.urlopen(r, timeout=90).read())
        except urllib.error.HTTPError as e:
            try:
                j = json.loads(e.read() or b"{}")
            except Exception:
                j = {}
            if not j.get("result"):
                last = f"HTTP {e.code}"; time.sleep(20); continue
        except Exception as e:
            last = type(e).__name__; time.sleep(20); continue
        if j.get("result") == "029":
            time.sleep(int(j.get("retryAfterSeconds", 30)) + 1); last = "029"; continue
        return j
    return {"result": "mạng", "message": last}

avail = {}
for hk in sorted({r["hotel"] for r in ROOMS.values()}):
    hid = HOT[hk]
    for k in range(0, DAYS, 60):
        a, b = dates[k], dates[min(k + 60, DAYS) - 1] + datetime.timedelta(days=1)
        j = call("checkAvailabilityAndRate", {"hotelID": hid, "arrivalDate": a.strftime("%d/%m/%Y"), "departureDate": b.strftime("%d/%m/%Y"), "roomTypeID": ""})
        if j.get("result") != "00":
            die(f"OnePMS {j.get('result')} {j.get('message', '')}".strip())
        for rt in j["data"]:
            for x in rt["dailyRates"]:
                avail[(hk, rt["roomTypeID"], x["date"])] = x["num"]

# 3) Ghép và kiểm tra
out, bad = {}, []
tron = lambda v: round(v / 1000) * 1000
for key, r in ROOMS.items():
    P, ct = pl[r["lid"]], r.get("ct")
    if not ct:
        die(f"{key} thiếu công thức giá (ct) trong file cấu hình")
    G, a, m = [], [], []
    for d in dates:
        x = P.get(d.isoformat())
        if x is None and d == start:
            x = P.get((d + datetime.timedelta(days=1)).isoformat())
        n = avail.get((r["hotel"], r["rt"], d.strftime("%d/%m/%Y")))
        G.append(x["price"] if x and x.get("price") and x["price"] > 0 else 0)
        a.append(0 if (not G[-1] or n is None or (x.get("unbookable") or 0)) else int(n))
        m.append(int(x.get("min_stay") or 1) if x else 1)
    # giá PriceLabs vô lý trên đêm còn bán
    lo, hi = 0.7 * r["min"], 1.5 * r["max"]
    odd = [dates[i].strftime("%d/%m") for i in range(DAYS) if a[i] > 0 and not (lo <= G[i] <= hi)]
    if odd:
        bad.append(f"{key} giá bất thường {len(odd)} đêm (vd {', '.join(odd[:3])}; ngưỡng {lo:,.0f}–{hi:,.0f})")
    if not any(a):
        notes.append(f"{key} hết phòng cả 180 ngày – kiểm tra OnePMS/PriceLabs")
    v = {}
    if "le" in ct:
        q = [[tron(g + ct["them"] * k) if g else 0 for g in G] for k in range(ct["x"] - ct["b"] + 1)]
    elif "gk" in ct:
        q = [[tron((g * ct["k"] + ct["c"] - ct["gk"] * (ct["x"] - s)) * ct["d"]) if g else 0 for g in G] for s in range(ct["b"], ct["x"] + 1)]
    else:
        q = [[tron(g * ct["k"] * ct["d"]) if g else 0 for g in G]]
    if r.get("trip"):
        tk, tc = r["trip"]
        low = [dates[i].strftime("%d/%m") for i in range(DAYS) if G[i] and q[-1][i] < G[i] * tk + tc]
        if low:
            bad.append(f"{key} giá web thấp hơn giá đưa cho Trip {len(low)} đêm (vd {', '.join(low[:3])})")
    v["p"] = q[0]
    if len(q) > 1:
        v["q"], v["b"] = q, ct["b"]
    if ct.get("don"):
        v["f"] = int(ct["don"])
    v["a"], v["m"] = a, m
    out[key] = v

# Nguyên tầng không bao giờ đắt hơn đặt 2 căn lẻ trên web cho cùng số khách
def gia_le(key, s, i):
    v = out[key]
    return v["q"][max(0, s - v["b"])][i]
for key, r in ROOMS.items():
    ct = r["ct"]
    if "le" not in ct:
        continue
    A, B = ct["le"]
    xa, xb = ROOMS[A]["ct"]["x"], ROOMS[B]["ct"]["x"]
    for k, row in enumerate(out[key]["q"]):
        s = ct["b"] + k
        for i in range(DAYS):
            t = [gia_le(A, j, i) + gia_le(B, s - j, i) for j in range(1, xa + 1) if 1 <= s - j <= xb and gia_le(A, j, i) and gia_le(B, s - j, i)]
            if row[i] and t and row[i] > min(t):
                row[i] = min(t)

if not any(any(v["a"]) for v in out.values()):
    bad.append("tất cả phòng đều báo hết phòng 180 ngày – nghi OnePMS trả sai")

# so với bản hôm trước
if OLD and os.path.exists(OLD):
    try:
        o = json.load(open(OLD))
        off = (start - datetime.date.fromisoformat(o["s"])).days
        for key, v in out.items():
            ov = o["r"].get(key)
            if not ov:
                continue
            tot = big = 0
            for i in range(DAYS):
                j = i + off
                if 0 <= j < len(ov["p"]) and ov["p"][j] and v["p"][i]:
                    tot += 1
                    if abs(v["p"][i] - ov["p"][j]) / ov["p"][j] > 0.5:
                        big += 1
            if tot >= 30 and big > 0.3 * tot:
                bad.append(f"{key} giá đổi trên 50% ở {big}/{tot} đêm so với hôm trước")
    except Exception as e:
        notes.append(f"không so được với bản cũ ({type(e).__name__})")

# PriceLabs lâu không tính lại giá
for key, r in ROOMS.items():
    t = fresh.get(r["lid"])
    try:
        age = (datetime.datetime.now(datetime.timezone.utc) - datetime.datetime.fromisoformat(t)).total_seconds() / 3600
        if age > 48:
            notes.append(f"{key} PriceLabs chưa tính lại giá {age / 24:.0f} ngày")
    except Exception:
        notes.append(f"{key} không đọc được thời điểm PriceLabs cập nhật")

if bad:
    die("; ".join(bad))
json.dump({"u": now.isoformat(timespec="minutes"), "s": start.isoformat(), "r": out}, open(OUT, "w"), separators=(",", ":"))
for n in notes:
    print("lưu ý:", n)
print("OK", len(out), "phòng/nhà,", DAYS, "ngày từ", start)
