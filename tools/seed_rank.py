"""Reyting sahifasini LOKAL sinash uchun 190 ta test foydalanuvchi (haqiqiyga o'xshash ismlar bilan, dizaynni tekshirish uchun).

Ishlatish (kompyuteringizda, server.py turgan papkada):
    python tools/seed_rank.py --db rumiyo.db            # 190 ta test foydalanuvchi qo'shadi
    python tools/seed_rank.py --db rumiyo.db --n 50     # boshqa son
    python tools/seed_rank.py --db rumiyo.db --clean    # hammasini o'chiradi

Keyin serverni lokal ishga tushiring:  DATA_DIR=. TALK_SECRET=x python server.py
Test yozuvlar "test" turida saqlanadi: Render'da (haqiqiy serverda) server ularni reytingga qo'shmaydi.
"""
import argparse, os, random, sqlite3, sys, time
from datetime import datetime, timedelta, timezone

BASE = 900000000          # haqiqiy Telegram ID lar bilan to'qnashmasin
FIRST = ["Aziz", "Jasur", "Sardor", "Bekzod", "Doniyor", "Javohir", "Otabek", "Sherzod", "Ulug'bek", "Shoxrux", "Firdavs", "Abdulloh", "Muhammadali", "Islom", "Asadbek",
         "Dilnoza", "Madina", "Sevara", "Nilufar", "Gulnoza", "Shahzoda", "Mohinur", "Zarina", "Kamola", "Malika", "Dildora", "Feruza", "Nodira", "Sabina", "Muslima",
         "Алексей", "Дмитрий", "Анна", "Мария", "Тимур", "Камила", "Rustam", "Laylo", "Bobur", "Oydin"]
DECO = ["", "", "", "", " 🔥", " ✨", " 💎", " 🇺🇿", " ⚡", " 😎", " 🌸", " 🦅"]
LAST = ["", "", "", "", " A.", " B.", " K.", " M.", " N.", " R.", " S.", " T.", " Y."]
TZ = timezone(timedelta(hours=5))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", required=True, help="rumiyo.db fayli (lokal)")
    ap.add_argument("--n", type=int, default=190)
    ap.add_argument("--min", type=int, default=10)
    ap.add_argument("--max", type=int, default=5000)
    ap.add_argument("--clean", action="store_true", help="test foydalanuvchilarni o'chirish")
    a = ap.parse_args()
    if os.getenv("RENDER"):
        sys.exit("Bu skript faqat lokal sinov uchun: Render (haqiqiy server) ichida ishlamaydi.")
    if not os.path.exists(a.db):
        sys.exit("Baza topilmadi: %s (avval serverni bir marta lokal ishga tushiring, u bazani yaratadi)" % a.db)
    db = sqlite3.connect(a.db)
    db.execute("CREATE TABLE IF NOT EXISTS xplog(u INTEGER, day TEXT, ts INTEGER, kind TEXT, pts INTEGER)")
    db.execute("CREATE TABLE IF NOT EXISTS uname(u INTEGER PRIMARY KEY, tg TEXT, nick TEXT, said INTEGER DEFAULT 0, lvl TEXT, ts INTEGER, sk INTEGER DEFAULT 0)")
    db.execute("DELETE FROM xplog WHERE u>? AND u<=? AND kind='test'", (BASE, BASE + 100000))
    db.execute("DELETE FROM uname WHERE u>? AND u<=?", (BASE, BASE + 100000))
    if a.clean:
        db.commit()
        print("Test foydalanuvchilar o'chirildi.")
        return
    now, day = int(time.time()), datetime.now(TZ).strftime("%Y-%m-%d")
    lv = ["A0", "A1", "A1", "A2", "A2", "B1", "B2"]
    for i in range(1, a.n + 1):
        u = BASE + i
        nm = random.choice(FIRST) + random.choice(LAST) + random.choice(DECO)
        db.execute("INSERT INTO uname(u, tg, nick, said, lvl, ts, sk) VALUES(?,?,NULL,1,?,?,?)", (u, nm, random.choice(lv), now, random.randint(0, 60)))
        db.execute("INSERT INTO xplog(u, day, ts, kind, pts) VALUES(?,?,?,?,?)", (u, day, now - random.randint(0, 3600), "test", random.randint(a.min, a.max)))
    db.commit()
    print("%d ta test foydalanuvchi qo'shildi (ball %d-%d). O'chirish: --clean" % (a.n, a.min, a.max))


if __name__ == "__main__":
    main()
