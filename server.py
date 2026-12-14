import ast
import asyncio
import inspect
import ipaddress
import json
import operator
import os
import random
import re
import sqlite3
import socket
import time
import uuid
import sys
from datetime import datetime
from typing import Dict, List, Set, Optional

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, Form, Body
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse, Response
import uvicorn

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
STATIC_DIR = os.path.join(BASE_DIR, "static")
DB_PATH = os.path.join(BASE_DIR, "chat.db")

os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(STATIC_DIR, exist_ok=True)

def find_file(filename):
    p1 = os.path.join(BASE_DIR, filename)
    if os.path.exists(p1):
        return p1
    p2 = os.path.join(BASE_DIR, "static", filename)
    if os.path.exists(p2):
        return p2
    return p1

# ----------------- Turkish Helpers & Game Data -----------------
TR_UPPER_MAP = str.maketrans({
    "i": "İ",
    "ı": "I",
    "ğ": "Ğ",
    "ü": "Ü",
    "ş": "Ş",
    "ö": "Ö",
    "ç": "Ç",
})

def tr_upper(text: str) -> str:
    return (text or "").strip().translate(TR_UPPER_MAP).upper()

WORD_BANK = [
    ("İSTANBUL", "Şehir"), ("ANKARA", "Başkent"), ("ERZURUM", "Şehir"),
    ("KAHVE", "İçecek"), ("ÇAYDANLIK", "Mutfak Eşyası"), ("BAKLAVA", "Tatlı"),
    ("BİLGİSAYAR", "Teknoloji"), ("YAZILIM", "Meslek / Alan"), ("TELEFON", "İletişim"),
    ("GALATASARAY", "Futbol Takımı"), ("FENERBAHÇE", "Futbol Takımı"), ("BEŞİKTAŞ", "Futbol Takımı"),
    ("KARADENİZ", "Bölge / Deniz"), ("KAPADOKYA", "Turistik Yer"), ("PAMUKKALE", "Doğal Güzellik"),
    ("GÜVERCİN", "Kuş Türü"), ("KAPLUMBAĞA", "Hayvan"), ("KELEBEK", "Hayvan"),
    ("GÖKYÜZÜ", "Doğa"), ("AYYILDIZ", "Sembol"), ("YILDIRIM", "Doğa Olayı"),
    ("OKYANUS", "Coğrafya"), ("VOLKAN", "Doğa"), ("ŞELALE", "Doğa"),
    ("GİTAR", "Müzik Aleti"), ("PİYANO", "Müzik Aleti"), ("KEMAN", "Müzik Aleti"),
    ("SİNEMA", "Sanat"), ("TİYATRO", "Sanat"), ("FOTOĞRAF", "Hobi / Anı"),
    ("MASAJ", "Rahatlama"), ("KÜTÜPHANE", "Mekan"), ("ÜNİVERSİTE", "Eğitim"),
    ("TAVLA", "Masa Oyunu"), ("SATRANÇ", "Zeka Oyunu"), ("MONOPOLY", "Masa Oyunu"),
    ("LAHMACUN", "Yemek"), ("İSKENDER", "Yemek"), ("MANTI", "Yemek"),
    ("MENEMEN", "Kahvaltı"), ("DONDURMA", "Tatlı"), ("KARPUZ", "Meyve"),
    ("ÇİLEK", "Meyve"), ("MANDALİNA", "Meyve"), ("PORTAKAL", "Meyve"),
    ("ROKET", "Uzay"), ("GEZEGEN", "Uzay"), ("ASTRONOT", "Meslek"),
    ("PUSULA", "Yön Bulma"), ("KORSAN", "Macera"), ("HAzİNE", "Macera"),
]
# Normalize WORD_BANK cleanly with tr_upper
WORD_BANK = [(tr_upper(w), h) for w, h in WORD_BANK]

def sanitize_game_extra(extra: dict) -> dict:
    """Client'a gönderilmeden önce gizli oyun bilgilerini (kelime / seçimler) maskeler."""
    if not isinstance(extra, dict):
        return {}
    clean = dict(extra)
    gtype = clean.get("game_type")
    if gtype == "rps":
        picks = clean.pop("picks", {}) or {}
        clean["picked_users"] = list(picks.keys())
        if not clean.get("revealed"):
            clean.pop("revealed_picks", None)
    elif gtype == "word":
        secret = clean.pop("secret_word", "")
        guessed = set(clean.get("guessed_letters", []))
        status = clean.get("status", "playing")
        masked = []
        for ch in secret:
            if ch == " " or ch in guessed or status in ("won", "lost"):
                masked.append(ch)
            else:
                masked.append("_")
        clean["masked_word"] = masked
        clean["word_len"] = len(secret.replace(" ", ""))
        if status in ("won", "lost"):
            clean["revealed_word"] = secret
        else:
            clean.pop("revealed_word", None)
    return clean

def format_message_row(row_dict: dict) -> dict:
    """Veritabanı mesaj satırını istemci JSON formatına dönüştürür."""
    m = dict(row_dict)
    if m.get("reactions"):
        try:
            m["reactions"] = json.loads(m["reactions"])
        except Exception:
            m["reactions"] = {}
    else:
        m["reactions"] = {}

    extra = {}
    if m.get("extra_data"):
        try:
            extra = json.loads(m["extra_data"])
        except Exception:
            extra = {}
    if m.get("msg_type") == "game":
        extra = sanitize_game_extra(extra)
    m["extra_data"] = extra
    m["edited"] = bool(m.get("edited", 0))
    m["deleted"] = bool(m.get("deleted", 0))
    return m

# ----------------- Database Setup -----------------
def init_db():
    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    cursor = conn.cursor()
    cursor.execute("PRAGMA journal_mode=WAL;")
    cursor.execute("PRAGMA synchronous=NORMAL;")
    cursor.execute("PRAGMA busy_timeout=15000;")
    
    # Odalar tablosu
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS rooms (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            icon TEXT,
            is_direct INTEGER DEFAULT 0,
            password TEXT DEFAULT '',
            created_by TEXT DEFAULT '',
            invite_code TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    for room_col in [
        "ALTER TABLE rooms ADD COLUMN password TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN created_by TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN invite_code TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN bots_config TEXT DEFAULT '{}'",
        "ALTER TABLE rooms ADD COLUMN rules TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN welcome_message TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN slowmode_seconds INTEGER DEFAULT 0",
        "ALTER TABLE rooms ADD COLUMN banned_words TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN room_kind TEXT DEFAULT 'server'",
        "ALTER TABLE rooms ADD COLUMN avatar_url TEXT DEFAULT ''",
        "ALTER TABLE rooms ADD COLUMN admins_json TEXT DEFAULT '[]'",
    ]:
        try:
            cursor.execute(room_col)
        except Exception:
            pass

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS room_invites (
            id TEXT PRIMARY KEY,
            room_id TEXT NOT NULL,
            from_handle TEXT NOT NULL,
            to_handle TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS room_custom_bots (
            id TEXT PRIMARY KEY,
            room_id TEXT NOT NULL,
            name TEXT NOT NULL,
            trigger_cmd TEXT NOT NULL,
            description TEXT DEFAULT '',
            reply_text TEXT DEFAULT '',
            webhook_url TEXT DEFAULT '',
            icon TEXT DEFAULT 'fa-robot',
            color TEXT DEFAULT '#6366f1',
            created_by TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS room_members (
            room_id TEXT NOT NULL,
            handle TEXT NOT NULL,
            joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (room_id, handle)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS room_subchannels (
            id TEXT PRIMARY KEY,
            parent_room_id TEXT NOT NULL,
            name TEXT NOT NULL,
            channel_type TEXT NOT NULL DEFAULT 'text',
            icon TEXT DEFAULT '',
            description TEXT DEFAULT '',
            config TEXT DEFAULT '{}',
            sort_order INTEGER DEFAULT 0,
            created_by TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS room_xp (
            room_id TEXT NOT NULL,
            handle TEXT NOT NULL,
            xp INTEGER DEFAULT 0,
            level INTEGER DEFAULT 1,
            messages_count INTEGER DEFAULT 0,
            PRIMARY KEY (room_id, handle)
        )
    """)

    # Mesajlar tablosu
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            room_id TEXT NOT NULL,
            sender TEXT NOT NULL,
            content TEXT,
            msg_type TEXT DEFAULT 'text',
            file_url TEXT,
            file_name TEXT,
            file_size TEXT,
            reply_to_id TEXT,
            reply_to_text TEXT,
            reply_to_sender TEXT,
            timestamp TEXT NOT NULL,
            reactions TEXT DEFAULT '{}',
            status TEXT DEFAULT 'sent',
            edited INTEGER DEFAULT 0,
            deleted INTEGER DEFAULT 0,
            extra_data TEXT DEFAULT '{}'
        )
    """)

    for col_sql in [
        "ALTER TABLE messages ADD COLUMN status TEXT DEFAULT 'sent'",
        "ALTER TABLE messages ADD COLUMN edited INTEGER DEFAULT 0",
        "ALTER TABLE messages ADD COLUMN deleted INTEGER DEFAULT 0",
        "ALTER TABLE messages ADD COLUMN extra_data TEXT DEFAULT '{}'",
    ]:
        try:
            cursor.execute(col_sql)
        except Exception:
            pass

    # Kullanıcı Profilleri (Profil fotoğrafı, durum sözü, renk, Spotify, YouTube)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_profiles (
            handle TEXT PRIMARY KEY COLLATE NOCASE,
            username TEXT,
            tag TEXT,
            avatar_url TEXT DEFAULT '',
            status_text TEXT DEFAULT 'Müsait',
            color TEXT DEFAULT '#10b981',
            spotify_track TEXT DEFAULT '{}',
            youtube_track TEXT DEFAULT '{}',
            twitch_track TEXT DEFAULT '{}',
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    try:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN spotify_track TEXT DEFAULT '{}'")
    except Exception:
        pass
    try:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN youtube_track TEXT DEFAULT '{}'")
    except Exception:
        pass
    try:
        cursor.execute("ALTER TABLE user_profiles ADD COLUMN twitch_track TEXT DEFAULT '{}'")
    except Exception:
        pass

    # Sabitlenmiş Mesajlar
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS pinned_messages (
            room_id TEXT PRIMARY KEY,
            msg_id TEXT NOT NULL,
            sender TEXT NOT NULL,
            preview_text TEXT NOT NULL,
            pinned_by TEXT NOT NULL,
            pinned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Birlikte İzle (Watch Together) oda durumları (eski uyumluluk)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS watch_rooms (
            room_id TEXT PRIMARY KEY,
            active INTEGER DEFAULT 0,
            video_id TEXT DEFAULT '',
            url TEXT DEFAULT '',
            title TEXT DEFAULT '',
            playing INTEGER DEFAULT 0,
            playback_time REAL DEFAULT 0.0,
            updated_at REAL DEFAULT 0.0,
            controller TEXT DEFAULT ''
        )
    """)

    # Çoklu Birlikte İzle yayınları (her kullanıcı odada bağımsız yayın açabilir)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS watch_streams (
            stream_id TEXT PRIMARY KEY,
            room_id TEXT NOT NULL,
            host_handle TEXT NOT NULL,
            video_id TEXT DEFAULT '',
            url TEXT DEFAULT '',
            title TEXT DEFAULT '',
            playing INTEGER DEFAULT 0,
            playback_time REAL DEFAULT 0.0,
            updated_at REAL DEFAULT 0.0
        )
    """)

    # Arkadaşlık İstekleri ve Arkadaşlar
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS friend_requests (
            id TEXT PRIMARY KEY,
            from_handle TEXT NOT NULL,
            to_handle TEXT NOT NULL,
            status TEXT DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS friendships (
            user_a TEXT NOT NULL,
            user_b TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (user_a, user_b)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_stickers (
            id TEXT PRIMARY KEY,
            owner_handle TEXT NOT NULL,
            title TEXT DEFAULT 'Sticker',
            image_url TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS user_media_favorites (
            id TEXT PRIMARY KEY,
            owner_handle TEXT NOT NULL,
            kind TEXT NOT NULL,
            url TEXT NOT NULL,
            title TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(owner_handle, kind, url)
        )
    """)

    # Eski varsayılan odalar varsa temizle (kullanıcılar kendi sunucularını kurar)
    cursor.execute("DELETE FROM rooms WHERE id IN ('genel', 'teknoloji', 'oyun', 'muzik')")

    cursor.execute("CREATE INDEX IF NOT EXISTS idx_messages_room_ts ON messages(room_id, timestamp)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_room_members_room ON room_members(room_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_room_subchannels_parent ON room_subchannels(parent_room_id)")

    conn.commit()
    conn.close()

init_db()

# ----------------- Profile DB Helpers -----------------
def parse_spotify_track(raw) -> dict:
    data = {}
    if isinstance(raw, dict):
        data = raw
    elif isinstance(raw, str) and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, dict):
                data = parsed
        except Exception:
            data = {}
    title = str(data.get("title", "") or "").strip()[:120]
    artist = str(data.get("artist", "") or "").strip()[:100]
    url = str(data.get("url", "") or "").strip()[:300]
    thumbnail = str(data.get("thumbnail", "") or "").strip()[:300]
    if not title:
        return {}
    return {
        "title": title,
        "artist": artist,
        "url": url,
        "thumbnail": thumbnail,
    }

def parse_youtube_track(raw) -> dict:
    data = {}
    if isinstance(raw, dict):
        data = raw
    elif isinstance(raw, str) and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, dict):
                data = parsed
        except Exception:
            data = {}
    title = str(data.get("title", "") or "").strip()[:120]
    channel = str(data.get("channel", "") or "").strip()[:100]
    url = str(data.get("url", "") or "").strip()[:300]
    thumbnail = str(data.get("thumbnail", "") or "").strip()[:300]
    if not title:
        return {}
    return {
        "title": title,
        "channel": channel,
        "url": url,
        "thumbnail": thumbnail,
    }

def parse_twitch_track(raw) -> dict:
    data = {}
    if isinstance(raw, dict):
        data = raw
    elif isinstance(raw, str) and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, dict):
                data = parsed
        except Exception:
            data = {}
    channel = str(data.get("channel", "") or "").strip()[:80]
    title = str(data.get("title", "") or "").strip()[:120]
    url = str(data.get("url", "") or "").strip()[:300]
    if not channel and not title:
        return {}
    return {
        "channel": channel,
        "title": title or channel,
        "url": url,
    }

def get_profile_db(handle: str) -> dict:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT handle, avatar_url, status_text, color, spotify_track, youtube_track, twitch_track FROM user_profiles WHERE LOWER(handle) = LOWER(?)", (handle,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return {
            "avatar_url": row["avatar_url"] or "",
            "status_text": row["status_text"] or "Müsait",
            "color": row["color"] or "#10b981",
            "spotify_track": parse_spotify_track(row["spotify_track"]),
            "youtube_track": parse_youtube_track(row["youtube_track"]),
            "twitch_track": parse_twitch_track(row["twitch_track"]),
        }
    return {"avatar_url": "", "status_text": "Müsait", "color": "#10b981", "spotify_track": {}, "youtube_track": {}, "twitch_track": {}}

def upsert_profile_db(handle: str, username: str = "", tag: str = "", avatar_url: Optional[str] = None, status_text: Optional[str] = None, color: Optional[str] = None, spotify_track: Optional[dict] = None, youtube_track: Optional[dict] = None, twitch_track: Optional[dict] = None) -> dict:
    current = get_profile_db(handle)
    new_avatar = current["avatar_url"] if avatar_url is None else avatar_url
    new_status = current["status_text"] if status_text is None else (status_text.strip() or "Müsait")
    new_color = current["color"] if color is None else (color or "#10b981")
    new_spotify = current["spotify_track"] if spotify_track is None else parse_spotify_track(spotify_track)
    new_youtube = current["youtube_track"] if youtube_track is None else parse_youtube_track(youtube_track)
    new_twitch = current["twitch_track"] if twitch_track is None else parse_twitch_track(twitch_track)

    if not username and "#" in handle:
        username, tag = handle.split("#", 1)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO user_profiles (handle, username, tag, avatar_url, status_text, color, spotify_track, youtube_track, twitch_track, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(handle) DO UPDATE SET
            username = COALESCE(NULLIF(excluded.username, ''), user_profiles.username),
            tag = COALESCE(NULLIF(excluded.tag, ''), user_profiles.tag),
            avatar_url = excluded.avatar_url,
            status_text = excluded.status_text,
            color = excluded.color,
            spotify_track = excluded.spotify_track,
            youtube_track = excluded.youtube_track,
            twitch_track = excluded.twitch_track,
            updated_at = CURRENT_TIMESTAMP
    """, (handle, username, tag, new_avatar, new_status, new_color, json.dumps(new_spotify), json.dumps(new_youtube), json.dumps(new_twitch)))
    conn.commit()
    conn.close()
    return {
        "avatar_url": new_avatar,
        "status_text": new_status,
        "color": new_color,
        "spotify_track": new_spotify,
        "youtube_track": new_youtube,
        "twitch_track": new_twitch,
    }

def get_all_profiles_map() -> dict:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT handle, avatar_url, status_text, color, spotify_track, youtube_track, twitch_track FROM user_profiles")
    res = {}
    for row in cursor.fetchall():
        res[row["handle"]] = {
            "avatar_url": row["avatar_url"] or "",
            "status_text": row["status_text"] or "Müsait",
            "color": row["color"] or "#10b981",
            "spotify_track": parse_spotify_track(row["spotify_track"]),
            "youtube_track": parse_youtube_track(row["youtube_track"]),
            "twitch_track": parse_twitch_track(row["twitch_track"]),
        }
    conn.close()
    return res

# ----------------- Friends DB Helpers & API -----------------
def canonical_friend_pair(h1: str, h2: str) -> tuple:
    a, b = h1.strip(), h2.strip()
    return (a, b) if a.lower() <= b.lower() else (b, a)

def get_friends_state_db(handle: str) -> dict:
    clean_h = (handle or "").strip()
    if not clean_h:
        return {"friends": [], "incoming": [], "outgoing": []}
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT user_a, user_b FROM friendships
        WHERE LOWER(user_a) = LOWER(?) OR LOWER(user_b) = LOWER(?)
        ORDER BY created_at DESC
    """, (clean_h, clean_h))
    friends = []
    for row in cursor.fetchall():
        other = row["user_b"] if row["user_a"].lower() == clean_h.lower() else row["user_a"]
        prof = get_profile_db(other)
        friends.append({"handle": other, **prof})

    cursor.execute("""
        SELECT id, from_handle, to_handle, status, created_at FROM friend_requests
        WHERE LOWER(to_handle) = LOWER(?) AND status = 'pending'
        ORDER BY created_at DESC
    """, (clean_h,))
    incoming = []
    for row in cursor.fetchall():
        prof = get_profile_db(row["from_handle"])
        incoming.append({
            "id": row["id"],
            "from_handle": row["from_handle"],
            "to_handle": row["to_handle"],
            "status": row["status"],
            "profile": prof,
        })

    cursor.execute("""
        SELECT id, from_handle, to_handle, status, created_at FROM friend_requests
        WHERE LOWER(from_handle) = LOWER(?) AND status = 'pending'
        ORDER BY created_at DESC
    """, (clean_h,))
    outgoing = []
    for row in cursor.fetchall():
        prof = get_profile_db(row["to_handle"])
        outgoing.append({
            "id": row["id"],
            "from_handle": row["from_handle"],
            "to_handle": row["to_handle"],
            "status": row["status"],
            "profile": prof,
        })

    conn.close()
    return {"friends": friends, "incoming": incoming, "outgoing": outgoing}

def send_friend_request_db(from_handle: str, to_handle: str) -> dict:
    f_h = (from_handle or "").strip()
    t_h = (to_handle or "").strip()
    if not f_h or not t_h or "#" not in t_h:
        return {"ok": False, "error": "Geçerli bir kullanıcı ID girin (ör: Ahmet#1234)."}
    if f_h.lower() == t_h.lower():
        return {"ok": False, "error": "Kendinize arkadaşlık isteği gönderemezsiniz."}

    a, b = canonical_friend_pair(f_h, t_h)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT 1 FROM friendships WHERE LOWER(user_a) = LOWER(?) AND LOWER(user_b) = LOWER(?)", (a, b))
    if cursor.fetchone():
        conn.close()
        return {"ok": False, "error": "Bu kişiyle zaten arkadaşsınız."}

    # Karşı tarafın bekleyen isteği varsa direkt kabul et
    cursor.execute("""
        SELECT id FROM friend_requests
        WHERE LOWER(from_handle) = LOWER(?) AND LOWER(to_handle) = LOWER(?) AND status = 'pending'
    """, (t_h, f_h))
    rev = cursor.fetchone()
    if rev:
        cursor.execute("UPDATE friend_requests SET status = 'accepted' WHERE id = ?", (rev["id"],))
        cursor.execute("INSERT OR IGNORE INTO friendships (user_a, user_b) VALUES (?, ?)", (a, b))
        conn.commit()
        conn.close()
        return {"ok": True, "auto_accepted": True, "to_handle": t_h}

    cursor.execute("""
        SELECT id FROM friend_requests
        WHERE LOWER(from_handle) = LOWER(?) AND LOWER(to_handle) = LOWER(?) AND status = 'pending'
    """, (f_h, t_h))
    if cursor.fetchone():
        conn.close()
        return {"ok": False, "error": "Bu kişiye zaten bekleyen bir istek gönderdiniz."}

    req_id = f"fr_{uuid.uuid4().hex[:10]}"
    cursor.execute("""
        INSERT INTO friend_requests (id, from_handle, to_handle, status)
        VALUES (?, ?, ?, 'pending')
    """, (req_id, f_h, t_h))
    conn.commit()
    conn.close()
    return {"ok": True, "request_id": req_id, "to_handle": t_h}

def respond_friend_request_db(request_id: str, actor_handle: str, accept: bool) -> dict:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM friend_requests WHERE id = ?", (request_id,))
    row = cursor.fetchone()
    if not row or row["status"] != "pending":
        conn.close()
        return {"ok": False, "error": "Arkadaşlık isteği bulunamadı."}
    if row["to_handle"].lower() != (actor_handle or "").strip().lower():
        conn.close()
        return {"ok": False, "error": "Bu isteği yanıtlama yetkiniz yok."}

    new_status = "accepted" if accept else "declined"
    cursor.execute("UPDATE friend_requests SET status = ? WHERE id = ?", (new_status, request_id))
    if accept:
        a, b = canonical_friend_pair(row["from_handle"], row["to_handle"])
        cursor.execute("INSERT OR IGNORE INTO friendships (user_a, user_b) VALUES (?, ?)", (a, b))
    conn.commit()
    conn.close()
    return {"ok": True, "accepted": accept, "from_handle": row["from_handle"], "to_handle": row["to_handle"]}

def remove_friend_db(user_handle: str, other_handle: str) -> dict:
    a, b = canonical_friend_pair(user_handle, other_handle)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM friendships WHERE LOWER(user_a) = LOWER(?) AND LOWER(user_b) = LOWER(?)", (a, b))
    conn.commit()
    conn.close()
    return {"ok": True}

def format_watch_stream_row(row) -> dict:
    playing = bool(row["playing"])
    elapsed = float(row["playback_time"] or 0.0)
    if playing and row["updated_at"]:
        elapsed += max(0.0, time.time() - float(row["updated_at"]))
    host_handle = row["host_handle"] or ""
    host_name = host_handle.split("#")[0] if host_handle else "Kullanıcı"
    return {
        "stream_id": row["stream_id"],
        "room_id": row["room_id"],
        "host_handle": host_handle,
        "host_name": host_name,
        "active": True,
        "video_id": row["video_id"] or "",
        "url": row["url"] or "",
        "title": row["title"] or f"{host_name} Yayını",
        "playing": playing,
        "current_time": round(elapsed, 2),
        "controller": host_handle,
    }

def get_room_watches_db(room_id: str) -> list:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM watch_streams WHERE room_id = ? ORDER BY updated_at DESC", (room_id,))
    rows = cursor.fetchall()
    conn.close()
    return [format_watch_stream_row(r) for r in rows]

def get_room_name_db(room_id: str) -> str:
    if not room_id:
        return "Sohbet"
    if room_id.startswith("dm_"):
        return "Özel Sohbet"
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM rooms WHERE id = ?", (room_id,))
    row = cursor.fetchone()
    if row and row[0]:
        conn.close()
        return row[0]
    cursor.execute("""
        SELECT s.name, r.name
        FROM room_subchannels s
        LEFT JOIN rooms r ON r.id = s.parent_room_id
        WHERE s.id = ?
    """, (room_id,))
    sub_row = cursor.fetchone()
    conn.close()
    if sub_row:
        sub_name = sub_row[0] or room_id
        parent_name = sub_row[1] or ""
        return f"{parent_name} • {sub_name}" if parent_name else sub_name
    return room_id

def get_room_state_db(room_id: str) -> dict:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT room_id, msg_id, sender, preview_text, pinned_by FROM pinned_messages WHERE room_id = ?", (room_id,))
    pin_row = cursor.fetchone()
    pinned = dict(pin_row) if pin_row else None
    conn.close()

    watches = get_room_watches_db(room_id)
    return {
        "pinned": pinned,
        "watches": watches,
        "watch": watches[0] if watches else None,
    }

# ----------------- Connection Manager -----------------
DEFAULT_ROOM_IDS = {"genel", "teknoloji", "oyun", "muzik"}

CURATED_GIFS = [
    {"id": "g1", "title": "Kahkaha Kriz", "category": "kahkaha", "tags": "kahkaha gulmek lol haha komik populer", "url": "https://media.giphy.com/media/10JhviFuU2gWD6/giphy.gif"},
    {"id": "g2", "title": "Çok Komik", "category": "kahkaha", "tags": "lol komik gulme haha rofl", "url": "https://media.giphy.com/media/ZqlvCTNHpqrio/giphy.gif"},
    {"id": "g3", "title": "Kedi Kahkaha", "category": "kahkaha", "tags": "kedi lol haha gulmek", "url": "https://media.giphy.com/media/CoDp6NnPlI4aQ/giphy.gif"},
    {"id": "g4", "title": "Alaycı Gülüş", "category": "kahkaha", "tags": "siritma kahkaha meme komik", "url": "https://media.giphy.com/media/11mwI67GLeMvgA/giphy.gif"},
    {"id": "g5", "title": "Efsane Alkış", "category": "alkis", "tags": "alkis bravo tebrik harika populer", "url": "https://media.giphy.com/media/l3q2XhfQ8oCkm1Ts4/giphy.gif"},
    {"id": "g6", "title": "Ayakta Alkış", "category": "alkis", "tags": "alkis bravo respect clap", "url": "https://media.giphy.com/media/nbvFVPiEiJH6JOGIok/giphy.gif"},
    {"id": "g7", "title": "Başparmak Onay", "category": "alkis", "tags": "onay tamam ok super bravo populer", "url": "https://media.giphy.com/media/111ebonMs90YLu/giphy.gif"},
    {"id": "g8", "title": "Süper İş", "category": "alkis", "tags": "super harika mukemmel thumbs up", "url": "https://media.giphy.com/media/XreQmk7ETCak0/giphy.gif"},
    {"id": "g9", "title": "Parti Dansı", "category": "dans", "tags": "dans parti eglence kutlama populer", "url": "https://media.giphy.com/media/blSTtZehjAZ8I/giphy.gif"},
    {"id": "g10", "title": "Mutlu Dans", "category": "dans", "tags": "dans mutlu sevinç vibe", "url": "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif"},
    {"id": "g11", "title": "Kedi Vibe", "category": "dans", "tags": "kedi dans muzik ritim populer", "url": "https://media.giphy.com/media/jpbnoe3UIa8TU8LM13/giphy.gif"},
    {"id": "g12", "title": "Kutlama Konfeti", "category": "dans", "tags": "kutlama parti konfeti dans", "url": "https://media.giphy.com/media/26tOZ42Mg6pbTUPHW/giphy.gif"},
    {"id": "g13", "title": "Sevimli Kedi", "category": "kedi", "tags": "kedi tatli sevimli cat populer", "url": "https://media.giphy.com/media/mlvseq9yvZhba/giphy.gif"},
    {"id": "g14", "title": "Hızlı Yazıyor", "category": "kedi", "tags": "kedi klavye yaziyor kod", "url": "https://media.giphy.com/media/o0vwzuFwCGAFO/giphy.gif"},
    {"id": "g15", "title": "Kedi Şaşkın", "category": "kedi", "tags": "kedi saskin sok bakis", "url": "https://media.giphy.com/media/BzyTuYCmvSORqs1ABM/giphy.gif"},
    {"id": "g16", "title": "Tatlı Kedi Bakışı", "category": "kedi", "tags": "kedi yavru gozler tatli", "url": "https://media.giphy.com/media/MDJ9IbxxvDUQM/giphy.gif"},
    {"id": "g17", "title": "Mind Blown", "category": "saskin", "tags": "saskin sok beyin patlamasi wow populer", "url": "https://media.giphy.com/media/xT0xeJpnrWC4XWblEk/giphy.gif"},
    {"id": "g18", "title": "Pikachu Şok", "category": "saskin", "tags": "pikachu sok saskin meme", "url": "https://media.giphy.com/media/6nWhy3ulBL7GSCvKw6/giphy.gif"},
    {"id": "g19", "title": "Neler Oluyor", "category": "saskin", "tags": "ne saskin kafa karisik", "url": "https://media.giphy.com/media/3o7btPCcdNniyf0ArS/giphy.gif"},
    {"id": "g20", "title": "Popcorn İzliyor", "category": "saskin", "tags": "popcorn izle drama film", "url": "https://media.giphy.com/media/tyqcJoNjNv0Fq/giphy.gif"},
    {"id": "g21", "title": "Kalp Yağmuru", "category": "ask", "tags": "kalp ask sevgi opucuk populer", "url": "https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif"},
    {"id": "g22", "title": "Sarılma", "category": "ask", "tags": "sarilma hug ask sevgi dost", "url": "https://media.giphy.com/media/3M4NpbLCTxBqU/giphy.gif"},
    {"id": "g23", "title": "Kalpli Gözler", "category": "ask", "tags": "ask kalp begeni tatli", "url": "https://media.giphy.com/media/c76IJLufpNwSULPk77/giphy.gif"},
    {"id": "g24", "title": "Öpücük", "category": "ask", "tags": "opucuk ask kalp gonder", "url": "https://media.giphy.com/media/Vi0Ws3t4JSLOgdkaBq/giphy.gif"},
    {"id": "g25", "title": "GG Kazandık", "category": "oyun", "tags": "gg win oyun zafer valorant pubg populer", "url": "https://media.giphy.com/media/3o6fJ1BM7R2EBRDnxK/giphy.gif"},
    {"id": "g26", "title": "Oyun Modu", "category": "oyun", "tags": "oyun gamer klavye kontrol", "url": "https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif"},
    {"id": "g27", "title": "Çay / Kahve Keyfi", "category": "oyun", "tags": "kahve cay mola rahat", "url": "https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif"},
    {"id": "g28", "title": "Selam Millet", "category": "populer", "tags": "selam merhaba hey populer el salla", "url": "https://media.giphy.com/media/ASd0Ukj0y3qMM/giphy.gif"},
]

BOT_CATALOG = [
    {
        "id": "welcome",
        "name": "Karşılama Botu",
        "icon": "fa-door-open",
        "color": "#10b981",
        "description": "Sunucuya katılan yeni üyeleri özelleştirilebilir hoş geldin mesajıyla karşılar.",
        "commands": []
    },
    {
        "id": "automod",
        "name": "Moderasyon Botu",
        "icon": "fa-shield-halved",
        "color": "#f43f5e",
        "description": "Yavaş mod (slowmode), yasaklı kelime filtresi ve sohbet temizleme sağlar.",
        "commands": ["/temizle 10"]
    },
    {
        "id": "fun",
        "name": "Eğlence Botu",
        "icon": "fa-dice",
        "color": "#8b5cf6",
        "description": "Sunucu içinde zar atma, yazı-tura, karar çarkı ve rastgele seçim komutları.",
        "commands": ["/zar", "/yazitura", "/karar", "/sec", "/yardim"]
    },
    {
        "id": "utility",
        "name": "Duyuru & Anket Botu",
        "icon": "fa-bullhorn",
        "color": "#0ea5e9",
        "description": "Resmi duyuru kartı yayınlar, hızlı anket açar ve sunucu kurallarını gösterir.",
        "commands": ["/duyuru", "/anket", "/kurallar", "/bilgi"]
    },
    {
        "id": "leveling",
        "name": "Seviye Botu",
        "icon": "fa-trophy",
        "color": "#f59e0b",
        "description": "Sohbette aktif üyelere XP kazandırır, seviye atlatır ve liderlik tablosu tutar.",
        "commands": ["/seviye", "/liderlik"]
    },
    {
        "id": "music",
        "name": "Müzik & Söz Botu",
        "icon": "fa-music",
        "color": "#ec4899",
        "description": "Moduna göre şarkı önerisi yapar ve günün anlamlı sözünü paylaşır.",
        "commands": ["/sarki", "/soz"]
    },
    {
        "id": "trivia",
        "name": "Bilgi & Quiz Botu",
        "icon": "fa-brain",
        "color": "#06b6d4",
        "description": "Genel kültür soruları, bilmeceler ve ilginç gerçekler sorar.",
        "commands": ["/quiz", "/bilmece", "/gercek"]
    },
    {
        "id": "team",
        "name": "Takım & Çekiliş Botu",
        "icon": "fa-users-between-lines",
        "color": "#14b8a6",
        "description": "Oyuncuları rastgele takımlara böler, çekiliş yapar ve sıra belirler.",
        "commands": ["/takim", "/cekilis", "/sira"]
    },
    {
        "id": "tools",
        "name": "Hesap & Sayaç Botu",
        "icon": "fa-calculator",
        "color": "#a855f7",
        "description": "Hızlı matematik hesaplama, güncel saat ve sohbet içi geri sayım sayacı.",
        "commands": ["/hesap", "/saat", "/gerisayim"]
    }
]
BOT_MAP = {b["id"]: b for b in BOT_CATALOG}
DEFAULT_BOTS_CONFIG = {b["id"]: False for b in BOT_CATALOG}

SUBCHANNEL_TYPES = {"text", "quiet", "fun", "announcement", "voice", "poll", "netflix", "facebook"}
SUBCHANNEL_DEFAULT_ICONS = {
    "text": "fa-hashtag",
    "quiet": "fa-volume-xmark",
    "fun": "fa-face-laugh",
    "announcement": "fa-bullhorn",
    "voice": "fa-volume-high",
    "poll": "fa-square-poll-vertical",
    "netflix": "brand-netflix",
    "facebook": "fa-brands fa-facebook",
}

def sanitize_http_url(raw_url: str, max_len: int = 400) -> str:
    val = str(raw_url or "").strip()[:max_len]
    if not val:
        return ""
    if not re.match(r"^https?://", val, re.IGNORECASE):
        if "." in val and " " not in val:
            val = "https://" + val
        else:
            return ""
    return val

def parse_subchannel_config(raw) -> dict:
    data = {}
    if isinstance(raw, dict):
        data = raw
    elif isinstance(raw, str) and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, dict):
                data = parsed
        except Exception:
            data = {}
    clean_links = []
    raw_links = data.get("links")
    if isinstance(raw_links, list):
        for item in raw_links[:40]:
            if not isinstance(item, dict):
                continue
            l_url = sanitize_http_url(item.get("url", ""), 400)
            if not l_url:
                continue
            l_id = str(item.get("id") or uuid.uuid4().hex[:8]).strip()[:24]
            l_title = str(item.get("title") or l_url).strip()[:80]
            l_note = str(item.get("note") or "").strip()[:160]
            l_by = str(item.get("added_by") or "").strip()[:60]
            clean_links.append({
                "id": l_id,
                "title": l_title,
                "url": l_url,
                "note": l_note,
                "added_by": l_by,
            })
    platform = str(data.get("platform") or "").strip().lower()[:32]
    if platform not in ("", "facebook", "instagram", "twitter", "discord", "netflix", "youtube", "twitch", "web"):
        platform = "web"
    return {
        "url": sanitize_http_url(data.get("url", ""), 400),
        "platform": platform,
        "note": str(data.get("note") or "").strip()[:300],
        "allow_member_links": bool(data.get("allow_member_links", True)),
        "links": clean_links,
    }

def validate_public_webhook_url(raw_url: str) -> str:
    """Accept only HTTPS webhooks on public hosts, never local-network targets."""
    from urllib.parse import urlparse
    value = str(raw_url or "").strip()[:400]
    parsed = urlparse(value)
    if parsed.scheme.lower() != "https" or not parsed.hostname or parsed.username or parsed.password:
        return ""
    host = parsed.hostname.rstrip(".").lower()
    if host in {"localhost", "localhost.localdomain"} or "." not in host:
        return ""
    try:
        try:
            addresses = {ipaddress.ip_address(host)}
        except ValueError:
            addresses = {ipaddress.ip_address(item[4][0]) for item in socket.getaddrinfo(host, parsed.port or 443, type=socket.SOCK_STREAM)}
    except Exception:
        return ""
    if not addresses or any(not addr.is_global for addr in addresses):
        return ""
    return value

def format_subchannel_row(row) -> dict:
    ctype = str(row["channel_type"] or "text").strip().lower()
    if ctype not in SUBCHANNEL_TYPES:
        ctype = "text"
    icon = str(row["icon"] or "").strip()[:48] or SUBCHANNEL_DEFAULT_ICONS.get(ctype, "fa-hashtag")
    return {
        "id": row["id"],
        "parent_room_id": row["parent_room_id"],
        "name": row["name"],
        "channel_type": ctype,
        "icon": icon,
        "description": row["description"] or "",
        "config": parse_subchannel_config(row["config"]),
        "sort_order": int(row["sort_order"] or 0),
        "created_by": (row["created_by"] or "").strip(),
    }

def get_room_subchannels_db(parent_room_id: str) -> list:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, parent_room_id, name, channel_type, icon, description, config, sort_order, created_by
        FROM room_subchannels
        WHERE parent_room_id = ?
        ORDER BY sort_order ASC, created_at ASC
    """, (parent_room_id,))
    rows = cursor.fetchall()
    conn.close()
    return [format_subchannel_row(r) for r in rows]

def get_subchannel_db(channel_id: str) -> Optional[dict]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, parent_room_id, name, channel_type, icon, description, config, sort_order, created_by
        FROM room_subchannels
        WHERE id = ?
    """, (channel_id,))
    row = cursor.fetchone()
    conn.close()
    return format_subchannel_row(row) if row else None

def parse_bots_config(raw) -> dict:
    res = dict(DEFAULT_BOTS_CONFIG)
    data = {}
    if isinstance(raw, dict):
        data = raw
    elif isinstance(raw, str) and raw.strip():
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, dict):
                data = parsed
        except Exception:
            pass
    for bid in DEFAULT_BOTS_CONFIG:
        if bid in data:
            res[bid] = bool(data[bid])
    return res

def get_room_custom_bots_db(room_id: str) -> list:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, room_id, name, trigger_cmd, description, reply_text, webhook_url, icon, color, created_by
        FROM room_custom_bots
        WHERE room_id = ?
        ORDER BY created_at ASC
    """, (room_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def format_custom_bot_public(bot: dict) -> dict:
    return {
        "id": bot.get("id", ""),
        "name": bot.get("name", ""),
        "trigger_cmd": bot.get("trigger_cmd", ""),
        "description": bot.get("description", ""),
        "icon": bot.get("icon", "fa-robot"),
        "color": bot.get("color", "#6366f1"),
        "has_webhook": bool(bot.get("webhook_url")),
    }

def get_room_invites_for_user_db(handle: str) -> list:
    clean_h = (handle or "").strip()
    if not clean_h:
        return []
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT ri.id, ri.room_id, ri.from_handle, ri.to_handle, ri.status, ri.created_at,
               r.name AS room_name, r.icon AS room_icon, r.room_kind AS room_kind,
               r.description AS room_description, r.avatar_url AS room_avatar_url
        FROM room_invites ri
        JOIN rooms r ON r.id = ri.room_id
        WHERE LOWER(ri.to_handle) = LOWER(?) AND ri.status = 'pending' AND r.is_direct = 0
        ORDER BY ri.created_at DESC
    """, (clean_h,))
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "id": r["id"],
            "room_id": r["room_id"],
            "from_handle": r["from_handle"],
            "to_handle": r["to_handle"],
            "status": r["status"],
            "room_name": r["room_name"],
            "room_icon": r["room_icon"] or "fa-hashtag",
            "room_avatar_url": (r["room_avatar_url"] or "").strip(),
            "room_kind": r["room_kind"] or "server",
            "room_description": r["room_description"] or "",
        }
        for r in rows
    ]

def parse_room_admins(raw_val) -> list:
    arr = []
    if isinstance(raw_val, list):
        arr = raw_val
    elif isinstance(raw_val, str) and raw_val.strip():
        try:
            parsed = json.loads(raw_val)
            if isinstance(parsed, list):
                arr = parsed
        except Exception:
            arr = []
    out = []
    seen = set()
    for item in arr:
        h = str(item or "").strip()
        if not h or h.lower() in seen:
            continue
        seen.add(h.lower())
        out.append(h)
    return out

def is_room_admin(room: Optional[dict], handle: str) -> bool:
    clean_h = (handle or "").strip().lower()
    if not room or not clean_h:
        return False
    owner = (room.get("created_by") or "").strip().lower()
    if owner and clean_h == owner:
        return True
    admins = [str(a).strip().lower() for a in (room.get("admins") or [])]
    return clean_h in admins

def get_room_full_db(room_id: str) -> Optional[dict]:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, name, description, icon, is_direct, password, created_by, invite_code,
               bots_config, rules, welcome_message, slowmode_seconds, banned_words, room_kind, avatar_url, admins_json
        FROM rooms WHERE id = ?
    """, (room_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    bots = parse_bots_config(row["bots_config"])
    custom_bots = get_room_custom_bots_db(row["id"])
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"] or "",
        "icon": row["icon"] or "fa-hashtag",
        "avatar_url": (row["avatar_url"] or "").strip(),
        "room_kind": (row["room_kind"] or "server") if (row["room_kind"] or "server") in ("server", "group") else "server",
        "is_direct": row["is_direct"],
        "has_password": bool((row["password"] or "").strip()),
        "invite_only": bool((row["invite_code"] or "").strip()),
        "invite_code": (row["invite_code"] or "").strip(),
        "created_by": (row["created_by"] or "").strip(),
        "admins": parse_room_admins(row["admins_json"]),
        "bots": bots,
        "custom_bots": custom_bots,
        "active_bots_count": sum(1 for v in bots.values() if v) + len(custom_bots),
        "rules": row["rules"] or "",
        "welcome_message": row["welcome_message"] or "",
        "slowmode_seconds": int(row["slowmode_seconds"] or 0),
        "banned_words": row["banned_words"] or "",
        "subchannels": get_room_subchannels_db(row["id"]),
    }

def get_rooms_list_db(handle: str = "") -> list:
    clean_h = (handle or "").strip().lower()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    member_room_ids = set()
    if clean_h:
        cursor.execute("SELECT room_id FROM room_members WHERE LOWER(handle) = ?", (clean_h,))
        member_room_ids = {r["room_id"] for r in cursor.fetchall()}

    cursor.execute("SELECT room_id, COUNT(*) AS cnt FROM room_members GROUP BY room_id")
    member_counts = {r["room_id"]: int(r["cnt"]) for r in cursor.fetchall()}

    cursor.execute("""
        SELECT id, parent_room_id, name, channel_type, icon, description, config, sort_order, created_by
        FROM room_subchannels
        ORDER BY sort_order ASC, created_at ASC
    """)
    subchannels_map: Dict[str, list] = {}
    for srow in cursor.fetchall():
        subchannels_map.setdefault(srow["parent_room_id"], []).append(format_subchannel_row(srow))

    cursor.execute("""
        SELECT id, room_id, name, trigger_cmd, description, reply_text, webhook_url, icon, color, created_by
        FROM room_custom_bots
        ORDER BY created_at ASC
    """)
    custom_bots_map: Dict[str, list] = {}
    for cbrow in cursor.fetchall():
        custom_bots_map.setdefault(cbrow["room_id"], []).append(dict(cbrow))

    cursor.execute("""
        SELECT id, name, description, icon, is_direct, password, created_by, invite_code,
               bots_config, rules, welcome_message, slowmode_seconds, banned_words, room_kind, avatar_url, admins_json
        FROM rooms WHERE is_direct = 0 ORDER BY created_at ASC
    """)
    res = []
    for row in cursor.fetchall():
        rid = row["id"]
        if rid in DEFAULT_ROOM_IDS:
            continue
        inv = (row["invite_code"] or "").strip()
        owner = (row["created_by"] or "").strip()
        is_member = bool(clean_h and (owner.lower() == clean_h or rid in member_room_ids))
        if inv and not is_member:
            continue
        bots = parse_bots_config(row["bots_config"])
        cbots = custom_bots_map.get(rid, [])
        rkind = (row["room_kind"] or "server").strip().lower()
        if rkind not in ("server", "group"):
            rkind = "server"
        res.append({
            "id": rid,
            "name": row["name"],
            "description": row["description"] or "",
            "icon": row["icon"] or "fa-hashtag",
            "avatar_url": (row["avatar_url"] or "").strip(),
            "room_kind": rkind,
            "is_direct": row["is_direct"],
            "has_password": bool((row["password"] or "").strip()),
            "invite_only": bool(inv),
            "invite_code": inv if (is_member or not inv) else "",
            "created_by": owner,
            "admins": parse_room_admins(row["admins_json"]),
            "bots": bots,
            "custom_bots": [format_custom_bot_public(bot) for bot in cbots],
            "active_bots_count": sum(1 for v in bots.values() if v) + len(cbots),
            "rules": row["rules"] or "",
            "welcome_message": row["welcome_message"] or "",
            "slowmode_seconds": int(row["slowmode_seconds"] or 0),
            "banned_words": row["banned_words"] or "",
            "member_count": max(member_counts.get(rid, 0), 1 if owner else 0),
            "subchannels": subchannels_map.get(rid, []),
        })
    conn.close()
    return res

class ConnectionManager:
    def __init__(self):
        # room_id -> set of WebSockets
        self.room_connections: Dict[str, Set[WebSocket]] = {}
        # websocket -> {"username": username, "tag": tag, "handle": handle, "avatar_url": ..., "status_text": ..., "color": ..., "spotify_track": ...}
        self.user_info: Dict[WebSocket, dict] = {}
        # handle -> set of active websockets
        self.online_users: Dict[str, Set[WebSocket]] = {}
        # websocket -> active room_id
        self.socket_rooms: Dict[WebSocket, str] = {}
        # room_id -> { handle_lower: member_dict }
        self.voice_rooms: Dict[str, Dict[str, dict]] = {}
        # room_id -> {"room_id", "host_handle", "host_name", "title", "started_at", "viewers": set()}
        self.screen_shares: Dict[str, dict] = {}
        # (room_id, handle_lower) -> last send timestamp for slowmode
        self.slowmode_last_sent: Dict[tuple, float] = {}

    def get_screen_share_public(self, rid: str) -> Optional[dict]:
        entry = self.screen_shares.get(rid)
        if not entry:
            return None
        viewers = sorted(entry.get("viewers") or set())
        return {
            "room_id": entry["room_id"],
            "host_handle": entry["host_handle"],
            "host_name": entry["host_name"],
            "title": entry.get("title") or "Ekran Paylaşımı",
            "started_at": entry.get("started_at", 0.0),
            "viewer_count": len(viewers),
            "viewers": viewers,
        }

    def get_screen_shares_snapshot(self) -> dict:
        out = {}
        for rid in list(self.screen_shares.keys()):
            pub = self.get_screen_share_public(rid)
            if pub:
                out[rid] = pub
        return out

    def stop_user_screen_shares(self, handle: str) -> list:
        key = (handle or "").lower()
        stopped = []
        for rid in list(self.screen_shares.keys()):
            if (self.screen_shares[rid].get("host_handle") or "").lower() == key:
                del self.screen_shares[rid]
                stopped.append(rid)
        return stopped

    def remove_viewer_from_screen_shares(self, handle: str) -> list:
        key = (handle or "").lower()
        removed = []
        for rid, entry in list(self.screen_shares.items()):
            viewers = entry.get("viewers")
            if isinstance(viewers, set):
                matched = [v for v in viewers if v.lower() == key]
                if matched:
                    for mv in matched:
                        viewers.discard(mv)
                    removed.append((rid, entry["host_handle"]))
        return removed

    def get_voice_rooms_snapshot(self) -> dict:
        return {
            rid: list(members.values())
            for rid, members in self.voice_rooms.items()
            if members
        }

    def leave_all_voice_rooms(self, handle: str) -> list:
        key = (handle or "").lower()
        left_rooms = []
        for rid in list(self.voice_rooms.keys()):
            if key in self.voice_rooms[rid]:
                del self.voice_rooms[rid][key]
                left_rooms.append(rid)
                if not self.voice_rooms[rid]:
                    del self.voice_rooms[rid]
        return left_rooms

    async def broadcast_voice_rooms(self):
        await self.broadcast_all({
            "type": "voice_rooms_update",
            "voice_rooms": self.get_voice_rooms_snapshot()
        })

    async def connect(self, websocket: WebSocket, username: str, tag: str, handle: str, status_text: str = "", color: str = ""):
        await websocket.accept()
        stored = get_profile_db(handle)
        final_status = status_text.strip() if status_text.strip() else stored["status_text"]
        final_color = color.strip() if color.strip() else stored["color"]
        final_avatar = stored["avatar_url"]
        final_spotify = stored["spotify_track"]
        final_youtube = stored["youtube_track"]
        final_twitch = stored["twitch_track"]
        upsert_profile_db(handle, username, tag, avatar_url=final_avatar, status_text=final_status, color=final_color, spotify_track=final_spotify, youtube_track=final_youtube, twitch_track=final_twitch)

        info = {
            "username": username,
            "tag": tag,
            "handle": handle,
            "avatar_url": final_avatar,
            "status_text": final_status,
            "color": final_color,
            "spotify_track": final_spotify,
            "youtube_track": final_youtube,
            "twitch_track": final_twitch,
        }
        self.user_info[websocket] = info

        if handle not in self.online_users:
            self.online_users[handle] = set()
        self.online_users[handle].add(websocket)

        await self.broadcast_user_list()
        try:
            await websocket.send_text(json.dumps({
                "type": "voice_rooms_update",
                "voice_rooms": self.get_voice_rooms_snapshot()
            }))
            await websocket.send_text(json.dumps({
                "type": "screen_shares_snapshot",
                "screen_shares": self.get_screen_shares_snapshot()
            }))
        except Exception:
            pass

        # Karşı taraf internete bağlandığı için gönderilen 'sent' mesajları 'delivered' (2 beyaz tik) yap
        try:
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE messages 
                SET status = 'delivered' 
                WHERE status = 'sent' AND sender != ? AND sender != ?
            """, (handle, username))
            if cursor.rowcount > 0:
                conn.commit()
                conn.close()
                deliv_msg = json.dumps({"type": "messages_delivered", "user": handle})
                for ws in list(self.user_info.keys()):
                    try:
                        await ws.send_text(deliv_msg)
                    except Exception:
                        pass
            else:
                conn.close()
        except Exception:
            pass

    def update_user_profile_in_memory(self, handle: str, profile: dict):
        for ws, info in self.user_info.items():
            if info["handle"].lower() == handle.lower():
                info["avatar_url"] = profile.get("avatar_url", "")
                info["status_text"] = profile.get("status_text", "Müsait")
                info["color"] = profile.get("color", "#10b981")
                info["spotify_track"] = parse_spotify_track(profile.get("spotify_track"))
                info["youtube_track"] = parse_youtube_track(profile.get("youtube_track"))
                info["twitch_track"] = parse_twitch_track(profile.get("twitch_track"))

    def disconnect(self, websocket: WebSocket) -> tuple:
        info = self.user_info.pop(websocket, None)
        left_voice = []
        stopped_screens = []
        left_screen_viewers = []
        if info:
            handle = info["handle"]
            if handle in self.online_users:
                self.online_users[handle].discard(websocket)
                if not self.online_users[handle]:
                    del self.online_users[handle]
                    left_voice = self.leave_all_voice_rooms(handle)
                    stopped_screens = self.stop_user_screen_shares(handle)
                    left_screen_viewers = self.remove_viewer_from_screen_shares(handle)

        old_room = self.socket_rooms.pop(websocket, None)
        if old_room and old_room in self.room_connections:
            self.room_connections[old_room].discard(websocket)
        return left_voice, stopped_screens, left_screen_viewers

    async def join_room(self, websocket: WebSocket, room_id: str):
        old_room = self.socket_rooms.get(websocket)
        if old_room and old_room in self.room_connections:
            self.room_connections[old_room].discard(websocket)
            
        self.socket_rooms[websocket] = room_id
        if room_id not in self.room_connections:
            self.room_connections[room_id] = set()
        self.room_connections[room_id].add(websocket)

    async def send_to_user(self, target: str, message: dict, exclude_ws: WebSocket = None) -> bool:
        text = json.dumps(message)
        matched_sockets = set()
        target_clean = str(target).lower().strip()
        target_name = target_clean.split("#")[0].strip()

        for ws, info in self.user_info.items():
            h = info["handle"].lower()
            u = info["username"].lower()
            t = info["tag"].lower()
            if (target_clean in (h, u, f"#{t}", t)) or (target_name == u) or h.startswith(target_clean):
                matched_sockets.add(ws)

        sent_any = False
        for s in list(matched_sockets):
            if exclude_ws and s == exclude_ws:
                continue
            try:
                await s.send_text(text)
                sent_any = True
            except Exception:
                pass
        return sent_any

    async def broadcast_all(self, message: dict):
        text = json.dumps(message)
        for ws in list(self.user_info.keys()):
            try:
                await ws.send_text(text)
            except Exception:
                pass

    async def broadcast_user_list(self):
        seen = set()
        user_list = []
        for info in self.user_info.values():
            h = info["handle"]
            if h not in seen:
                seen.add(h)
                user_list.append(info)

        msg = {
            "type": "online_users",
            "users": user_list
        }
        text = json.dumps(msg)
        for ws in list(self.user_info.keys()):
            try:
                await ws.send_text(text)
            except Exception:
                pass

    async def broadcast_to_room(self, room_id: str, message: dict):
        text = json.dumps(message)
        # If it's a DM, also deliver to the other party's sockets even if they aren't looking at this exact room
        if room_id.startswith("dm_"):
            parts = room_id.split("__")
            if len(parts) == 2:
                target_users = [parts[0].replace("dm_", ""), parts[1]]
                sent_sockets = set()
                for target in target_users:
                    target_clean = target.lower().strip()
                    for ws, info in self.user_info.items():
                        if target_clean in (info["handle"].lower(), info["username"].lower(), f"#{info['tag']}".lower()):
                            if ws not in sent_sockets:
                                sent_sockets.add(ws)
                                try:
                                    await ws.send_text(text)
                                except Exception:
                                    pass
                return

        # Regular group room broadcast
        if room_id in self.room_connections:
            for s in list(self.room_connections[room_id]):
                try:
                    await s.send_text(text)
                except Exception:
                    pass

manager = ConnectionManager()

# ----------------- FastAPI App -----------------
_fastapi_kwargs = (
    {"telemetry": {"tracing": False, "metrics": False, "logs": False}}
    if "telemetry" in inspect.signature(FastAPI.__init__).parameters
    else {}
)
app = FastAPI(title="Chat App", **_fastapi_kwargs)

# Static files & Routes
NO_CACHE_HEADERS = {
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
}

@app.get("/")
def get_index():
    return FileResponse(find_file("index.html"), headers=NO_CACHE_HEADERS)

@app.get("/static/style.css")
@app.get("/style.css")
def get_css():
    return FileResponse(find_file("style.css"), headers=NO_CACHE_HEADERS)

@app.get("/static/app.js")
@app.get("/app.js")
def get_js():
    return FileResponse(find_file("app.js"), headers=NO_CACHE_HEADERS)

@app.get("/manifest.webmanifest")
def get_pwa_manifest():
    manifest_path = find_file("manifest.webmanifest")
    if not os.path.exists(manifest_path):
        return JSONResponse({"error": "manifest not found"}, status_code=404)
    return FileResponse(manifest_path, media_type="application/manifest+json", headers=NO_CACHE_HEADERS)

@app.get("/sw.js")
def get_pwa_service_worker():
    sw_path = find_file("sw.js")
    if not os.path.exists(sw_path):
        return JSONResponse({"error": "sw not found"}, status_code=404)
    return FileResponse(sw_path, media_type="application/javascript", headers={**NO_CACHE_HEADERS, "Service-Worker-Allowed": "/"})

app.mount("/static", StaticFiles(directory=STATIC_DIR, check_dir=False), name="static")
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR, check_dir=False), name="uploads")

async def save_and_broadcast_bot_message(room_id: str, bot_id: str, content: str, extra: Optional[dict] = None, broadcast: bool = True) -> dict:
    bot = BOT_MAP.get(bot_id, {"id": bot_id, "name": "Sunucu Botu", "icon": "fa-robot", "color": "#6366f1"})
    msg_id = uuid.uuid4().hex[:10]
    now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    extra_data = {
        "bot_id": bot["id"],
        "bot_name": bot["name"],
        "bot_icon": bot["icon"],
        "bot_color": bot["color"],
    }
    if isinstance(extra, dict):
        extra_data.update(extra)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO messages
        (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
        VALUES (?, ?, ?, ?, 'bot', NULL, NULL, NULL, NULL, NULL, NULL, ?, '{}', 'delivered', 0, 0, ?)
    """, (msg_id, room_id, bot["name"], content, now_iso, json.dumps(extra_data)))
    conn.commit()
    conn.close()

    out_msg = {
        "type": "new_message",
        "id": msg_id,
        "room_id": room_id,
        "sender": bot["name"],
        "content": content,
        "msg_type": "bot",
        "file_url": None,
        "file_name": None,
        "file_size": None,
        "reply_to_id": None,
        "reply_to_text": None,
        "reply_to_sender": None,
        "timestamp": now_iso,
        "reactions": {},
        "status": "delivered",
        "edited": False,
        "deleted": False,
        "extra_data": extra_data
    }
    if broadcast:
        await manager.broadcast_to_room(room_id, out_msg)
    return out_msg

def add_room_xp_db(room_id: str, handle: str, gain: int = 15) -> dict:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT xp, level, messages_count FROM room_xp WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, handle))
    row = cursor.fetchone()
    if row:
        old_xp, old_lvl, cnt = int(row[0] or 0), int(row[1] or 1), int(row[2] or 0)
        new_xp = old_xp + gain
        new_lvl = 1 + (new_xp // 100)
        cursor.execute("""
            UPDATE room_xp SET xp = ?, level = ?, messages_count = ?, handle = ?
            WHERE room_id = ? AND LOWER(handle) = LOWER(?)
        """, (new_xp, new_lvl, cnt + 1, handle, room_id, handle))
    else:
        old_lvl = 1
        new_xp = gain
        new_lvl = 1 + (new_xp // 100)
        cursor.execute("""
            INSERT INTO room_xp (room_id, handle, xp, level, messages_count)
            VALUES (?, ?, ?, ?, 1)
        """, (room_id, handle, new_xp, new_lvl))
    conn.commit()
    conn.close()
    return {"xp": new_xp, "level": new_lvl, "leveled_up": new_lvl > old_lvl}

async def broadcast_rooms_refresh():
    for h in list(manager.online_users.keys()):
        await manager.send_to_user(h, {"type": "rooms_updated", "rooms": get_rooms_list_db(h)})

def get_room_settings_payload(room_id: str, handle: str = "") -> dict:
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    clean_h = (handle or "").strip().lower()
    owner = room["created_by"]
    is_owner = bool(clean_h and owner and clean_h == owner.lower())
    admins_list = room.get("admins") or []
    admins_low = {str(a).strip().lower() for a in admins_list if str(a).strip()}
    is_admin = bool(clean_h and (is_owner or clean_h in admins_low))
    room["custom_bots"] = [format_custom_bot_public(bot) for bot in room.get("custom_bots", [])]

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT handle, joined_at FROM room_members WHERE room_id = ? ORDER BY joined_at ASC", (room_id,))
    member_rows = cursor.fetchall()
    cursor.execute("SELECT handle, xp, level, messages_count FROM room_xp WHERE room_id = ?", (room_id,))
    xp_map = {r["handle"].lower(): {"xp": int(r["xp"] or 0), "level": int(r["level"] or 1), "messages_count": int(r["messages_count"] or 0)} for r in cursor.fetchall()}
    conn.close()

    online_handles = {k.lower() for k in manager.online_users.keys()}
    seen = set()
    members = []
    def add_member_item(mh, joined_at=""):
        ml = (mh or "").strip().lower()
        if not ml or ml in seen:
            return
        seen.add(ml)
        prof = get_profile_db(mh)
        xp_info = xp_map.get(ml, {"xp": 0, "level": 1, "messages_count": 0})
        mem_is_owner = bool(owner and ml == owner.lower())
        mem_is_admin = bool(mem_is_owner or ml in admins_low)
        members.append({
            "handle": prof.get("handle") or mh,
            "username": prof.get("username") or mh.split("#")[0],
            "tag": prof.get("tag") or "",
            "avatar_url": prof.get("avatar_url") or "",
            "color": prof.get("color") or "#6366f1",
            "status_text": prof.get("status_text") or "",
            "is_owner": mem_is_owner,
            "is_admin": mem_is_admin,
            "online": ml in online_handles,
            "xp": xp_info["xp"],
            "level": xp_info["level"],
            "messages_count": xp_info["messages_count"],
            "joined_at": joined_at,
        })

    if owner:
        add_member_item(owner, "")
    for mr in member_rows:
        add_member_item(mr["handle"], str(mr["joined_at"] or ""))

    members.sort(key=lambda m: (not m["is_owner"], not m["is_admin"], not m["online"], (m["username"] or "").lower()))

    return {
        "ok": True,
        "room": room,
        "catalog": BOT_CATALOG,
        "bots": room["bots"],
        "rules": room["rules"],
        "welcome_message": room["welcome_message"],
        "slowmode_seconds": room["slowmode_seconds"],
        "banned_words": room["banned_words"],
        "custom_bots": room.get("custom_bots", []),
        "subchannels": room.get("subchannels", []),
        "members": members,
        "admins": admins_list,
        "is_owner": is_owner,
        "is_admin": is_admin,
    }

async def handle_bot_command(room_id: str, handle: str, username: str, text: str, room_cfg: dict) -> bool:
    bots = room_cfg.get("bots", {})
    parts = text.strip().split(maxsplit=1)
    cmd = parts[0].lower()
    arg = parts[1].strip() if len(parts) > 1 else ""

    if cmd == "/yardim":
        custom_bots = room_cfg.get("custom_bots") or []
        if not any(bots.values()) and not custom_bots:
            return False
        lines = ["Odada aktif olan bot komutları:"]
        if bots.get("fun"):
            lines.append("Eğlence Botu: /zar [üst], /yazitura, /karar <soru>, /sec <a, b, c>")
        if bots.get("utility"):
            lines.append("Duyuru Botu: /duyuru <metin>, /anket <soru> | <s1> | <s2>, /kurallar, /bilgi")
        if bots.get("leveling"):
            lines.append("Seviye Botu: /seviye, /liderlik")
        if bots.get("automod"):
            lines.append("Moderasyon Botu: /temizle <sayı> (Kurucu)")
        if bots.get("music"):
            lines.append("Müzik & Söz Botu: /sarki [mod], /soz")
        if bots.get("trivia"):
            lines.append("Bilgi & Quiz Botu: /quiz, /bilmece, /gercek")
        if bots.get("team"):
            lines.append("Takım & Çekiliş Botu: /takim a, b, c, d | /cekilis a, b, c | /sira a, b, c")
        if bots.get("tools"):
            lines.append("Hesap & Sayaç Botu: /hesap 12*8+5, /saat, /gerisayim <saniye> [not]")
        for cb in custom_bots:
            lines.append(f"{cb['name']}: {cb['trigger_cmd']} — {cb.get('description') or 'Özel Bot'}")
        await save_and_broadcast_bot_message(room_id, "fun" if bots.get("fun") else next((k for k, v in bots.items() if v), "utility"), "\n".join(lines), {"bot_card": "help"})
        return True

    # Fun Bot
    if cmd in ("/zar", "/yazitura", "/karar", "/sec"):
        if not bots.get("fun"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Eğlence Botu bu sunucuda aktif değil. Sunucu Botları menüsünden açabilirsiniz."})
            return True
        if cmd == "/zar":
            max_n = 100
            if arg.isdigit():
                max_n = max(2, min(10000, int(arg)))
            val = random.randint(1, max_n)
            await save_and_broadcast_bot_message(room_id, "fun", f"{username} 1-{max_n} arası zar attı: {val}")
            return True
        if cmd == "/yazitura":
            res = random.choice(["Yazı", "Tura"])
            await save_and_broadcast_bot_message(room_id, "fun", f"{username} yazı-tura attı: {res}")
            return True
        if cmd == "/karar":
            answers = ["Kesinlikle evet.", "Büyük ihtimalle evet.", "Görünüşe göre iyi.", "Şimdi emin değilim, tekrar sor.", "Bana pek öyle gelmiyor.", "Kesinlikle hayır."]
            pick = random.choice(answers)
            q_part = f'"{arg}" sorusuna yanıt: ' if arg else "Karar: "
            await save_and_broadcast_bot_message(room_id, "fun", f"{username} sordu -> {q_part}{pick}")
            return True
        if cmd == "/sec":
            opts = [o.strip() for o in re.split(r"[,|]", arg) if o.strip()] if arg else []
            if len(opts) < 2:
                await save_and_broadcast_bot_message(room_id, "fun", "Kullanım: /sec Pizza, Burger, Kebap")
                return True
            chosen = random.choice(opts)
            await save_and_broadcast_bot_message(room_id, "fun", f"{username} için seçimim: {chosen}")
            return True

    # Utility Bot
    if cmd in ("/duyuru", "/anket", "/kurallar", "/bilgi"):
        if not bots.get("utility"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Duyuru & Anket Botu bu sunucuda aktif değil."})
            return True
        if cmd == "/duyuru":
            if not arg:
                await save_and_broadcast_bot_message(room_id, "utility", "Kullanım: /duyuru Duyuru metniniz")
                return True
            await save_and_broadcast_bot_message(room_id, "utility", arg, {"bot_card": "announcement", "author": username})
            return True
        if cmd == "/kurallar":
            rules_txt = room_cfg.get("rules", "").strip() or "Bu sunucu için henüz özel kural tanımlanmadı. Saygılı ve keyifli sohbetler!"
            await save_and_broadcast_bot_message(room_id, "utility", rules_txt, {"bot_card": "rules", "title": f"{room_cfg.get('name', 'Sunucu')} Kuralları"})
            return True
        if cmd == "/bilgi":
            active_names = [BOT_MAP[bid]["name"] for bid, on in bots.items() if on and bid in BOT_MAP]
            info_txt = f"Sunucu: {room_cfg.get('name')} | Kurucu: {room_cfg.get('created_by') or 'Sistem'} | Yavaş Mod: {room_cfg.get('slowmode_seconds', 0)} sn | Aktif Botlar: {', '.join(active_names) if active_names else 'Yok'}"
            await save_and_broadcast_bot_message(room_id, "utility", info_txt)
            return True
        if cmd == "/anket":
            segs = [s.strip() for s in arg.split("|") if s.strip()]
            if len(segs) < 3:
                await save_and_broadcast_bot_message(room_id, "utility", "Kullanım: /anket Akşam ne oynayalım? | Valorant | CS2 | Minecraft")
                return True
            q = segs[0][:200]
            opts = segs[1:7]
            poll_id = uuid.uuid4().hex[:10]
            now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            extra_data = {
                "question": q,
                "multi": False,
                "options": [{"id": f"opt_{idx}", "text": opt[:100], "votes": []} for idx, opt in enumerate(opts)]
            }
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO messages
                (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
                VALUES (?, ?, ?, ?, 'poll', NULL, NULL, NULL, NULL, NULL, NULL, ?, '{}', 'delivered', 0, 0, ?)
            """, (poll_id, room_id, handle, q, now_iso, json.dumps(extra_data)))
            conn.commit()
            conn.close()
            await manager.broadcast_to_room(room_id, {
                "type": "new_message",
                "id": poll_id,
                "room_id": room_id,
                "sender": handle,
                "content": q,
                "msg_type": "poll",
                "file_url": None,
                "file_name": None,
                "file_size": None,
                "reply_to_id": None,
                "reply_to_text": None,
                "reply_to_sender": None,
                "timestamp": now_iso,
                "reactions": {},
                "status": "delivered",
                "edited": False,
                "deleted": False,
                "extra_data": extra_data
            })
            return True

    # Leveling Bot
    if cmd in ("/seviye", "/liderlik"):
        if not bots.get("leveling"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Seviye Botu bu sunucuda aktif değil."})
            return True
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        xp_room_id = room_cfg.get("id") or room_id
        if cmd == "/seviye":
            cursor.execute("SELECT xp, level, messages_count FROM room_xp WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (xp_room_id, handle))
            row = cursor.fetchone()
            conn.close()
            xp, lvl, cnt = (int(row[0]), int(row[1]), int(row[2])) if row else (0, 1, 0)
            await save_and_broadcast_bot_message(room_id, "leveling", f"{username} -> Seviye {lvl} | Toplam {xp} XP | {cnt} mesaj")
            return True
        if cmd == "/liderlik":
            cursor.execute("SELECT handle, xp, level FROM room_xp WHERE room_id = ? ORDER BY xp DESC LIMIT 5", (xp_room_id,))
            rows = cursor.fetchall()
            conn.close()
            if not rows:
                await save_and_broadcast_bot_message(room_id, "leveling", "Henüz sunucu XP kaydı yok. Mesaj yazarak XP kazanmaya başlayın.")
                return True
            leaders = [{"rank": idx + 1, "handle": r[0], "name": r[0].split("#")[0], "xp": int(r[1]), "level": int(r[2])} for idx, r in enumerate(rows)]
            summary = " | ".join([f"#{l['rank']} {l['name']} (Sv.{l['level']} - {l['xp']} XP)" for l in leaders])
            await save_and_broadcast_bot_message(room_id, "leveling", f"Liderlik Tablosu: {summary}", {"bot_card": "leaderboard", "leaders": leaders})
            return True

    # AutoMod Clear Command
    if cmd == "/temizle":
        if not bots.get("automod"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Moderasyon Botu bu sunucuda aktif değil."})
            return True
        owner = room_cfg.get("created_by", "")
        if owner and handle.lower() != owner.lower():
            await manager.send_to_user(handle, {"type": "toast_error", "message": "/temizle komutunu sadece sunucu kurucusu kullanabilir."})
            return True
        count = 10
        if arg.isdigit():
            count = max(1, min(50, int(arg)))
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id FROM messages
            WHERE room_id = ? AND deleted = 0
            ORDER BY rowid DESC LIMIT ?
        """, (room_id, count))
        ids = [r[0] for r in cursor.fetchall()]
        if ids:
            placeholders = ",".join(["?"] * len(ids))
            cursor.execute(f"UPDATE messages SET deleted = 1 WHERE id IN ({placeholders})", ids)
            conn.commit()
        conn.close()
        await manager.broadcast_to_room(room_id, {"type": "room_cleared", "room_id": room_id, "cleared_ids": ids})
        await save_and_broadcast_bot_message(room_id, "automod", f"{username} son {len(ids)} mesajı temizledi.")
        return True

    # Music & Quote Bot
    if cmd in ("/sarki", "/soz"):
        if not bots.get("music"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Müzik & Söz Botu bu odada aktif değil."})
            return True
        if cmd == "/sarki":
            mood = arg.lower()
            mood_tracks = {
                "oyun": ["Imagine Dragons — Enemy", "K/DA — POP/STARS", "Linkin Park — In The End", "The Score — Unstoppable"],
                "gece": ["The Weeknd — After Hours", "Duman — Senden Daha Güzel", "Arctic Monkeys — 505", "Madrigal — Seni Dert Etmeler"],
                "enerji": ["Daft Punk — Harder, Better, Faster, Stronger", "Edis — Martılar", "Tarkan — Şımarık", "Dua Lipa — Levitating"],
                "slow": ["Sezen Aksu — Tükeneceğiz", "Manga — Cevapsız Sorular", "Coldplay — Fix You", "Billie Eilish — Lovely"],
            }
            pool = next((v for k, v in mood_tracks.items() if k in mood), [t for lst in mood_tracks.values() for t in lst])
            pick = random.choice(pool)
            tag_txt = f" ({arg})" if arg else ""
            await save_and_broadcast_bot_message(room_id, "music", f"🎵 {username} için şarkı önerisi{tag_txt}: {pick}")
            return True
        quotes = [
            "Başlamak için mükemmel olmak zorunda değilsin, ama mükemmel olmak için başlamak zorundasın.",
            "Küçük adımlar her gün atıldığında büyük yollar açar.",
            "En karanlık gece bile sabahla biter.",
            "Birlikte oynanan oyun, tek başına kazanılan zaferden güzeldir.",
            "Bugün yapabileceğin en iyi şey, dünden bir adım daha ileri gitmektir.",
        ]
        await save_and_broadcast_bot_message(room_id, "music", f"✨ Günün sözü ({username}): \"{random.choice(quotes)}\"")
        return True

    # Trivia & Quiz Bot
    if cmd in ("/quiz", "/bilmece", "/gercek"):
        if not bots.get("trivia"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Bilgi & Quiz Botu bu odada aktif değil."})
            return True
        if cmd == "/quiz":
            quizzes = [
                ("Türkiye'nin en büyük gölü hangisidir?", "Van Gölü"),
                ("Güneş sistemindeki en büyük gezegen hangisidir?", "Jüpiter"),
                ("İstanbul'un fethi hangi yılda gerçekleşmiştir?", "1453"),
                ("Bir satranç tahtasında toplam kaç kare vardır?", "64"),
                ("Suyun kimyasal formülü nedir?", "H2O"),
                ("Türk alfabesinde kaç harf vardır?", "29"),
            ]
            q, a = random.choice(quizzes)
            await save_and_broadcast_bot_message(room_id, "trivia", f"🧠 Quiz ({username}): {q}\n(Cevap: {a})")
            return True
        if cmd == "/bilmece":
            riddles = [
                ("Çarşıdan aldım bir tane, eve geldim bin tane.", "Nar"),
                ("Ben giderim o gider, üstümde gölge eder.", "Şemsiye"),
                ("Kuyruğu var at değil, kanadı var kuş değil.", "Balık"),
                ("Bilgi verir herkese, ağzı yoktur konuşur.", "Kitap"),
                ("Gece olur yanar, gündüz olur söner.", "Sokak lambası / Yıldız"),
            ]
            q, a = random.choice(riddles)
            await save_and_broadcast_bot_message(room_id, "trivia", f"❓ Bilmece: {q}\n(Yanıt: {a})")
            return True
        facts = [
            "Ahtapotların üç kalbi vardır ve kanları mavi renktedir.",
            "Bal, uygun şartlarda bozulmadan binlerce yıl saklanabilir.",
            "Venüs gezegeninde bir gün, bir yıldan daha uzundur.",
            "İnsan beyni saniyede yaklaşık 11 milyon bit bilgi işler.",
            "Eyfel Kulesi yaz sıcağında genleşme nedeniyle yaklaşık 15 cm uzayabilir.",
        ]
        await save_and_broadcast_bot_message(room_id, "trivia", f"💡 Biliyor muydun? {random.choice(facts)}")
        return True

    # Team & Raffle Bot
    if cmd in ("/takim", "/cekilis", "/sira"):
        if not bots.get("team"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Takım & Çekiliş Botu bu odada aktif değil."})
            return True
        items = [x.strip() for x in re.split(r"[,|\s]+", arg) if x.strip()] if ("," in arg or "|" in arg) else [x.strip() for x in arg.split() if x.strip()]
        if cmd == "/takim":
            if len(items) < 2:
                await save_and_broadcast_bot_message(room_id, "team", "Kullanım: /takim Ali, Veli, Ayşe, Mehmet")
                return True
            shuffled = list(items[:30])
            random.shuffle(shuffled)
            mid = (len(shuffled) + 1) // 2
            team_a = ", ".join(shuffled[:mid])
            team_b = ", ".join(shuffled[mid:])
            await save_and_broadcast_bot_message(room_id, "team", f"⚔️ Takımlar Kuruldu:\n🔵 A Takımı: {team_a}\n🔴 B Takımı: {team_b}")
            return True
        if cmd == "/cekilis":
            if len(items) < 2:
                await save_and_broadcast_bot_message(room_id, "team", "Kullanım: /cekilis İsim1, İsim2, İsim3")
                return True
            winner = random.choice(items[:50])
            await save_and_broadcast_bot_message(room_id, "team", f"🎉 Çekilişi Kazanan ({username} başlattı): 🏆 {winner}")
            return True
        if len(items) < 2:
            await save_and_broadcast_bot_message(room_id, "team", "Kullanım: /sira İsim1, İsim2, İsim3")
            return True
        shuffled = list(items[:30])
        random.shuffle(shuffled)
        order_txt = " → ".join(f"{i+1}. {name}" for i, name in enumerate(shuffled))
        await save_and_broadcast_bot_message(room_id, "team", f"🔢 Rastgele Sıra: {order_txt}")
        return True

    # Tools Bot (Safe Calculator, Time, Countdown)
    if cmd in ("/hesap", "/saat", "/gerisayim"):
        if not bots.get("tools"):
            await manager.send_to_user(handle, {"type": "toast_error", "message": "Hesap & Sayaç Botu bu odada aktif değil."})
            return True
        if cmd == "/saat":
            now_str = datetime.now().strftime("%d.%m.%Y %H:%M:%S")
            await save_and_broadcast_bot_message(room_id, "tools", f"🕒 Güncel Tarih & Saat: {now_str}")
            return True
        if cmd == "/hesap":
            expr = arg.replace(",", ".").replace("x", "*").replace("×", "*").replace("÷", "/")
            if not expr or len(expr) > 80:
                await save_and_broadcast_bot_message(room_id, "tools", "Kullanım: /hesap (12 + 8) * 3")
                return True
            ops = {
                ast.Add: operator.add,
                ast.Sub: operator.sub,
                ast.Mult: operator.mul,
                ast.Div: operator.truediv,
                ast.FloorDiv: operator.floordiv,
                ast.Mod: operator.mod,
                ast.Pow: operator.pow,
            }
            def _eval_node(node):
                if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
                    return node.value
                if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
                    v = _eval_node(node.operand)
                    return v if isinstance(node.op, ast.UAdd) else -v
                if isinstance(node, ast.BinOp) and type(node.op) in ops:
                    left = _eval_node(node.left)
                    right = _eval_node(node.right)
                    if isinstance(node.op, ast.Pow) and abs(right) > 20:
                        raise ValueError("Üs çok büyük")
                    return ops[type(node.op)](left, right)
                raise ValueError("Geçersiz ifade")
            try:
                tree = ast.parse(expr, mode="eval")
                res = _eval_node(tree.body)
                if isinstance(res, float) and res.is_integer():
                    res = int(res)
                elif isinstance(res, float):
                    res = round(res, 6)
                await save_and_broadcast_bot_message(room_id, "tools", f"🧮 {arg} = {res}")
            except Exception:
                await save_and_broadcast_bot_message(room_id, "tools", "Hesaplanamadı. Örnek: /hesap 12*8+5")
            return True
        parts_timer = arg.split(None, 1)
        if not parts_timer or not parts_timer[0].isdigit():
            await save_and_broadcast_bot_message(room_id, "tools", "Kullanım: /gerisayim 10 Hazır mıyız?")
            return True
        sec = max(3, min(300, int(parts_timer[0])))
        note = parts_timer[1].strip()[:80] if len(parts_timer) > 1 else "Süre doldu!"
        await save_and_broadcast_bot_message(room_id, "tools", f"⏱️ {username} {sec} saniyelik geri sayım başlattı: {note}")
        async def _finish_timer():
            await asyncio.sleep(sec)
            await save_and_broadcast_bot_message(room_id, "tools", f"⏰ Süre bitti! ({sec} sn) — {note}")
        asyncio.create_task(_finish_timer())
        return True

    # Custom Personal Bots
    custom_bots = room_cfg.get("custom_bots") or []
    matched_cb = next((cb for cb in custom_bots if (cb.get("trigger_cmd") or "").lower() == cmd), None)
    if matched_cb:
        reply_msg = ""
        wh_url = (matched_cb.get("webhook_url") or "").strip()
        if wh_url and validate_public_webhook_url(wh_url) == wh_url:
            def _call_webhook():
                import urllib.request
                class NoRedirectHandler(urllib.request.HTTPRedirectHandler):
                    def redirect_request(self, req, fp, code, msg, headers, newurl):
                        return None
                req = urllib.request.Request(
                    wh_url,
                    data=json.dumps({
                        "room_id": room_id,
                        "room_name": room_cfg.get("name", ""),
                        "sender": handle,
                        "username": username,
                        "command": cmd,
                        "arg": arg,
                        "text": text,
                    }).encode("utf-8"),
                    headers={"Content-Type": "application/json", "User-Agent": "ChatCustomBot/1.0"},
                    method="POST"
                )
                opener = urllib.request.build_opener(NoRedirectHandler())
                with opener.open(req, timeout=3) as resp:
                    raw_body = resp.read(8192).decode("utf-8", errors="replace").strip()
                    try:
                        j = json.loads(raw_body)
                        if isinstance(j, dict):
                            return str(j.get("reply") or j.get("message") or j.get("text") or "").strip()
                    except Exception:
                        pass
                    return raw_body[:800]
            try:
                reply_msg = await asyncio.to_thread(_call_webhook)
            except Exception:
                reply_msg = ""
        if not reply_msg:
            tpl = (matched_cb.get("reply_text") or "").strip() or f"{matched_cb['name']} komutu çalıştırıldı."
            room_name_val = room_cfg.get("name", "")
            reply_msg = (
                tpl.replace("{user}", username)
                .replace("{handle}", handle)
                .replace("{arg}", arg)
                .replace("{room}", room_name_val)
                .replace("{server}", room_name_val)
            )

        bot_override_id = f"custom_{matched_cb['id']}"
        msg_id = uuid.uuid4().hex[:10]
        now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        extra_data = {
            "bot_id": bot_override_id,
            "bot_name": matched_cb["name"],
            "bot_icon": matched_cb.get("icon") or "fa-robot",
            "bot_color": matched_cb.get("color") or "#6366f1",
            "custom_bot": True,
        }
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO messages
            (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
            VALUES (?, ?, ?, ?, 'bot', NULL, NULL, NULL, NULL, NULL, NULL, ?, '{}', 'delivered', 0, 0, ?)
        """, (msg_id, room_id, matched_cb["name"], reply_msg, now_iso, json.dumps(extra_data)))
        conn.commit()
        conn.close()
        await manager.broadcast_to_room(room_id, {
            "type": "new_message",
            "id": msg_id,
            "room_id": room_id,
            "sender": matched_cb["name"],
            "content": reply_msg,
            "msg_type": "bot",
            "file_url": None,
            "file_name": None,
            "file_size": None,
            "reply_to_id": None,
            "reply_to_text": None,
            "reply_to_sender": None,
            "timestamp": now_iso,
            "reactions": {},
            "status": "delivered",
            "edited": False,
            "deleted": False,
            "extra_data": extra_data
        })
        return True

    return False

@app.get("/api/rooms")
def get_rooms(handle: str = ""):
    return get_rooms_list_db(handle)

@app.post("/api/rooms/create")
async def create_custom_room(payload: dict = Body(...)):
    name = str(payload.get("name", "") or "").strip()[:36]
    description = str(payload.get("description", "") or "").strip()[:90]
    room_kind = str(payload.get("room_kind", "server") or "server").strip().lower()
    if room_kind not in ("server", "group"):
        room_kind = "server"
    default_icon = "fa-user-group" if room_kind == "group" else "fa-server"
    icon = str(payload.get("icon", default_icon) or default_icon).strip()[:32]
    avatar_url = str(payload.get("avatar_url", "") or "").strip()[:300]
    if not avatar_url.startswith("/uploads/"):
        avatar_url = ""
    password = str(payload.get("password", "") or "").strip()[:32]
    created_by = str(payload.get("created_by", "") or "").strip()[:60]
    bots = parse_bots_config(payload.get("bots"))
    if room_kind == "group" and not any(bots.values()):
        bots["fun"] = True
        bots["utility"] = True
    rules = str(payload.get("rules", "") or "").strip()[:1000]
    welcome_message = str(payload.get("welcome_message", "") or "").strip()[:300]
    try:
        slowmode_seconds = max(0, min(300, int(payload.get("slowmode_seconds", 0) or 0)))
    except Exception:
        slowmode_seconds = 0
    banned_words = str(payload.get("banned_words", "") or "").strip()[:500]

    raw_invites = payload.get("invite_handles") or []
    invite_targets = []
    if isinstance(raw_invites, list):
        seen_inv = set()
        for raw_h in raw_invites:
            target_h = str(raw_h or "").strip()[:60]
            if not target_h or "#" not in target_h:
                continue
            low_h = target_h.lower()
            if (created_by and low_h == created_by.lower()) or low_h in seen_inv:
                continue
            seen_inv.add(low_h)
            invite_targets.append(target_h)
            if len(invite_targets) >= 30:
                break

    if len(name) < 2:
        return {"ok": False, "error": "Oda adı en az 2 karakter olmalıdır."}

    room_id = f"room_{uuid.uuid4().hex[:8]}"
    invite_code = uuid.uuid4().hex[:10]
    default_desc = "Davetli özel arkadaş grubu" if room_kind == "group" else "Çok kanallı özel sunucu"
    final_desc = description or default_desc
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO rooms (id, name, description, icon, is_direct, password, created_by, invite_code, bots_config, rules, welcome_message, slowmode_seconds, banned_words, room_kind, avatar_url)
        VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (room_id, name, final_desc, icon, password, created_by, invite_code, json.dumps(bots), rules, welcome_message, slowmode_seconds, banned_words, room_kind, avatar_url))
    if created_by:
        cursor.execute("INSERT OR IGNORE INTO room_members (room_id, handle) VALUES (?, ?)", (room_id, created_by))
    sent_invites = []
    for target_h in invite_targets:
        inv_id = f"rinv_{uuid.uuid4().hex[:10]}"
        cursor.execute("""
            INSERT INTO room_invites (id, room_id, from_handle, to_handle, status)
            VALUES (?, ?, ?, ?, 'pending')
        """, (inv_id, room_id, created_by, target_h))
        sent_invites.append({
            "id": inv_id,
            "room_id": room_id,
            "from_handle": created_by,
            "to_handle": target_h,
            "status": "pending",
            "room_name": name,
            "room_icon": icon,
            "room_avatar_url": avatar_url,
            "room_kind": room_kind,
            "room_description": final_desc,
        })
    conn.commit()
    conn.close()

    if bots.get("welcome"):
        creator_name = created_by.split("#")[0] if created_by else "Kurucu"
        kind_lbl = "grubu" if room_kind == "group" else "sunucusu"
        await save_and_broadcast_bot_message(
            room_id,
            "welcome",
            f"{name} {kind_lbl} {creator_name} tarafından kuruldu. Alt taraftaki bot çubuğundan veya ayarlar menüsünden botlar yönetilebilir.",
            broadcast=False
        )

    for inv_obj in sent_invites:
        await manager.send_to_user(inv_obj["to_handle"], {
            "type": "room_invite_received",
            "invite": inv_obj,
            "invites": get_room_invites_for_user_db(inv_obj["to_handle"]),
        })

    rooms_list = get_rooms_list_db(created_by)
    created_room = next((r for r in rooms_list if r["id"] == room_id), {
        "id": room_id, "name": name, "description": final_desc, "icon": icon,
        "avatar_url": avatar_url, "room_kind": room_kind,
        "is_direct": 0, "has_password": bool(password), "invite_only": True,
        "invite_code": invite_code, "created_by": created_by, "bots": bots,
        "active_bots_count": sum(1 for v in bots.values() if v),
    })
    if created_by:
        await manager.send_to_user(created_by, {"type": "rooms_updated", "rooms": rooms_list})
    return {"ok": True, "room": created_room, "rooms": rooms_list, "invited_count": len(sent_invites)}

@app.post("/api/rooms/join_invite")
async def join_room_by_invite(payload: dict = Body(...)):
    room_id = str(payload.get("room_id", "") or "").strip()
    code = str(payload.get("code", "") or "").strip()
    handle = str(payload.get("handle", "") or "").strip()
    if not room_id or not code or not handle:
        return {"ok": False, "error": "Geçersiz davet bağlantısı."}

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, invite_code, bots_config, welcome_message FROM rooms WHERE id = ? AND is_direct = 0", (room_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return {"ok": False, "error": "Oda bulunamadı veya silinmiş."}
    stored_code = (row["invite_code"] or "").strip()
    if stored_code and code != stored_code:
        conn.close()
        return {"ok": False, "error": "Davet kodu geçersiz."}

    cursor.execute("SELECT 1 FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, handle))
    already_member = cursor.fetchone() is not None
    if not already_member:
        cursor.execute("INSERT OR IGNORE INTO room_members (room_id, handle) VALUES (?, ?)", (room_id, handle))
    conn.commit()
    conn.close()

    bots = parse_bots_config(row["bots_config"])
    if not already_member and bots.get("welcome"):
        uname = handle.split("#")[0]
        tpl = (row["welcome_message"] or "").strip() or "{user} {server} sunucusuna katıldı. Hoş geldin!"
        welcome_txt = tpl.replace("{user}", uname).replace("{server}", row["name"])
        await save_and_broadcast_bot_message(room_id, "welcome", welcome_txt)

    rooms_list = get_rooms_list_db(handle)
    joined_room = next((r for r in rooms_list if r["id"] == room_id), {"id": room_id, "name": row["name"]})
    await manager.send_to_user(handle, {"type": "rooms_updated", "rooms": rooms_list})
    return {"ok": True, "room": joined_room, "rooms": rooms_list}

@app.get("/api/rooms/invites")
def api_get_room_invites(handle: str = ""):
    return {"ok": True, "invites": get_room_invites_for_user_db(handle)}

@app.post("/api/rooms/{room_id}/invite")
async def api_send_room_invite(room_id: str, payload: dict = Body(...)):
    from_handle = str(payload.get("from_handle", "") or "").strip()
    to_handle = str(payload.get("to_handle", "") or "").strip()
    if not from_handle or not to_handle or "#" not in to_handle:
        return {"ok": False, "error": "Geçerli bir kullanıcı ID girin (ör: Ahmet#1234)."}
    if from_handle.lower() == to_handle.lower():
        return {"ok": False, "error": "Kendinize davet gönderemezsiniz."}

    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Grup veya sunucu bulunamadı."}

    owner = (room.get("created_by") or "").strip()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("SELECT 1 FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, from_handle))
    is_sender_member = cursor.fetchone() is not None
    if not is_sender_member and (not owner or from_handle.lower() != owner.lower()):
        conn.close()
        return {"ok": False, "error": "Bu odaya davet göndermek için üye olmalısınız."}

    cursor.execute("SELECT 1 FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, to_handle))
    if cursor.fetchone() or (owner and to_handle.lower() == owner.lower()):
        conn.close()
        return {"ok": False, "error": "Bu kullanıcı zaten bu odanın üyesi."}

    cursor.execute("""
        SELECT id FROM room_invites
        WHERE room_id = ? AND LOWER(to_handle) = LOWER(?) AND status = 'pending'
    """, (room_id, to_handle))
    if cursor.fetchone():
        conn.close()
        return {"ok": False, "error": "Bu kullanıcıya zaten bekleyen bir davet var."}

    inv_id = f"rinv_{uuid.uuid4().hex[:10]}"
    cursor.execute("""
        INSERT INTO room_invites (id, room_id, from_handle, to_handle, status)
        VALUES (?, ?, ?, ?, 'pending')
    """, (inv_id, room_id, from_handle, to_handle))
    conn.commit()
    conn.close()

    invite_obj = {
        "id": inv_id,
        "room_id": room_id,
        "from_handle": from_handle,
        "to_handle": to_handle,
        "status": "pending",
        "room_name": room["name"],
        "room_icon": room.get("icon") or "fa-hashtag",
        "room_avatar_url": room.get("avatar_url") or "",
        "room_kind": room.get("room_kind") or "server",
        "room_description": room.get("description") or "",
    }
    await manager.send_to_user(to_handle, {
        "type": "room_invite_received",
        "invite": invite_obj,
        "invites": get_room_invites_for_user_db(to_handle),
    })
    return {"ok": True, "invite": invite_obj}

@app.post("/api/rooms/invites/{invite_id}/respond")
async def api_respond_room_invite(invite_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    accept = bool(payload.get("accept", False))
    if not handle:
        return {"ok": False, "error": "Geçersiz kullanıcı."}

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM room_invites WHERE id = ?", (invite_id,))
    row = cursor.fetchone()
    if not row or row["status"] != "pending":
        conn.close()
        return {"ok": False, "error": "Davet bulunamadı veya artık geçerli değil."}
    if row["to_handle"].lower() != handle.lower():
        conn.close()
        return {"ok": False, "error": "Bu daveti yanıtlama yetkiniz yok."}

    room_id = row["room_id"]
    new_status = "accepted" if accept else "declined"
    cursor.execute("UPDATE room_invites SET status = ? WHERE id = ?", (new_status, invite_id))
    already_member = False
    if accept:
        cursor.execute("SELECT 1 FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, handle))
        already_member = cursor.fetchone() is not None
        if not already_member:
            cursor.execute("INSERT OR IGNORE INTO room_members (room_id, handle) VALUES (?, ?)", (room_id, handle))
    conn.commit()
    conn.close()

    room_obj = get_room_full_db(room_id)
    if accept and room_obj and not already_member and room_obj["bots"].get("welcome"):
        uname = handle.split("#")[0]
        tpl = (room_obj.get("welcome_message") or "").strip() or "{user} {server} odasına katıldı. Hoş geldin!"
        await save_and_broadcast_bot_message(room_id, "welcome", tpl.replace("{user}", uname).replace("{server}", room_obj["name"]))

    rooms_list = get_rooms_list_db(handle)
    invites_list = get_room_invites_for_user_db(handle)
    await manager.send_to_user(handle, {"type": "rooms_updated", "rooms": rooms_list})
    await manager.send_to_user(handle, {"type": "room_invites_updated", "invites": invites_list})
    if row["from_handle"]:
        await manager.send_to_user(row["from_handle"], {
            "type": "room_invite_responded",
            "room_id": room_id,
            "room_name": room_obj["name"] if room_obj else "",
            "to_handle": handle,
            "accepted": accept,
        })
    return {
        "ok": True,
        "accepted": accept,
        "room": room_obj if accept else None,
        "rooms": rooms_list,
        "invites": invites_list,
    }

@app.get("/api/rooms/{room_id}/settings")
def get_room_settings(room_id: str, handle: str = ""):
    return get_room_settings_payload(room_id, handle)

@app.post("/api/rooms/{room_id}/settings")
async def update_room_settings(room_id: str, payload: dict = Body(...)):
    if room_id in DEFAULT_ROOM_IDS:
        return {"ok": False, "error": "Varsayılan odaların bot ayarları değiştirilemez."}
    handle = str(payload.get("handle", "") or "").strip()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu veya grup bulunamadı."}
    if not is_room_admin(room, handle):
        return {"ok": False, "error": "Bu ayarları sadece grup kurucusu veya yöneticiler düzenleyebilir."}

    new_name = str(payload.get("name", room["name"]) or room["name"]).strip()[:36]
    if len(new_name) < 2:
        return {"ok": False, "error": "Sunucu adı en az 2 karakter olmalıdır."}
    new_desc = str(payload.get("description", room["description"]) if "description" in payload else room["description"]).strip()[:90]
    new_icon = str(payload.get("icon", room["icon"]) or room["icon"]).strip()[:32]
    if "avatar_url" in payload:
        cand_av = str(payload.get("avatar_url") or "").strip()[:300]
        new_avatar = cand_av if (cand_av == "" or cand_av.startswith("/uploads/")) else room.get("avatar_url", "")
    else:
        new_avatar = room.get("avatar_url", "")
    new_bots = parse_bots_config(payload["bots"]) if "bots" in payload else room["bots"]
    new_rules = str(payload.get("rules", room["rules"]) if "rules" in payload else room["rules"]).strip()[:1000]
    new_welcome = str(payload.get("welcome_message", room["welcome_message"]) if "welcome_message" in payload else room["welcome_message"]).strip()[:300]
    try:
        new_slow = max(0, min(300, int(payload.get("slowmode_seconds", room["slowmode_seconds"]) or 0)))
    except Exception:
        new_slow = room["slowmode_seconds"]
    new_banned = str(payload.get("banned_words", room["banned_words"]) if "banned_words" in payload else room["banned_words"]).strip()[:500]

    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE rooms
        SET name = ?, description = ?, icon = ?, avatar_url = ?, bots_config = ?, rules = ?, welcome_message = ?, slowmode_seconds = ?, banned_words = ?
        WHERE id = ?
    """, (new_name, new_desc, new_icon, new_avatar, json.dumps(new_bots), new_rules, new_welcome, new_slow, new_banned, room_id))
    conn.commit()
    conn.close()

    settings_payload = get_room_settings_payload(room_id, handle)
    await manager.broadcast_to_room(room_id, {
        "type": "room_settings_updated",
        "room_id": room_id,
        "room": settings_payload.get("room"),
    })
    await broadcast_rooms_refresh()
    return settings_payload

@app.post("/api/rooms/{room_id}/bots/custom")
async def add_custom_room_bot(room_id: str, payload: dict = Body(...)):
    room = get_room_full_db(room_id)
    handle = str(payload.get("handle", "") or "").strip()
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Özel botlar yalnızca sunuculara ve gruplara eklenebilir."}
    if not room.get("created_by") or handle.lower() != room["created_by"].lower():
        return {"ok": False, "error": "Botları yalnızca oda kurucusu ekleyebilir."}
    name = str(payload.get("name", "") or "").strip()[:32]
    command = str(payload.get("trigger_cmd", "") or "").strip().lower()[:25]
    webhook_url = validate_public_webhook_url(payload.get("webhook_url", "")) if payload.get("webhook_url") else ""
    reply_text = str(payload.get("reply_text", "") or "").strip()[:500]
    if len(name) < 2:
        return {"ok": False, "error": "Bot adı en az 2 karakter olmalı."}
    if not re.fullmatch(r"/[a-z0-9_-]{1,24}", command):
        return {"ok": False, "error": "Komut / ile başlamalı ve yalnızca harf, rakam, _ veya - içermeli."}
    if payload.get("webhook_url") and not webhook_url:
        return {"ok": False, "error": "HTTPS adresi geçersiz veya herkese açık değil."}
    if not webhook_url and not reply_text:
        return {"ok": False, "error": "Bir HTTPS webhook adresi veya bot yanıtı ekle."}
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT 1 FROM room_custom_bots WHERE room_id = ? AND LOWER(trigger_cmd) = ?", (room_id, command))
    if cursor.fetchone():
        conn.close()
        return {"ok": False, "error": "Bu komut sunucuda zaten kullanılıyor."}
    bot_id = f"cb_{uuid.uuid4().hex[:10]}"
    cursor.execute("""INSERT INTO room_custom_bots
        (id, room_id, name, trigger_cmd, description, reply_text, webhook_url, icon, color, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'fa-robot', '#6366f1', ?)""",
        (bot_id, room_id, name, command, str(payload.get("description", "") or "").strip()[:120], reply_text, webhook_url, handle))
    conn.commit()
    conn.close()
    await broadcast_rooms_refresh()
    return get_room_settings_payload(room_id, handle)

@app.delete("/api/rooms/{room_id}/bots/custom/{bot_id}")
async def delete_custom_room_bot(room_id: str, bot_id: str, handle: str = ""):
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu veya grup bulunamadı."}
    if not room.get("created_by") or handle.strip().lower() != room["created_by"].lower():
        return {"ok": False, "error": "Botları yalnızca oda kurucusu kaldırabilir."}
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM room_custom_bots WHERE id = ? AND room_id = ?", (bot_id, room_id))
    conn.commit()
    conn.close()
    await broadcast_rooms_refresh()
    return get_room_settings_payload(room_id, handle)

@app.post("/api/rooms/{room_id}/kick")
async def kick_room_member(room_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    target_handle = str(payload.get("target_handle", "") or "").strip()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    owner = room["created_by"]
    if not is_room_admin(room, handle):
        return {"ok": False, "error": "Üye çıkarma yetkisi sadece kurucu veya yöneticilere aittir."}
    if not target_handle or (owner and target_handle.lower() == owner.lower()):
        return {"ok": False, "error": "Grup kurucusu çıkarılamaz."}

    is_caller_owner = bool(owner and handle.lower() == owner.lower())
    admins_low = {str(a).strip().lower() for a in (room.get("admins") or [])}
    if not is_caller_owner and target_handle.lower() in admins_low:
        return {"ok": False, "error": "Yönetici başka bir yöneticiyi çıkaramaz; bunu sadece kurucu yapabilir."}

    updated_admins = [a for a in (room.get("admins") or []) if str(a).strip().lower() != target_handle.lower()]

    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, target_handle))
    cursor.execute("UPDATE rooms SET admins_json = ? WHERE id = ?", (json.dumps(updated_admins), room_id))
    conn.commit()
    conn.close()

    await manager.send_to_user(target_handle, {
        "type": "room_kicked",
        "room_id": room_id,
        "room_name": room["name"],
    })
    await manager.send_to_user(target_handle, {
        "type": "rooms_updated",
        "rooms": get_rooms_list_db(target_handle)
    })
    if room["bots"].get("automod"):
        await save_and_broadcast_bot_message(room_id, "automod", f"{target_handle.split('#')[0]} gruptan çıkarıldı.")
    settings_payload = get_room_settings_payload(room_id, handle)
    await manager.broadcast_to_room(room_id, {
        "type": "room_settings_updated",
        "room_id": room_id,
        "room": settings_payload.get("room"),
    })
    await broadcast_rooms_refresh()
    return settings_payload

@app.post("/api/rooms/{room_id}/admin")
async def toggle_room_admin(room_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    target_handle = str(payload.get("target_handle", "") or "").strip()
    make_admin = bool(payload.get("is_admin", True))
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu veya grup bulunamadı."}
    owner = room["created_by"]
    if not owner or handle.lower() != owner.lower():
        return {"ok": False, "error": "Yönetici atama veya alma yetkisi sadece grup kurucusuna aittir."}
    if not target_handle or target_handle.lower() == owner.lower():
        return {"ok": False, "error": "Geçerli bir grup üyesi seçin."}

    admins = list(room.get("admins") or [])
    filtered = [a for a in admins if str(a).strip().lower() != target_handle.lower()]
    if make_admin:
        filtered.append(target_handle)

    notice = (
        f"🛡️ {target_handle.split('#')[0]} artık grup yöneticisi!"
        if make_admin
        else f"{target_handle.split('#')[0]} yöneticilikten alındı."
    )
    sys_id = uuid.uuid4().hex[:10]
    sys_ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    cursor = conn.cursor()
    cursor.execute("UPDATE rooms SET admins_json = ? WHERE id = ?", (json.dumps(filtered), room_id))
    cursor.execute("""
        INSERT INTO messages
        (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
        VALUES (?, ?, 'Sistem', ?, 'system', NULL, NULL, NULL, NULL, NULL, NULL, ?, '{}', 'delivered', 0, 0, '{}')
    """, (sys_id, room_id, notice, sys_ts))
    conn.commit()
    conn.close()

    await manager.broadcast_to_room(room_id, {
        "type": "new_message",
        "id": sys_id,
        "room_id": room_id,
        "sender": "Sistem",
        "content": notice,
        "msg_type": "system",
        "file_url": None,
        "file_name": None,
        "file_size": None,
        "reply_to_id": None,
        "reply_to_text": None,
        "reply_to_sender": None,
        "timestamp": sys_ts,
        "reactions": {},
        "status": "delivered",
        "edited": False,
        "deleted": False,
        "extra_data": {},
    })
    settings_payload = get_room_settings_payload(room_id, handle)
    await manager.broadcast_to_room(room_id, {
        "type": "room_settings_updated",
        "room_id": room_id,
        "room": settings_payload.get("room"),
    })
    await broadcast_rooms_refresh()
    return settings_payload

@app.post("/api/rooms/{room_id}/leave")
async def leave_room_member(room_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu veya grup bulunamadı."}
    owner = room["created_by"]
    if not handle:
        return {"ok": False, "error": "Kullanıcı bilgisi eksik."}
    if owner and handle.lower() == owner.lower():
        return {"ok": False, "error": "Grup kurucusu gruptan ayrılamaz; bunun yerine grubu silebilirsiniz."}

    updated_admins = [a for a in (room.get("admins") or []) if str(a).strip().lower() != handle.lower()]
    notice = f"{handle.split('#')[0]} gruptan ayrıldı."
    sys_id = uuid.uuid4().hex[:10]
    sys_ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, handle))
    cursor.execute("UPDATE rooms SET admins_json = ? WHERE id = ?", (json.dumps(updated_admins), room_id))
    cursor.execute("""
        INSERT INTO messages
        (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
        VALUES (?, ?, 'Sistem', ?, 'system', NULL, NULL, NULL, NULL, NULL, NULL, ?, '{}', 'delivered', 0, 0, '{}')
    """, (sys_id, room_id, notice, sys_ts))
    conn.commit()
    conn.close()

    await manager.broadcast_to_room(room_id, {
        "type": "new_message",
        "id": sys_id,
        "room_id": room_id,
        "sender": "Sistem",
        "content": notice,
        "msg_type": "system",
        "file_url": None,
        "file_name": None,
        "file_size": None,
        "reply_to_id": None,
        "reply_to_text": None,
        "reply_to_sender": None,
        "timestamp": sys_ts,
        "reactions": {},
        "status": "delivered",
        "edited": False,
        "deleted": False,
        "extra_data": {},
    })
    rooms_list = get_rooms_list_db(handle)
    await manager.send_to_user(handle, {
        "type": "rooms_updated",
        "rooms": rooms_list
    })
    await broadcast_rooms_refresh()
    return {"ok": True, "rooms": rooms_list}

@app.post("/api/rooms/{room_id}/regenerate_invite")
async def regenerate_room_invite(room_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    owner = room["created_by"]
    if owner and handle.lower() != owner.lower():
        return {"ok": False, "error": "Davet linkini sadece sunucu kurucusu yenileyebilir."}

    new_code = uuid.uuid4().hex[:10]
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("UPDATE rooms SET invite_code = ? WHERE id = ?", (new_code, room_id))
    conn.commit()
    conn.close()

    await broadcast_rooms_refresh()
    return {"ok": True, "invite_code": new_code}

@app.post("/api/rooms/verify_password")
def verify_room_password(payload: dict = Body(...)):
    room_id = str(payload.get("room_id", "") or "").strip()
    password = str(payload.get("password", "") or "").strip()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT password FROM rooms WHERE id = ? AND is_direct = 0", (room_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return {"ok": False, "error": "Oda bulunamadı."}
    stored_pw = (row[0] or "").strip()
    if not stored_pw or password == stored_pw:
        return {"ok": True}
    return {"ok": False, "error": "Oda şifresi hatalı!"}

@app.delete("/api/rooms/{room_id}")
async def delete_custom_room(room_id: str, handle: str = ""):
    if room_id in DEFAULT_ROOM_IDS:
        return {"ok": False, "error": "Varsayılan odalar silinemez."}
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT created_by FROM rooms WHERE id = ? AND is_direct = 0", (room_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return {"ok": False, "error": "Oda bulunamadı."}
    owner = (row[0] or "").strip()
    if owner and handle.strip().lower() != owner.lower():
        conn.close()
        return {"ok": False, "error": "Bu odayı sadece kurucusu silebilir!"}

    cursor.execute("SELECT id FROM room_subchannels WHERE parent_room_id = ?", (room_id,))
    sub_ids = [r[0] for r in cursor.fetchall()]
    all_target_ids = [room_id] + sub_ids
    placeholders = ",".join(["?"] * len(all_target_ids))

    cursor.execute("DELETE FROM rooms WHERE id = ?", (room_id,))
    cursor.execute("DELETE FROM room_subchannels WHERE parent_room_id = ?", (room_id,))
    cursor.execute("DELETE FROM room_invites WHERE room_id = ?", (room_id,))
    cursor.execute("DELETE FROM room_custom_bots WHERE room_id = ?", (room_id,))
    cursor.execute("DELETE FROM room_members WHERE room_id = ?", (room_id,))
    cursor.execute("DELETE FROM room_xp WHERE room_id = ?", (room_id,))
    cursor.execute(f"DELETE FROM messages WHERE room_id IN ({placeholders})", all_target_ids)
    cursor.execute(f"DELETE FROM watch_streams WHERE room_id IN ({placeholders})", all_target_ids)
    cursor.execute(f"DELETE FROM pinned_messages WHERE room_id IN ({placeholders})", all_target_ids)
    conn.commit()
    conn.close()

    voice_changed = False
    for tid in all_target_ids:
        if tid in manager.voice_rooms:
            del manager.voice_rooms[tid]
            voice_changed = True
        if tid in manager.screen_shares:
            del manager.screen_shares[tid]
            await manager.broadcast_all({"type": "screen_share_state", "room_id": tid, "share": None})
    if voice_changed:
        await manager.broadcast_voice_rooms()

    await broadcast_rooms_refresh()
    rooms_list = get_rooms_list_db(handle)
    await manager.broadcast_all({"type": "room_deleted", "room_id": room_id})
    return {"ok": True, "rooms": rooms_list}

@app.get("/api/rooms/{room_id}/subchannels")
def get_room_subchannels(room_id: str):
    return {"ok": True, "subchannels": get_room_subchannels_db(room_id)}

@app.post("/api/rooms/{room_id}/subchannels")
async def create_room_subchannel(room_id: str, payload: dict = Body(...)):
    if room_id in DEFAULT_ROOM_IDS:
        return {"ok": False, "error": "Varsayılan odalara alt kanal eklenemez."}
    handle = str(payload.get("handle", "") or "").strip()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    if room.get("room_kind") == "group":
        return {"ok": False, "error": "Grup sohbetlerinde alt kanal oluşturulamaz."}
    owner = (room.get("created_by") or "").strip()
    if not owner or handle.lower() != owner.lower():
        return {"ok": False, "error": "Alt kanalları sadece sunucu kurucusu ekleyebilir."}

    name = str(payload.get("name", "") or "").strip()[:36]
    if len(name) < 2:
        return {"ok": False, "error": "Alt kanal adı en az 2 karakter olmalıdır."}
    channel_type = str(payload.get("channel_type", "text") or "text").strip().lower()
    if channel_type not in SUBCHANNEL_TYPES:
        return {"ok": False, "error": "Geçersiz kanal türü."}

    existing = get_room_subchannels_db(room_id)
    if len(existing) >= 25:
        return {"ok": False, "error": "Bir sunucuda en fazla 25 alt kanal oluşturulabilir."}

    description = str(payload.get("description", "") or "").strip()[:90]
    icon = str(payload.get("icon", "") or "").strip()[:48] or SUBCHANNEL_DEFAULT_ICONS.get(channel_type, "fa-hashtag")
    config = parse_subchannel_config(payload.get("config"))
    if channel_type == "facebook" and not config.get("platform"):
        config["platform"] = "facebook"
    elif channel_type == "netflix" and not config.get("platform"):
        config["platform"] = "netflix"

    next_order = (max((s["sort_order"] for s in existing), default=-1) + 1) if existing else 0
    channel_id = f"ch_{uuid.uuid4().hex[:8]}"

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO room_subchannels (id, parent_room_id, name, channel_type, icon, description, config, sort_order, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (channel_id, room_id, name, channel_type, icon, description, json.dumps(config), next_order, handle))
    conn.commit()
    conn.close()

    updated_list = get_room_subchannels_db(room_id)
    created = next((s for s in updated_list if s["id"] == channel_id), None)
    await manager.broadcast_all({
        "type": "subchannels_updated",
        "parent_room_id": room_id,
        "subchannels": updated_list,
    })
    await broadcast_rooms_refresh()
    return {"ok": True, "subchannel": created, "subchannels": updated_list}

@app.post("/api/rooms/{room_id}/subchannels/{channel_id}")
async def update_room_subchannel(room_id: str, channel_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    if room.get("room_kind") == "group":
        return {"ok": False, "error": "Grup sohbetlerinde alt kanal bulunmaz."}
    owner = (room.get("created_by") or "").strip()
    if not owner or handle.lower() != owner.lower():
        return {"ok": False, "error": "Alt kanalı sadece sunucu kurucusu düzenleyebilir."}

    sub = get_subchannel_db(channel_id)
    if not sub or sub["parent_room_id"] != room_id:
        return {"ok": False, "error": "Alt kanal bulunamadı."}

    new_name = str(payload.get("name", sub["name"]) or sub["name"]).strip()[:36]
    if len(new_name) < 2:
        return {"ok": False, "error": "Alt kanal adı en az 2 karakter olmalıdır."}
    new_desc = str(payload.get("description", sub["description"]) if "description" in payload else sub["description"]).strip()[:90]
    new_icon = str(payload.get("icon", sub["icon"]) or sub["icon"]).strip()[:48]
    if "config" in payload:
        merged_cfg = dict(sub.get("config") or {})
        incoming_cfg = payload.get("config") if isinstance(payload.get("config"), dict) else {}
        if "links" not in incoming_cfg and "links" in merged_cfg:
            incoming_cfg = {**incoming_cfg, "links": merged_cfg["links"]}
        new_config = parse_subchannel_config(incoming_cfg)
    else:
        new_config = sub.get("config") or {}

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE room_subchannels
        SET name = ?, description = ?, icon = ?, config = ?
        WHERE id = ? AND parent_room_id = ?
    """, (new_name, new_desc, new_icon, json.dumps(new_config), channel_id, room_id))
    conn.commit()
    conn.close()

    updated_list = get_room_subchannels_db(room_id)
    updated_ch = next((s for s in updated_list if s["id"] == channel_id), None)
    await manager.broadcast_all({
        "type": "subchannels_updated",
        "parent_room_id": room_id,
        "subchannels": updated_list,
    })
    await broadcast_rooms_refresh()
    return {"ok": True, "subchannel": updated_ch, "subchannels": updated_list}

@app.delete("/api/rooms/{room_id}/subchannels/{channel_id}")
async def delete_room_subchannel(room_id: str, channel_id: str, handle: str = ""):
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    owner = (room.get("created_by") or "").strip()
    if not owner or handle.strip().lower() != owner.lower():
        return {"ok": False, "error": "Alt kanalı sadece sunucu kurucusu silebilir."}

    sub = get_subchannel_db(channel_id)
    if not sub or sub["parent_room_id"] != room_id:
        return {"ok": False, "error": "Alt kanal bulunamadı."}

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM room_subchannels WHERE id = ? AND parent_room_id = ?", (channel_id, room_id))
    cursor.execute("DELETE FROM watch_streams WHERE room_id = ?", (channel_id,))
    cursor.execute("DELETE FROM pinned_messages WHERE room_id = ?", (channel_id,))
    conn.commit()
    conn.close()

    if channel_id in manager.voice_rooms:
        del manager.voice_rooms[channel_id]
        await manager.broadcast_voice_rooms()
    if channel_id in manager.screen_shares:
        del manager.screen_shares[channel_id]
        await manager.broadcast_all({"type": "screen_share_state", "room_id": channel_id, "share": None})

    updated_list = get_room_subchannels_db(room_id)
    await manager.broadcast_all({
        "type": "subchannel_deleted",
        "parent_room_id": room_id,
        "channel_id": channel_id,
    })
    await manager.broadcast_all({
        "type": "subchannels_updated",
        "parent_room_id": room_id,
        "subchannels": updated_list,
    })
    await broadcast_rooms_refresh()
    return {"ok": True, "subchannels": updated_list}

@app.post("/api/rooms/{room_id}/subchannels/{channel_id}/links")
async def manage_subchannel_links(room_id: str, channel_id: str, payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()
    act = str(payload.get("action", "add") or "add").strip().lower()
    room = get_room_full_db(room_id)
    if not room or room["is_direct"]:
        return {"ok": False, "error": "Sunucu bulunamadı."}
    sub = get_subchannel_db(channel_id)
    if not sub or sub["parent_room_id"] != room_id:
        return {"ok": False, "error": "Alt kanal bulunamadı."}

    owner = (room.get("created_by") or "").strip()
    is_owner = bool(owner and handle.lower() == owner.lower())

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT 1 FROM room_members WHERE room_id = ? AND LOWER(handle) = LOWER(?)", (room_id, handle))
    is_member = cursor.fetchone() is not None
    if not is_owner and not is_member and room.get("invite_only"):
        conn.close()
        return {"ok": False, "error": "Bu sunucuda işlem yapma yetkiniz yok."}

    cfg = parse_subchannel_config(sub.get("config"))
    links = list(cfg.get("links") or [])

    if act == "add":
        if not is_owner and not cfg.get("allow_member_links", True):
            conn.close()
            return {"ok": False, "error": "Bu kanalda sadece kurucu bağlantı ekleyebilir."}
        url = sanitize_http_url(payload.get("url", ""), 400)
        if not url:
            conn.close()
            return {"ok": False, "error": "Geçerli bir bağlantı (http/https) girin."}
        title = str(payload.get("title", "") or "").strip()[:80] or url
        note = str(payload.get("note", "") or "").strip()[:160]
        if len(links) >= 40:
            conn.close()
            return {"ok": False, "error": "Bu kanala en fazla 40 bağlantı eklenebilir."}
        links.insert(0, {
            "id": f"lnk_{uuid.uuid4().hex[:8]}",
            "title": title,
            "url": url,
            "note": note,
            "added_by": handle,
        })
    elif act == "remove":
        link_id = str(payload.get("link_id", "") or "").strip()
        target = next((l for l in links if l["id"] == link_id), None)
        if not target:
            conn.close()
            return {"ok": False, "error": "Bağlantı bulunamadı."}
        if not is_owner and (target.get("added_by") or "").lower() != handle.lower():
            conn.close()
            return {"ok": False, "error": "Sadece kendi eklediğiniz bağlantıyı silebilirsiniz."}
        links = [l for l in links if l["id"] != link_id]
    else:
        conn.close()
        return {"ok": False, "error": "Geçersiz işlem."}

    cfg["links"] = links
    cursor.execute("UPDATE room_subchannels SET config = ? WHERE id = ? AND parent_room_id = ?", (json.dumps(cfg), channel_id, room_id))
    conn.commit()
    conn.close()

    updated_list = get_room_subchannels_db(room_id)
    updated_ch = next((s for s in updated_list if s["id"] == channel_id), None)
    await manager.broadcast_all({
        "type": "subchannels_updated",
        "parent_room_id": room_id,
        "subchannels": updated_list,
    })
    await broadcast_rooms_refresh()
    return {"ok": True, "subchannel": updated_ch, "subchannels": updated_list}

@app.get("/api/voice_rooms")
def get_voice_rooms():
    return manager.get_voice_rooms_snapshot()

@app.get("/api/screen_shares")
def get_screen_shares():
    return manager.get_screen_shares_snapshot()

BUILTIN_STICKERS = [
    {"id": "selam", "title": "Selam", "emoji": "👋", "label": "SELAM!", "c1": "#6366f1", "c2": "#4f46e5"},
    {"id": "kahkaha", "title": "Kahkaha", "emoji": "😂", "label": "AHAHAHA!", "c1": "#f59e0b", "c2": "#ea580c"},
    {"id": "gg", "title": "GG", "emoji": "🎮", "label": "GG!", "c1": "#8b5cf6", "c2": "#6d28d9"},
    {"id": "kral", "title": "Kral", "emoji": "👑", "label": "KRAL!", "c1": "#eab308", "c2": "#ca8a04"},
    {"id": "kalp", "title": "Adamsın", "emoji": "❤️", "label": "ADAMSIN", "c1": "#f43f5e", "c2": "#e11d48"},
    {"id": "alkis", "title": "Helal", "emoji": "👏", "label": "HELAL!", "c1": "#10b981", "c2": "#059669"},
    {"id": "saskin", "title": "Şaşkın", "emoji": "🤯", "label": "NE?!", "c1": "#ec4899", "c2": "#db2777"},
    {"id": "sinir", "title": "Yeter", "emoji": "😤", "label": "YETER!", "c1": "#ef4444", "c2": "#b91c1c"},
    {"id": "uyku", "title": "İyi Geceler", "emoji": "😴", "label": "İYİ GECELER", "c1": "#3b82f6", "c2": "#1d4ed8"},
    {"id": "kahve", "title": "Mola", "emoji": "☕", "label": "MOLA", "c1": "#d97706", "c2": "#92400e"},
    {"id": "ok", "title": "Tamamdır", "emoji": "👌", "label": "TAMAMDIR", "c1": "#14b8a6", "c2": "#0f766e"},
    {"id": "bekle", "title": "Geliyorum", "emoji": "🏃", "label": "GELİYORUM", "c1": "#0ea5e9", "c2": "#0284c7"},
    {"id": "ates", "title": "Efsane", "emoji": "🔥", "label": "EFSANE!", "c1": "#f97316", "c2": "#dc2626"},
    {"id": "parti", "title": "Kutlama", "emoji": "🥳", "label": "KUTLAMA!", "c1": "#a855f7", "c2": "#ec4899"},
    {"id": "uzgun", "title": "Üzdün", "emoji": "🥺", "label": "ÜZDÜN", "c1": "#64748b", "c2": "#475569"},
    {"id": "hayir", "title": "Yok Artık", "emoji": "🙅", "label": "YOK ARTIK", "c1": "#be123c", "c2": "#881337"},
]
BUILTIN_STICKER_MAP = {s["id"]: s for s in BUILTIN_STICKERS}

def render_builtin_sticker_svg(sticker_id: str) -> Optional[str]:
    item = BUILTIN_STICKER_MAP.get(sticker_id)
    if not item:
        return None
    label = item["label"]
    emoji = item["emoji"]
    c1 = item["c1"]
    c2 = item["c2"]
    font_size = 24 if len(label) <= 7 else (20 if len(label) <= 9 else 17)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="220" height="220">
  <defs>
    <linearGradient id="g_{sticker_id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c1}"/>
      <stop offset="100%" stop-color="{c2}"/>
    </linearGradient>
    <filter id="sh_{sticker_id}" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.35"/>
    </filter>
  </defs>
  <g filter="url(#sh_{sticker_id})">
    <circle cx="110" cy="100" r="80" fill="url(#g_{sticker_id})" stroke="#ffffff" stroke-width="7"/>
    <circle cx="110" cy="100" r="70" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="110" y="114" text-anchor="middle" font-size="68" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">{emoji}</text>
    <rect x="22" y="150" width="176" height="44" rx="22" fill="#111827" stroke="#ffffff" stroke-width="5"/>
    <text x="110" y="179" text-anchor="middle" fill="#ffffff" font-size="{font_size}" font-weight="900" font-family="Segoe UI, Arial, sans-serif" letter-spacing="0.6">{label}</text>
  </g>
</svg>'''

def get_user_media_favorites_db(handle: str) -> list:
    clean_h = (handle or "").strip()
    if not clean_h:
        return []
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, kind, url, title
        FROM user_media_favorites
        WHERE LOWER(owner_handle) = LOWER(?)
        ORDER BY created_at DESC, rowid DESC
    """, (clean_h,))
    rows = [{"id": r["id"], "kind": r["kind"], "url": r["url"], "title": r["title"] or ""} for r in cursor.fetchall()]
    conn.close()
    return rows

@app.get("/api/stickers/pack/{sticker_id}.svg")
def get_builtin_sticker_svg(sticker_id: str):
    svg = render_builtin_sticker_svg(sticker_id)
    if not svg:
        return JSONResponse({"error": "Sticker not found"}, status_code=404)
    return Response(content=svg, media_type="image/svg+xml", headers={"Cache-Control": "public, max-age=86400"})

@app.get("/api/stickers")
def list_stickers(handle: str = ""):
    builtin = [
        {"id": s["id"], "title": s["title"], "url": f"/api/stickers/pack/{s['id']}.svg", "is_custom": False}
        for s in BUILTIN_STICKERS
    ]
    custom = []
    clean_h = (handle or "").strip()
    if clean_h:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, title, image_url
            FROM user_stickers
            WHERE LOWER(owner_handle) = LOWER(?)
            ORDER BY created_at DESC, rowid DESC
        """, (clean_h,))
        custom = [
            {"id": r["id"], "title": r["title"] or "Sticker", "url": r["image_url"], "is_custom": True}
            for r in cursor.fetchall()
        ]
        conn.close()
    return {"ok": True, "builtin": builtin, "custom": custom}

@app.post("/api/stickers/upload")
async def upload_custom_sticker(
    file: UploadFile = File(...),
    handle: str = Form(...),
    title: str = Form("Özel Sticker")
):
    clean_h = (handle or "").strip()[:60]
    if not clean_h:
        return JSONResponse({"ok": False, "error": "Kullanıcı bilgisi gerekli."}, status_code=400)
    content_type = (file.content_type or "").lower()
    if not content_type.startswith("image/"):
        return JSONResponse({"ok": False, "error": "Lütfen PNG, WebP, JPG veya GIF seçin."}, status_code=400)
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        return JSONResponse({"ok": False, "error": "Sticker boyutu en fazla 5 MB olabilir."}, status_code=400)
    raw_ext = os.path.splitext(file.filename or ".png")[1].lower()
    ext = raw_ext if raw_ext in (".webp", ".png", ".gif", ".jpg", ".jpeg") else ".png"
    sticker_id = f"stk_{uuid.uuid4().hex[:10]}"
    unique_name = f"sticker_{uuid.uuid4().hex[:10]}{ext}"
    dest_path = os.path.join(UPLOADS_DIR, unique_name)
    with open(dest_path, "wb") as buffer:
        buffer.write(content)
    image_url = f"/uploads/{unique_name}"
    clean_title = (title or "Özel Sticker").strip()[:40] or "Özel Sticker"

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO user_stickers (id, owner_handle, title, image_url)
        VALUES (?, ?, ?, ?)
    """, (sticker_id, clean_h, clean_title, image_url))
    conn.commit()
    conn.close()
    return {"ok": True, "sticker": {"id": sticker_id, "title": clean_title, "url": image_url, "is_custom": True}}

@app.delete("/api/stickers/{sticker_id}")
def delete_custom_sticker(sticker_id: str, handle: str = ""):
    clean_h = (handle or "").strip()
    if not clean_h:
        return {"ok": False, "error": "Kullanıcı bilgisi gerekli."}
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT image_url FROM user_stickers WHERE id = ? AND LOWER(owner_handle) = LOWER(?)", (sticker_id, clean_h))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return {"ok": False, "error": "Sticker bulunamadı."}
    img_url = row["image_url"] or ""
    cursor.execute("DELETE FROM user_stickers WHERE id = ? AND LOWER(owner_handle) = LOWER(?)", (sticker_id, clean_h))
    cursor.execute("DELETE FROM user_media_favorites WHERE LOWER(owner_handle) = LOWER(?) AND kind = 'sticker' AND url = ?", (clean_h, img_url))
    conn.commit()
    conn.close()
    if img_url.startswith("/uploads/"):
        disk_path = os.path.join(UPLOADS_DIR, os.path.basename(img_url))
        if os.path.exists(disk_path):
            try:
                os.remove(disk_path)
            except Exception:
                pass
    return {"ok": True}

@app.get("/api/favorites/media")
def get_media_favorites(handle: str = ""):
    return {"ok": True, "favorites": get_user_media_favorites_db(handle)}

@app.post("/api/favorites/media/toggle")
def toggle_media_favorite(payload: dict = Body(...)):
    handle = str(payload.get("handle", "") or "").strip()[:60]
    kind = str(payload.get("kind", "") or "").strip().lower()
    url = str(payload.get("url", "") or "").strip()[:500]
    title = str(payload.get("title", "") or "").strip()[:60]
    if not handle:
        return {"ok": False, "error": "Kullanıcı bilgisi gerekli."}
    if kind not in ("sticker", "gif"):
        return {"ok": False, "error": "Geçersiz medya türü."}
    if not (url.startswith("/uploads/") or url.startswith("/api/stickers/pack/") or url.startswith("https://") or url.startswith("http://")):
        return {"ok": False, "error": "Geçersiz medya bağlantısı."}

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id FROM user_media_favorites
        WHERE LOWER(owner_handle) = LOWER(?) AND kind = ? AND url = ?
    """, (handle, kind, url))
    existing = cursor.fetchone()
    if existing:
        cursor.execute("DELETE FROM user_media_favorites WHERE id = ?", (existing[0],))
        favorited = False
    else:
        fav_id = f"fav_{uuid.uuid4().hex[:10]}"
        cursor.execute("""
            INSERT OR IGNORE INTO user_media_favorites (id, owner_handle, kind, url, title)
            VALUES (?, ?, ?, ?, ?)
        """, (fav_id, handle, kind, url, title or ("Sticker" if kind == "sticker" else "GIF")))
        favorited = True
    conn.commit()
    conn.close()
    return {"ok": True, "favorited": favorited, "favorites": get_user_media_favorites_db(handle)}

@app.get("/api/gifs/search")
def search_gifs(q: str = "", category: str = ""):
    query = (q or "").strip().lower()
    cat = (category or "").strip().lower()

    giphy_key = os.environ.get("GIPHY_API_KEY", "").strip()
    if giphy_key:
        try:
            import urllib.request
            import urllib.parse
            cat_query_map = {
                "kahkaha": "laugh funny lol",
                "alkis": "applause clap bravo",
                "dans": "dance party celebration",
                "kedi": "funny cute cat",
                "saskin": "shocked surprised wow",
                "ask": "love heart hug",
                "oyun": "gaming gamer win gg",
            }
            if query:
                api_url = f"https://api.giphy.com/v1/gifs/search?api_key={urllib.parse.quote(giphy_key)}&q={urllib.parse.quote(query)}&limit=36&rating=pg-13"
            elif cat and cat != "populer":
                cat_q = cat_query_map.get(cat, cat)
                api_url = f"https://api.giphy.com/v1/gifs/search?api_key={urllib.parse.quote(giphy_key)}&q={urllib.parse.quote(cat_q)}&limit=36&rating=pg-13"
            else:
                api_url = f"https://api.giphy.com/v1/gifs/trending?api_key={urllib.parse.quote(giphy_key)}&limit=36&rating=pg-13"

            req = urllib.request.Request(api_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=4) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            items = []
            for g in data.get("data", []):
                url = g.get("images", {}).get("fixed_height", {}).get("url") or g.get("images", {}).get("original", {}).get("url")
                if url:
                    items.append({"id": g.get("id", ""), "title": g.get("title", "GIF"), "category": cat or "search", "url": url})
            if items:
                return {"ok": True, "gifs": items}
        except Exception:
            pass

    results = []
    for g in CURATED_GIFS:
        if query:
            hay = f"{g['title']} {g['category']} {g['tags']}".lower()
            if query in hay:
                results.append(g)
        elif cat and cat != "populer":
            if g["category"] == cat:
                results.append(g)
        else:
            results.append(g)
    return {"ok": True, "gifs": results}

@app.get("/api/twitch/status")
def twitch_oauth_status():
    cid = os.environ.get("TWITCH_CLIENT_ID", "").strip()
    csec = os.environ.get("TWITCH_CLIENT_SECRET", "").strip()
    return {"oauth_enabled": bool(cid and csec)}

@app.get("/api/friends")
def api_get_friends(handle: str = ""):
    return get_friends_state_db(handle)

@app.post("/api/friends/request")
async def api_send_friend_request(payload: dict):
    from_h = str(payload.get("from_handle", "") or "").strip()
    to_h = str(payload.get("to_handle", "") or "").strip()
    res = send_friend_request_db(from_h, to_h)
    if res.get("ok"):
        await manager.send_to_user(to_h, {
            "type": "friends_updated",
            "event": "accepted" if res.get("auto_accepted") else "incoming_request",
            "from_handle": from_h,
            "to_handle": to_h,
        })
        await manager.send_to_user(from_h, {
            "type": "friends_updated",
            "event": "accepted" if res.get("auto_accepted") else "request_sent",
            "from_handle": from_h,
            "to_handle": to_h,
        })
    return res

@app.post("/api/friends/respond")
async def api_respond_friend_request(payload: dict):
    req_id = str(payload.get("request_id", "") or "").strip()
    actor_h = str(payload.get("handle", "") or "").strip()
    accept = bool(payload.get("accept", False))
    res = respond_friend_request_db(req_id, actor_h, accept)
    if res.get("ok"):
        ev_name = "accepted" if accept else "declined"
        await manager.send_to_user(res["from_handle"], {
            "type": "friends_updated",
            "event": ev_name,
            "from_handle": res["from_handle"],
            "to_handle": res["to_handle"],
        })
        await manager.send_to_user(res["to_handle"], {
            "type": "friends_updated",
            "event": ev_name,
            "from_handle": res["from_handle"],
            "to_handle": res["to_handle"],
        })
    return res

@app.post("/api/friends/remove")
async def api_remove_friend(payload: dict):
    user_h = str(payload.get("handle", "") or "").strip()
    other_h = str(payload.get("friend_handle", "") or "").strip()
    res = remove_friend_db(user_h, other_h)
    await manager.send_to_user(user_h, {"type": "friends_updated", "event": "removed"})
    await manager.send_to_user(other_h, {"type": "friends_updated", "event": "removed"})
    return res

@app.get("/api/profiles")
def get_profiles():
    return get_all_profiles_map()

@app.post("/api/rooms/avatar")
async def upload_room_avatar(file: UploadFile = File(...)):
    content_type = (file.content_type or "").lower()
    if not content_type.startswith("image/"):
        return JSONResponse({"ok": False, "error": "Lütfen geçerli bir resim dosyası seçin."}, status_code=400)
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        return JSONResponse({"ok": False, "error": "Fotoğraf boyutu en fazla 5 MB olabilir."}, status_code=400)
    raw_ext = os.path.splitext(file.filename or ".png")[1].lower()
    ext = raw_ext if raw_ext in (".png", ".jpg", ".jpeg", ".webp", ".gif") else ".png"
    unique_name = f"room_avatar_{uuid.uuid4().hex[:10]}{ext}"
    dest_path = os.path.join(UPLOADS_DIR, unique_name)
    with open(dest_path, "wb") as buffer:
        buffer.write(content)
    return {"ok": True, "avatar_url": f"/uploads/{unique_name}"}

@app.post("/api/profile/avatar")
async def upload_profile_avatar(
    file: UploadFile = File(...),
    handle: str = Form(...)
):
    content_type = file.content_type or ""
    if not content_type.startswith("image/"):
        return JSONResponse({"error": "Lütfen geçerli bir resim dosyası seçin."}, status_code=400)
    ext = os.path.splitext(file.filename or ".png")[1] or ".png"
    unique_name = f"avatar_{uuid.uuid4().hex[:10]}{ext}"
    dest_path = os.path.join(UPLOADS_DIR, unique_name)

    with open(dest_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    avatar_url = f"/uploads/{unique_name}"
    profile = upsert_profile_db(handle, avatar_url=avatar_url)
    manager.update_user_profile_in_memory(handle, profile)
    await manager.broadcast_user_list()
    await manager.broadcast_all({
        "type": "profile_updated",
        "handle": handle,
        "profile": profile
    })
    return {"avatar_url": avatar_url, "profile": profile}

@app.get("/api/spotify/resolve")
def resolve_spotify_track(url: str = ""):
    clean_url = (url or "").strip()
    if not clean_url or not (clean_url.startswith("https://open.spotify.com/") or clean_url.startswith("http://open.spotify.com/")):
        return {"ok": False, "error": "Geçerli bir Spotify linki girin (open.spotify.com/...)."}
    try:
        import urllib.request
        import urllib.parse
        oembed_url = f"https://open.spotify.com/oembed?url={urllib.parse.quote(clean_url, safe='')}"
        req = urllib.request.Request(oembed_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        raw_title = str(data.get("title", "") or "").strip()
        raw_artist = str(data.get("author_name", "") or "").strip()
        thumb = str(data.get("thumbnail_url", "") or "").strip()
        if not raw_artist and " - " in raw_title:
            parts = raw_title.split(" - ", 1)
            raw_title = parts[0].strip()
            raw_artist = parts[1].strip()
        if not raw_title:
            return {"ok": False, "error": "Spotify bilgisi otomatik alınamadı, şarkı adını elle yazabilirsiniz."}
        return {
            "ok": True,
            "title": raw_title[:120],
            "artist": raw_artist[:100],
            "url": clean_url[:300],
            "thumbnail": thumb[:300],
        }
    except Exception:
        return {"ok": False, "error": "Spotify bilgisi otomatik alınamadı, şarkı adını elle yazabilirsiniz."}

@app.get("/api/youtube/resolve")
def resolve_youtube_video(url: str = ""):
    clean_url = (url or "").strip()
    lower_url = clean_url.lower()
    allowed_prefixes = (
        "https://www.youtube.com/",
        "http://www.youtube.com/",
        "https://youtube.com/",
        "http://youtube.com/",
        "https://youtu.be/",
        "http://youtu.be/",
        "https://m.youtube.com/",
        "https://music.youtube.com/",
    )
    if not clean_url or not any(lower_url.startswith(p) for p in allowed_prefixes):
        return {"ok": False, "error": "Geçerli bir YouTube linki girin (youtube.com/... veya youtu.be/...)."}
    try:
        import urllib.request
        import urllib.parse
        oembed_url = f"https://www.youtube.com/oembed?url={urllib.parse.quote(clean_url, safe='')}&format=json"
        req = urllib.request.Request(oembed_url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        raw_title = str(data.get("title", "") or "").strip()
        raw_channel = str(data.get("author_name", "") or "").strip()
        thumb = str(data.get("thumbnail_url", "") or "").strip()
        if not raw_title:
            return {"ok": False, "error": "YouTube video bilgisi otomatik alınamadı, video adını elle yazabilirsiniz."}
        return {
            "ok": True,
            "title": raw_title[:120],
            "channel": raw_channel[:100],
            "url": clean_url[:300],
            "thumbnail": thumb[:300],
        }
    except Exception:
        return {"ok": False, "error": "YouTube video bilgisi otomatik alınamadı, video adını elle yazabilirsiniz."}

@app.get("/api/youtube/search")
def search_youtube_videos(q: str = ""):
    query = (q or "").strip() or "türkiye popüler müzik oyun"
    try:
        import re
        import urllib.request
        import urllib.parse
        search_url = f"https://www.youtube.com/results?search_query={urllib.parse.quote(query)}"
        req = urllib.request.Request(search_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            html = resp.read().decode("utf-8", errors="ignore")
        seen = set()
        videos = []
        # Match videoRenderer blocks for id and title text
        for m in re.finditer(r'"videoId":"([a-zA-Z0-9_-]{11})".*?"title":\{"runs":\[\{"text":"(.*?)"\}\]', html):
            vid = m.group(1)
            raw_title = m.group(2).encode("utf-8").decode("unicode_escape", errors="ignore")
            if vid in seen:
                continue
            seen.add(vid)
            videos.append({
                "video_id": vid,
                "title": raw_title[:100],
                "thumbnail": f"https://i.ytimg.com/vi/{vid}/mqdefault.jpg",
                "url": f"https://www.youtube.com/watch?v={vid}",
            })
            if len(videos) >= 8:
                break
        return {"ok": True, "videos": videos}
    except Exception:
        return {"ok": False, "videos": [], "error": "YouTube araması şu an yapılamadı."}

@app.get("/api/room_state")
@app.get("/api/room_state/{room_id}")
def get_room_state(room_id: str = "genel"):
    return get_room_state_db(room_id)

@app.get("/api/ice")
def get_ice_servers():
    """WebRTC ICE sunucularini dondurur. TURN bilgileri ortam degiskenlerinden okunur."""
    servers = [
        {"urls": "stun:stun.l.google.com:19302"},
        {"urls": "stun:stun1.l.google.com:19302"},
    ]

    # 1) Metered.ca ucretsiz hesap: METERED_DOMAIN + METERED_API_KEY
    domain = os.environ.get("METERED_DOMAIN", "").strip()
    api_key = os.environ.get("METERED_API_KEY", "").strip()
    if domain and api_key:
        try:
            import urllib.request
            url = f"https://{domain}/api/v1/turn/credentials?apiKey={api_key}"
            with urllib.request.urlopen(url, timeout=6) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            if isinstance(data, list) and data:
                return {"iceServers": servers + data, "turn": True}
        except Exception as e:
            print("Metered TURN alinamadi:", e)

    # 2) Manuel TURN: TURN_URLS (virgulle ayrilmis) + TURN_USERNAME + TURN_CREDENTIAL
    turn_urls = os.environ.get("TURN_URLS", "").strip()
    if turn_urls:
        servers.append({
            "urls": [u.strip() for u in turn_urls.split(",") if u.strip()],
            "username": os.environ.get("TURN_USERNAME", ""),
            "credential": os.environ.get("TURN_CREDENTIAL", ""),
        })
        return {"iceServers": servers, "turn": True}

    # 3) Yedek: herkese acik OpenRelay (garanti degil)
    servers += [
        {"urls": "turn:openrelay.metered.ca:80", "username": "openrelayproject", "credential": "openrelayproject"},
        {"urls": "turn:openrelay.metered.ca:443", "username": "openrelayproject", "credential": "openrelayproject"},
        {"urls": "turns:openrelay.metered.ca:443", "username": "openrelayproject", "credential": "openrelayproject"},
    ]
    return {"iceServers": servers, "turn": False}

def compute_msg_status(room_id: str, handle: str, username: str, websocket: WebSocket) -> str:
    if room_id.startswith("dm_"):
        parts = room_id.split("__")
        if len(parts) == 2:
            u1 = parts[0].replace("dm_", "")
            u2 = parts[1]
            other_target = u2 if (u1.lower() == handle.lower() or u1.lower() == username.lower()) else u1
            target_clean = other_target.lower().strip()
            matched_sockets = [
                ws for ws, inf in manager.user_info.items()
                if target_clean in (inf["handle"].lower(), inf["username"].lower(), f"#{inf['tag']}".lower())
            ]
            if matched_sockets:
                in_room = any(manager.socket_rooms.get(s) == room_id for s in matched_sockets)
                return "read" if in_room else "delivered"
            return "sent"
    active_sockets_in_room = manager.room_connections.get(room_id, set())
    other_sockets_in_room = [s for s in active_sockets_in_room if s != websocket]
    other_online_sockets = [s for s in manager.user_info.keys() if s != websocket]
    if other_sockets_in_room:
        return "read"
    elif other_online_sockets:
        return "delivered"
    return "sent"

def build_initial_game_state(game_type: str, handle: str, payload: dict) -> Optional[dict]:
    opponent = str(payload.get("opponent", "") or "").strip()[:60]
    has_challenge = bool(opponent and opponent.lower() != handle.lower())
    invite_meta = {}
    if has_challenge:
        invite_meta = {
            "challenger": handle,
            "opponent": opponent,
            "players": [handle, opponent],
            "invite_status": "pending",
        }

    if game_type == "xox":
        return {
            "game_type": "xox",
            "player_x": handle,
            "player_o": opponent if has_challenge else None,
            "board": ["", "", "", "", "", "", "", "", ""],
            "turn": "X",
            "status": "playing",
            "winner": None,
            "win_line": None,
            "round": 1,
            "scores": {},
            **invite_meta,
        }
    elif game_type == "rps":
        return {
            "game_type": "rps",
            "creator": handle,
            "picks": {},
            "picked_users": [],
            "revealed": False,
            "revealed_picks": {},
            "round": 1,
            "scores": {},
            "last_result": "",
            **invite_meta,
        }
    elif game_type == "word":
        mode = payload.get("mode", "random")
        raw_word = tr_upper(payload.get("word", ""))
        custom_word = "".join(ch for ch in raw_word if ch.isalpha() or ch == " ").strip()
        custom_hint = str(payload.get("hint", "")).strip()
        if mode == "custom" and len(custom_word.replace(" ", "")) >= 2:
            secret_word = " ".join(custom_word.split())[:24]
            hint = custom_hint[:60] or "Özel Kelime"
        else:
            secret_word, hint = random.choice(WORD_BANK)
            mode = "random"
        return {
            "game_type": "word",
            "mode": mode,
            "creator": handle,
            "secret_word": secret_word,
            "hint": hint,
            "guessed_letters": [],
            "wrong_letters": [],
            "max_wrong": 6,
            "status": "playing",
            "winner": None,
            "scores": {},
            **invite_meta,
        }
    return None

def apply_game_action(extra: dict, handle: str, payload: dict) -> tuple[bool, Optional[str]]:
    """Oyun hamlesini uygular. (degisti_mi, hata_mesaji) dondurur."""
    gtype = extra.get("game_type")
    action_type = payload.get("action_type", "")
    game_labels = {"xox": "XOX", "rps": "Taş-Kağıt-Makas", "word": "Kelime Oyunu"}
    game_label = game_labels.get(gtype, "Mini Oyun")

    if action_type == "accept_invite":
        if extra.get("invite_status") != "pending":
            return False, "Bu oyun daveti artık beklemede değil."
        opp = (extra.get("opponent") or "").strip()
        chal = (extra.get("challenger") or "").strip()
        if not opp or handle.lower() != opp.lower():
            return False, "Bu daveti sadece davet edilen kişi kabul edebilir."
        extra["invite_status"] = "accepted"
        chal_name = chal.split("#")[0] if chal else "Oyuncu 1"
        opp_name = opp.split("#")[0]
        extra["_notice"] = f"✅ {opp_name} oyun davetini kabul etti! {chal_name} ve {opp_name} şimdi {game_label} oynuyor."
        return True, None

    if action_type == "decline_invite":
        if extra.get("invite_status") != "pending":
            return False, "Bu oyun daveti artık beklemede değil."
        opp = (extra.get("opponent") or "").strip()
        chal = (extra.get("challenger") or "").strip()
        is_opp = bool(opp and handle.lower() == opp.lower())
        is_chal = bool(chal and handle.lower() == chal.lower())
        if not (is_opp or is_chal):
            return False, "Bu davete sadece davet edilen kişi yanıt verebilir."
        extra["invite_status"] = "declined"
        extra["status"] = "declined"
        chal_name = chal.split("#")[0] if chal else "Oyuncu 1"
        opp_name = opp.split("#")[0] if opp else "Oyuncu 2"
        if is_opp:
            extra["_notice"] = f"❌ {opp_name}, {chal_name} tarafından gönderilen {game_label} davetini reddetti."
        else:
            extra["_notice"] = f"❌ {chal_name} gönderdiği {game_label} davetini iptal etti."
        return True, None

    if extra.get("invite_status") == "pending":
        opp_name = (extra.get("opponent") or "").split("#")[0] or "rakip"
        return False, f"Oyun henüz başlamadı — {opp_name} kabul etmeli."

    if extra.get("invite_status") == "declined":
        return False, "Bu oyun daveti reddedildi."

    players = extra.get("players") or []
    if isinstance(players, list) and len(players) >= 2:
        if handle.lower() not in [str(p).lower() for p in players]:
            p_names = " ve ".join(str(p).split("#")[0] for p in players[:2])
            return False, f"Bu oyun sadece {p_names} arasında oynanıyor!"

    if gtype == "xox":
        if action_type == "rematch":
            old_x = extra.get("player_x")
            old_o = extra.get("player_o")
            if old_x and old_o:
                extra["player_x"] = old_o
                extra["player_o"] = old_x
            extra["board"] = ["", "", "", "", "", "", "", "", ""]
            extra["turn"] = "X"
            extra["status"] = "playing"
            extra["winner"] = None
            extra["win_line"] = None
            extra["round"] = extra.get("round", 1) + 1
            return True, None

        if extra.get("status") != "playing":
            return False, "Oyun bitti, Tekrar Oyna butonuna bas!"

        idx = payload.get("index")
        if not isinstance(idx, int) or idx < 0 or idx > 8:
            return False, "Geçersiz kare."
        board = extra.get("board", [""] * 9)
        if board[idx] != "":
            return False, "Bu kare dolu!"

        turn = extra.get("turn", "X")
        px = extra.get("player_x")
        po = extra.get("player_o")

        if turn == "X":
            if handle.lower() != (px or "").lower():
                return False, "Sıra X oyuncusunda!"
            mark = "X"
        else:
            if po is None:
                if handle.lower() == (px or "").lower():
                    return False, "İkinci oyuncunun katılması bekleniyor!"
                po = handle
                extra["player_o"] = po
            if handle.lower() != (po or "").lower():
                return False, "Sıra O oyuncusunda!"
            mark = "O"

        board[idx] = mark
        extra["board"] = board

        win_lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ]
        won_line = None
        for line in win_lines:
            a, b, c = line
            if board[a] and board[a] == board[b] == board[c]:
                won_line = line
                break

        scores = extra.setdefault("scores", {})
        if won_line:
            extra["status"] = "win"
            extra["winner"] = handle
            extra["win_line"] = won_line
            scores[handle] = scores.get(handle, 0) + 1
        elif all(cell != "" for cell in board):
            extra["status"] = "draw"
            extra["winner"] = None
        else:
            extra["turn"] = "O" if turn == "X" else "X"
        return True, None

    elif gtype == "rps":
        if action_type == "next_round":
            extra["picks"] = {}
            extra["picked_users"] = []
            extra["revealed"] = False
            extra["revealed_picks"] = {}
            extra["last_result"] = ""
            extra["round"] = extra.get("round", 1) + 1
            return True, None

        if extra.get("revealed"):
            return False, "Bu el bitti! Yeni el başlat."

        choice = payload.get("choice")
        if choice not in ("rock", "paper", "scissors"):
            return False, "Geçersiz seçim."

        picks = extra.setdefault("picks", {})
        existing_pick_key = next((k for k in picks if str(k).lower() == handle.lower()), None)
        if len(picks) >= 2 and existing_pick_key is None:
            return False, "Bu el için iki oyuncu zaten seçim yaptı!"

        picks[existing_pick_key or handle] = choice
        extra["picked_users"] = list(picks.keys())

        if len(picks) >= 2:
            p1, p2 = list(picks.keys())[:2]
            c1, c2 = picks[p1], picks[p2]
            extra["revealed"] = True
            extra["revealed_picks"] = {p1: c1, p2: c2}
            scores = extra.setdefault("scores", {})
            beats = {"rock": "scissors", "scissors": "paper", "paper": "rock"}
            if c1 == c2:
                extra["last_result"] = "🤝 Berabere!"
            elif beats[c1] == c2:
                extra["last_result"] = f"🏆 {p1.split('#')[0]} kazandı!"
                scores[p1] = scores.get(p1, 0) + 1
            else:
                extra["last_result"] = f"🏆 {p2.split('#')[0]} kazandı!"
                scores[p2] = scores.get(p2, 0) + 1
        return True, None

    elif gtype == "word":
        if action_type == "new_word":
            secret_word, hint = random.choice(WORD_BANK)
            extra["mode"] = "random"
            extra["secret_word"] = secret_word
            extra["hint"] = hint
            extra["guessed_letters"] = []
            extra["wrong_letters"] = []
            extra["status"] = "playing"
            extra["winner"] = None
            return True, None

        if extra.get("status") != "playing":
            return False, "Oyun bitti! Yeni Kelime başlatabilirsin."

        if extra.get("mode") == "custom" and handle.lower() == (extra.get("creator") or "").lower():
            return False, "Kendi yazdığın gizli kelimeyi tahmin edemezsin!"

        secret = extra.get("secret_word", "")
        guessed = extra.setdefault("guessed_letters", [])
        wrong = extra.setdefault("wrong_letters", [])
        scores = extra.setdefault("scores", {})

        if action_type == "guess_word":
            guess_w = tr_upper(payload.get("word", ""))
            if not guess_w:
                return False, "Bir kelime yaz."
            if guess_w == secret:
                for ch in secret:
                    if ch != " " and ch not in guessed:
                        guessed.append(ch)
                scores[handle] = scores.get(handle, 0) + 30
                extra["status"] = "won"
                extra["winner"] = handle
            else:
                wrong_mark = f"WORD:{guess_w}"
                if len(wrong) < extra.get("max_wrong", 6):
                    wrong.append(wrong_mark)
                if len(wrong) >= extra.get("max_wrong", 6):
                    extra["status"] = "lost"
            return True, None

        letter = tr_upper(payload.get("letter", ""))
        if not letter or len(letter) != 1 or not letter.isalpha():
            return False, "Geçersiz harf."
        if letter in guessed or letter in wrong:
            return False, "Bu harf zaten denendi!"

        if letter in secret:
            guessed.append(letter)
            count = secret.count(letter)
            scores[handle] = scores.get(handle, 0) + (10 * count)
            if all(ch == " " or ch in guessed for ch in secret):
                extra["status"] = "won"
                extra["winner"] = handle
        else:
            wrong.append(letter)
            if len(wrong) >= extra.get("max_wrong", 6):
                extra["status"] = "lost"
        return True, None

    return False, "Bilinmeyen oyun."

BLOCKED_UPLOAD_EXTS = {
    ".html", ".htm", ".xhtml", ".svg", ".js", ".mjs", ".cjs",
    ".php", ".exe", ".bat", ".cmd", ".ps1", ".sh", ".vbs", ".msi", ".scr",
}

@app.get("/api/messages")
@app.get("/api/messages/{room_id}")
def get_messages(room_id: str = "genel", limit: int = 200):
    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM (
            SELECT * FROM messages
            WHERE room_id = ?
            ORDER BY timestamp DESC
            LIMIT ?
        ) ORDER BY timestamp ASC
    """, (room_id, limit))
    messages = [format_message_row(dict(row)) for row in cursor.fetchall()]
    conn.close()
    return messages

@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    room_id: str = Form("genel"),
    sender: str = Form("Anonim"),
    caption: str = Form("")
):
    safe_name = os.path.basename(file.filename or "dosya")[:180] or "dosya"
    ext = os.path.splitext(safe_name)[1].lower()
    if ext in BLOCKED_UPLOAD_EXTS:
        return JSONResponse(status_code=400, content={"error": "Güvenlik nedeniyle bu dosya türü yüklenemez."})
    unique_name = f"{uuid.uuid4().hex[:12]}{ext}"
    dest_path = os.path.join(UPLOADS_DIR, unique_name)

    content = await file.read()
    if len(content) > 50 * 1024 * 1024:
        return JSONResponse(status_code=413, content={"error": "Dosya boyutu en fazla 50 MB olabilir."})

    with open(dest_path, "wb") as buffer:
        buffer.write(content)
        
    size_bytes = len(content)
    if size_bytes < 1024:
        size_str = f"{size_bytes} B"
    elif size_bytes < 1024 * 1024:
        size_str = f"{size_bytes / 1024:.1f} KB"
    else:
        size_str = f"{size_bytes / (1024*1024):.1f} MB"

    file_url = f"/uploads/{unique_name}"
    content_type = file.content_type or ""
    
    if content_type.startswith("image/"):
        msg_type = "image"
    elif content_type.startswith("audio/"):
        msg_type = "audio"
    elif content_type.startswith("video/"):
        msg_type = "video"
    else:
        msg_type = "file"

    msg_id = uuid.uuid4().hex[:10]
    now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    conn = sqlite3.connect(DB_PATH, timeout=15.0)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO messages 
        (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (msg_id, room_id, sender, caption, msg_type, file_url, safe_name, size_str, None, None, None, now_iso, "{}", "delivered", 0, 0, "{}"))
    conn.commit()
    conn.close()

    out_msg = {
        "type": "new_message",
        "id": msg_id,
        "room_id": room_id,
        "sender": sender,
        "content": caption,
        "msg_type": msg_type,
        "file_url": file_url,
        "file_name": safe_name,
        "file_size": size_str,
        "reply_to_id": None,
        "reply_to_text": None,
        "reply_to_sender": None,
        "timestamp": now_iso,
        "reactions": {},
        "status": "delivered",
        "edited": False,
        "deleted": False,
        "extra_data": {}
    }
    await manager.broadcast_to_room(room_id, out_msg)

    return {
        "url": file_url,
        "name": safe_name,
        "size": size_str,
        "type": file.content_type
    }

# ----------------- WebSocket -----------------
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    query_params = dict(websocket.query_params)
    username = query_params.get("username", "Anonim").strip()
    tag = query_params.get("tag", "").strip()
    if not tag:
        tag = str(random.randint(1000, 9999))
    handle = f"{username}#{tag}"
    init_status = query_params.get("status", "").strip()
    init_color = query_params.get("color", "").strip()

    await manager.connect(websocket, username, tag, handle, status_text=init_status, color=init_color)

    try:
        while True:
            data = await websocket.receive_text()
            payload = json.loads(data)
            action = payload.get("action")

            if action == "ping":
                await websocket.send_text('{"type":"pong"}')
                continue

            if action == "join_room":
                room_id = payload.get("room_id")
                await manager.join_room(websocket, room_id)

                # Okundu yap
                conn = sqlite3.connect(DB_PATH)
                cursor = conn.cursor()
                cursor.execute("""
                    UPDATE messages 
                    SET status = 'read' 
                    WHERE room_id = ? AND sender != ? AND sender != ? AND status != 'read'
                """, (room_id, handle, username))
                updated_count = cursor.rowcount
                conn.commit()
                conn.close()

                if updated_count > 0:
                    await manager.broadcast_to_room(room_id, {
                        "type": "messages_read",
                        "room_id": room_id,
                        "reader": handle
                    })

            elif action == "read_messages":
                room_id = payload.get("room_id")
                conn = sqlite3.connect(DB_PATH)
                cursor = conn.cursor()
                cursor.execute("""
                    UPDATE messages 
                    SET status = 'read' 
                    WHERE room_id = ? AND sender != ? AND sender != ? AND status != 'read'
                """, (room_id, handle, username))
                updated_count = cursor.rowcount
                conn.commit()
                conn.close()

                if updated_count > 0:
                    await manager.broadcast_to_room(room_id, {
                        "type": "messages_read",
                        "room_id": room_id,
                        "reader": handle
                    })

            elif action == "update_profile":
                new_status = payload.get("status_text")
                new_color = payload.get("color")
                new_avatar = payload.get("avatar_url")
                new_spotify = payload.get("spotify_track") if "spotify_track" in payload else None
                new_youtube = payload.get("youtube_track") if "youtube_track" in payload else None
                new_twitch = payload.get("twitch_track") if "twitch_track" in payload else None
                profile = upsert_profile_db(
                    handle,
                    username=username,
                    tag=tag,
                    avatar_url=new_avatar,
                    status_text=new_status,
                    color=new_color,
                    spotify_track=new_spotify,
                    youtube_track=new_youtube,
                    twitch_track=new_twitch
                )
                manager.update_user_profile_in_memory(handle, profile)
                await manager.broadcast_user_list()
                await manager.broadcast_all({
                    "type": "profile_updated",
                    "handle": handle,
                    "profile": profile
                })

            elif action == "send_message":
                msg_id = uuid.uuid4().hex[:10]
                room_id = payload.get("room_id")
                content = str(payload.get("content", "") or "")[:4000]
                msg_type = payload.get("msg_type", "text")
                file_url = payload.get("file_url")
                if file_url is not None:
                    f_str = str(file_url).strip()
                    if not (f_str.startswith("/uploads/") or f_str.startswith("/api/stickers/pack/") or f_str.startswith("https://") or f_str.startswith("http://")):
                        file_url = None
                    else:
                        file_url = f_str[:500]
                if msg_type == "text" and not content.strip() and not file_url:
                    continue
                file_name = payload.get("file_name")
                file_size = payload.get("file_size")
                reply_to_id = payload.get("reply_to_id")
                reply_to_text = payload.get("reply_to_text")
                reply_to_sender = payload.get("reply_to_sender")
                raw_extra = payload.get("extra_data")
                extra_data = raw_extra if isinstance(raw_extra, dict) else {}

                room_cfg = None
                if room_id and not str(room_id).startswith("dm_"):
                    sub_info = None
                    if str(room_id).startswith("ch_"):
                        sub_info = get_subchannel_db(room_id)
                        if sub_info:
                            room_cfg = get_room_full_db(sub_info["parent_room_id"])
                    else:
                        room_cfg = get_room_full_db(room_id)
                    if sub_info and sub_info.get("channel_type") == "announcement" and room_cfg:
                        owner_lower = (room_cfg.get("created_by") or "").lower()
                        if owner_lower and handle.lower() != owner_lower:
                            await manager.send_to_user(handle, {
                                "type": "toast_error",
                                "message": "Duyuru odasında yalnızca sunucu kurucusu paylaşım yapabilir."
                            })
                            continue
                    if room_cfg and room_cfg["bots"].get("automod"):
                        owner_lower = (room_cfg.get("created_by") or "").lower()
                        is_room_owner = bool(owner_lower and handle.lower() == owner_lower)
                        if not is_room_owner:
                            slow_sec = int(room_cfg.get("slowmode_seconds") or 0)
                            if slow_sec > 0:
                                sm_key = (room_id, handle.lower())
                                last_ts = manager.slowmode_last_sent.get(sm_key, 0.0)
                                diff = time.time() - last_ts
                                if diff < slow_sec:
                                    wait_sec = max(1, int(slow_sec - diff + 0.99))
                                    await manager.send_to_user(handle, {
                                        "type": "toast_error",
                                        "message": f"Yavaş mod aktif: {wait_sec} sn sonra tekrar mesaj gönderebilirsiniz."
                                    })
                                    continue
                            banned_raw = room_cfg.get("banned_words") or ""
                            banned_list = [w.strip().lower() for w in banned_raw.split(",") if w.strip()]
                            if banned_list and msg_type == "text":
                                lower_msg = str(content or "").lower()
                                if any(bw in lower_msg for bw in banned_list):
                                    await manager.send_to_user(handle, {
                                        "type": "toast_error",
                                        "message": "Mesajın yasaklı kelime içerdiği için Moderasyon Botu tarafından engellendi."
                                    })
                                    continue
                            manager.slowmode_last_sent[(room_id, handle.lower())] = time.time()

                now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                msg_status = compute_msg_status(room_id, handle, username, websocket)

                conn = sqlite3.connect(DB_PATH)
                cursor = conn.cursor()
                cursor.execute("""
                    INSERT INTO messages 
                    (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (msg_id, room_id, handle, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, now_iso, "{}", msg_status, 0, 0, json.dumps(extra_data)))
                conn.commit()
                conn.close()

                out_msg = {
                    "type": "new_message",
                    "id": msg_id,
                    "room_id": room_id,
                    "sender": handle,
                    "content": content,
                    "msg_type": msg_type,
                    "file_url": file_url,
                    "file_name": file_name,
                    "file_size": file_size,
                    "reply_to_id": reply_to_id,
                    "reply_to_text": reply_to_text,
                    "reply_to_sender": reply_to_sender,
                    "timestamp": now_iso,
                    "reactions": {},
                    "status": msg_status,
                    "edited": False,
                    "deleted": False,
                    "extra_data": extra_data
                }
                await manager.broadcast_to_room(room_id, out_msg)

                if room_cfg:
                    txt_stripped = str(content or "").strip()
                    handled_cmd = False
                    if msg_type == "text" and txt_stripped.startswith("/"):
                        handled_cmd = await handle_bot_command(room_id, handle, username, txt_stripped, room_cfg)
                    if not handled_cmd and room_cfg["bots"].get("leveling"):
                        xp_res = add_room_xp_db(room_cfg.get("id") or room_id, handle, 15)
                        if xp_res["leveled_up"]:
                            await save_and_broadcast_bot_message(
                                room_id,
                                "leveling",
                                f"Tebrikler {username}! Seviye {xp_res['level']} seviyesine ulaştın ({xp_res['xp']} XP)."
                            )

            elif action == "edit_message":
                msg_id = payload.get("msg_id")
                room_id = payload.get("room_id")
                new_content = str(payload.get("content", "")).strip()
                if msg_id and new_content:
                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("SELECT sender, deleted, msg_type FROM messages WHERE id = ?", (msg_id,))
                    row = cursor.fetchone()
                    if row and row[0] in (handle, username) and not row[1] and row[2] == "text":
                        cursor.execute("UPDATE messages SET content = ?, edited = 1 WHERE id = ?", (new_content, msg_id))
                        cursor.execute("SELECT preview_text FROM pinned_messages WHERE room_id = ? AND msg_id = ?", (room_id, msg_id))
                        pin_row = cursor.fetchone()
                        if pin_row:
                            cursor.execute("UPDATE pinned_messages SET preview_text = ? WHERE room_id = ?", (new_content[:120], room_id))
                        conn.commit()
                        conn.close()
                        await manager.broadcast_to_room(room_id, {
                            "type": "message_edited",
                            "msg_id": msg_id,
                            "room_id": room_id,
                            "content": new_content
                        })
                        if pin_row:
                            state = get_room_state_db(room_id)
                            await manager.broadcast_to_room(room_id, {
                                "type": "message_pinned",
                                "room_id": room_id,
                                "pinned": state["pinned"]
                            })
                    else:
                        conn.close()

            elif action == "delete_message":
                msg_id = payload.get("msg_id")
                room_id = payload.get("room_id")
                if msg_id:
                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("SELECT sender FROM messages WHERE id = ?", (msg_id,))
                    row = cursor.fetchone()
                    if row and row[0] in (handle, username):
                        cursor.execute("""
                            UPDATE messages
                            SET deleted = 1, content = 'Bu mesaj silindi', file_url = NULL, file_name = NULL, extra_data = '{}'
                            WHERE id = ?
                        """, (msg_id,))
                        cursor.execute("DELETE FROM pinned_messages WHERE room_id = ? AND msg_id = ?", (room_id, msg_id))
                        unpinned = cursor.rowcount > 0
                        conn.commit()
                        conn.close()
                        await manager.broadcast_to_room(room_id, {
                            "type": "message_deleted",
                            "msg_id": msg_id,
                            "room_id": room_id
                        })
                        if unpinned:
                            await manager.broadcast_to_room(room_id, {
                                "type": "message_unpinned",
                                "room_id": room_id
                            })
                    else:
                        conn.close()

            elif action == "pin_message":
                msg_id = payload.get("msg_id")
                room_id = payload.get("room_id")
                if msg_id and room_id:
                    conn = sqlite3.connect(DB_PATH)
                    conn.row_factory = sqlite3.Row
                    cursor = conn.cursor()
                    cursor.execute("SELECT * FROM messages WHERE id = ?", (msg_id,))
                    m_row = cursor.fetchone()
                    if m_row and not m_row["deleted"]:
                        preview = m_row["content"] or ""
                        if m_row["msg_type"] == "image":
                            preview = "📷 Fotoğraf"
                        elif m_row["msg_type"] == "audio":
                            preview = "🎤 Sesli Mesaj"
                        elif m_row["msg_type"] == "file":
                            preview = f"📎 {m_row['file_name'] or 'Dosya'}"
                        elif m_row["msg_type"] == "poll":
                            try:
                                ex = json.loads(m_row["extra_data"] or "{}")
                                preview = f"📊 Anket: {ex.get('question', '')}"
                            except Exception:
                                preview = "📊 Anket"
                        elif m_row["msg_type"] == "game":
                            preview = "🎮 Mini Oyun"
                        elif m_row["msg_type"] == "location":
                            preview = "📍 Konum Paylaşımı"
                        elif m_row["msg_type"] == "gif":
                            preview = "🎞️ GIF"
                        elif m_row["msg_type"] == "sticker":
                            preview = "🎨 Sticker"
                        preview = preview[:120]

                        cursor.execute("""
                            INSERT INTO pinned_messages (room_id, msg_id, sender, preview_text, pinned_by, pinned_at)
                            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                            ON CONFLICT(room_id) DO UPDATE SET
                                msg_id = excluded.msg_id,
                                sender = excluded.sender,
                                preview_text = excluded.preview_text,
                                pinned_by = excluded.pinned_by,
                                pinned_at = CURRENT_TIMESTAMP
                        """, (room_id, msg_id, m_row["sender"], preview, handle))
                        conn.commit()
                        conn.close()
                        pinned_obj = {
                            "room_id": room_id,
                            "msg_id": msg_id,
                            "sender": m_row["sender"],
                            "preview_text": preview,
                            "pinned_by": handle
                        }
                        await manager.broadcast_to_room(room_id, {
                            "type": "message_pinned",
                            "room_id": room_id,
                            "pinned": pinned_obj
                        })
                    else:
                        conn.close()

            elif action == "unpin_message":
                room_id = payload.get("room_id")
                if room_id:
                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("DELETE FROM pinned_messages WHERE room_id = ?", (room_id,))
                    conn.commit()
                    conn.close()
                    await manager.broadcast_to_room(room_id, {
                        "type": "message_unpinned",
                        "room_id": room_id
                    })

            elif action == "create_poll":
                room_id = payload.get("room_id")
                question = str(payload.get("question", "")).strip()[:200]
                raw_options = payload.get("options", [])
                multi = bool(payload.get("multi", False))
                options = [
                    {"id": f"opt_{i}", "text": str(opt).strip()[:100], "votes": []}
                    for i, opt in enumerate(raw_options)
                    if str(opt).strip()
                ][:6]
                if room_id and question and len(options) >= 2:
                    msg_id = uuid.uuid4().hex[:10]
                    now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    msg_status = compute_msg_status(room_id, handle, username, websocket)
                    extra = {"question": question, "multi": multi, "options": options}
                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("""
                        INSERT INTO messages
                        (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (msg_id, room_id, handle, question, "poll", None, None, None, None, None, None, now_iso, "{}", msg_status, 0, 0, json.dumps(extra)))
                    conn.commit()
                    conn.close()
                    await manager.broadcast_to_room(room_id, {
                        "type": "new_message",
                        "id": msg_id,
                        "room_id": room_id,
                        "sender": handle,
                        "content": question,
                        "msg_type": "poll",
                        "file_url": None,
                        "file_name": None,
                        "file_size": None,
                        "reply_to_id": None,
                        "reply_to_text": None,
                        "reply_to_sender": None,
                        "timestamp": now_iso,
                        "reactions": {},
                        "status": msg_status,
                        "edited": False,
                        "deleted": False,
                        "extra_data": extra
                    })

            elif action == "vote_poll":
                msg_id = payload.get("msg_id")
                room_id = payload.get("room_id")
                option_id = payload.get("option_id")
                if msg_id and option_id:
                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("SELECT extra_data FROM messages WHERE id = ? AND msg_type = 'poll'", (msg_id,))
                    row = cursor.fetchone()
                    if row and row[0]:
                        extra = json.loads(row[0])
                        multi = bool(extra.get("multi", False))
                        for opt in extra.get("options", []):
                            votes = opt.setdefault("votes", [])
                            if opt["id"] == option_id:
                                if handle in votes:
                                    votes.remove(handle)
                                else:
                                    votes.append(handle)
                            elif not multi and handle in votes:
                                votes.remove(handle)
                        cursor.execute("UPDATE messages SET extra_data = ? WHERE id = ?", (json.dumps(extra), msg_id))
                        conn.commit()
                        conn.close()
                        await manager.broadcast_to_room(room_id, {
                            "type": "poll_updated",
                            "msg_id": msg_id,
                            "room_id": room_id,
                            "extra_data": extra
                        })
                    else:
                        conn.close()

            elif action == "create_game":
                room_id = payload.get("room_id")
                game_type = payload.get("game_type")
                initial = build_initial_game_state(game_type, handle, payload)
                if room_id and initial:
                    msg_id = uuid.uuid4().hex[:10]
                    now_iso = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    msg_status = compute_msg_status(room_id, handle, username, websocket)
                    titles = {"xox": "⭕❌ XOX Oyunu", "rps": "✊✋✌️ Taş-Kağıt-Makas", "word": "🔤 Kelime Oyunu"}
                    title = titles.get(game_type, "🎮 Mini Oyun")

                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("""
                        INSERT INTO messages
                        (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (msg_id, room_id, handle, title, "game", None, None, None, None, None, None, now_iso, "{}", msg_status, 0, 0, json.dumps(initial)))
                    conn.commit()
                    conn.close()

                    await manager.broadcast_to_room(room_id, {
                        "type": "new_message",
                        "id": msg_id,
                        "room_id": room_id,
                        "sender": handle,
                        "content": title,
                        "msg_type": "game",
                        "file_url": None,
                        "file_name": None,
                        "file_size": None,
                        "reply_to_id": None,
                        "reply_to_text": None,
                        "reply_to_sender": None,
                        "timestamp": now_iso,
                        "reactions": {},
                        "status": msg_status,
                        "edited": False,
                        "deleted": False,
                        "extra_data": sanitize_game_extra(initial)
                    })
                    if initial.get("invite_status") == "pending" and initial.get("opponent"):
                        await manager.send_to_user(initial["opponent"], {
                            "type": "game_invite_received",
                            "room_id": room_id,
                            "msg_id": msg_id,
                            "challenger": handle,
                            "game_type": game_type,
                            "title": title,
                        })

            elif action == "game_action":
                msg_id = payload.get("msg_id")
                room_id = payload.get("room_id")
                if msg_id:
                    conn = sqlite3.connect(DB_PATH)
                    cursor = conn.cursor()
                    cursor.execute("SELECT extra_data FROM messages WHERE id = ? AND msg_type = 'game'", (msg_id,))
                    row = cursor.fetchone()
                    if row and row[0]:
                        extra = json.loads(row[0])
                        changed, err_msg = apply_game_action(extra, handle, payload)
                        if changed:
                            notice = extra.pop("_notice", None)
                            cursor.execute("UPDATE messages SET extra_data = ? WHERE id = ?", (json.dumps(extra), msg_id))
                            if notice and room_id:
                                sys_id = uuid.uuid4().hex[:10]
                                sys_ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                                cursor.execute("""
                                    INSERT INTO messages
                                    (id, room_id, sender, content, msg_type, file_url, file_name, file_size, reply_to_id, reply_to_text, reply_to_sender, timestamp, reactions, status, edited, deleted, extra_data)
                                    VALUES (?, ?, 'Sistem', ?, 'system', NULL, NULL, NULL, NULL, NULL, NULL, ?, '{}', 'delivered', 0, 0, '{}')
                                """, (sys_id, room_id, notice, sys_ts))
                            conn.commit()
                            conn.close()
                            await manager.broadcast_to_room(room_id, {
                                "type": "game_updated",
                                "msg_id": msg_id,
                                "room_id": room_id,
                                "extra_data": sanitize_game_extra(extra)
                            })
                            if notice and room_id:
                                await manager.broadcast_to_room(room_id, {
                                    "type": "new_message",
                                    "id": sys_id,
                                    "room_id": room_id,
                                    "sender": "Sistem",
                                    "content": notice,
                                    "msg_type": "system",
                                    "file_url": None,
                                    "file_name": None,
                                    "file_size": None,
                                    "reply_to_id": None,
                                    "reply_to_text": None,
                                    "reply_to_sender": None,
                                    "timestamp": sys_ts,
                                    "reactions": {},
                                    "status": "delivered",
                                    "edited": False,
                                    "deleted": False,
                                    "extra_data": {}
                                })
                        else:
                            conn.close()
                            if err_msg:
                                await websocket.send_text(json.dumps({
                                    "type": "toast_error",
                                    "message": err_msg
                                }))
                    else:
                        conn.close()

            elif action == "watch_sync":
                room_id = payload.get("room_id")
                event = payload.get("event", "")
                if room_id:
                    now_ts = time.time()
                    own_stream_id = f"{room_id}::{handle.lower()}"
                    stream_id = own_stream_id if event == "load" else (payload.get("stream_id") or own_stream_id)

                    conn = sqlite3.connect(DB_PATH)
                    conn.row_factory = sqlite3.Row
                    cursor = conn.cursor()
                    cursor.execute("SELECT * FROM watch_streams WHERE stream_id = ?", (stream_id,))
                    existing = cursor.fetchone()

                    if event == "load":
                        video_id = payload.get("video_id") or (existing["video_id"] if existing else "")
                        url = payload.get("url") or (existing["url"] if existing else "")
                        title = payload.get("title") or f"{username} Yayını"
                        cur_time = float(payload.get("current_time", 0.0) or 0.0)
                        playing = 1 if payload.get("playing", True) else 0

                        cursor.execute("""
                            INSERT INTO watch_streams (stream_id, room_id, host_handle, video_id, url, title, playing, playback_time, updated_at)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                            ON CONFLICT(stream_id) DO UPDATE SET
                                room_id = excluded.room_id,
                                host_handle = excluded.host_handle,
                                video_id = excluded.video_id,
                                url = excluded.url,
                                title = excluded.title,
                                playing = excluded.playing,
                                playback_time = excluded.playback_time,
                                updated_at = excluded.updated_at
                        """, (own_stream_id, room_id, handle, video_id, url, title, playing, cur_time, now_ts))
                        conn.commit()
                        cursor.execute("SELECT * FROM watch_streams WHERE stream_id = ?", (own_stream_id,))
                        saved_row = cursor.fetchone()
                        conn.close()

                        all_watches = get_room_watches_db(room_id)
                        stream_obj = format_watch_stream_row(saved_row) if saved_row else {
                            "stream_id": own_stream_id,
                            "room_id": room_id,
                            "host_handle": handle,
                            "host_name": username,
                            "active": True,
                            "video_id": video_id,
                            "url": url,
                            "title": title,
                            "playing": bool(playing),
                            "current_time": cur_time,
                            "controller": handle,
                        }

                        await manager.broadcast_to_room(room_id, {
                            "type": "watch_sync",
                            "room_id": room_id,
                            "stream_id": own_stream_id,
                            "sender": handle,
                            "event": "load",
                            "watch": stream_obj,
                            "watches": all_watches,
                        })

                        # Toplu canlı yayın bildirimi
                        room_name = get_room_name_db(room_id)
                        alert_payload = {
                            "type": "broadcast_alert",
                            "room_id": room_id,
                            "room_name": room_name,
                            "stream_id": own_stream_id,
                            "host_handle": handle,
                            "host_name": username,
                            "video_id": video_id,
                            "url": url,
                            "message": f"{username} yayın açtı, gelmiyor musunuz?",
                            "duration_ms": 8000,
                        }
                        if room_id.startswith("dm_"):
                            parts = room_id.split("__")
                            if len(parts) == 2:
                                u1 = parts[0].replace("dm_", "")
                                u2 = parts[1]
                                await manager.send_to_user(u1, alert_payload, exclude_ws=websocket)
                                await manager.send_to_user(u2, alert_payload, exclude_ws=websocket)
                        else:
                            await manager.broadcast_all(alert_payload)

                    elif event in ("play", "pause", "seek", "close"):
                        if not existing:
                            conn.close()
                            if event == "close":
                                all_watches = get_room_watches_db(room_id)
                                await manager.broadcast_to_room(room_id, {
                                    "type": "watch_sync",
                                    "room_id": room_id,
                                    "stream_id": stream_id,
                                    "sender": handle,
                                    "event": "close",
                                    "watch": {"active": False, "stream_id": stream_id},
                                    "watches": all_watches,
                                })
                        elif (existing["host_handle"] or "").lower() != handle.lower():
                            conn.close()
                            await websocket.send_text(json.dumps({
                                "type": "toast_error",
                                "message": "Bu yayını sadece yayını açan kişi kontrol edebilir!"
                            }))
                        elif event == "close":
                            cursor.execute("DELETE FROM watch_streams WHERE stream_id = ?", (stream_id,))
                            conn.commit()
                            conn.close()
                            all_watches = get_room_watches_db(room_id)
                            await manager.broadcast_to_room(room_id, {
                                "type": "watch_sync",
                                "room_id": room_id,
                                "stream_id": stream_id,
                                "sender": handle,
                                "event": "close",
                                "watch": {"active": False, "stream_id": stream_id},
                                "watches": all_watches,
                            })
                        else:
                            video_id = payload.get("video_id") or existing["video_id"]
                            url = payload.get("url") or existing["url"]
                            title = payload.get("title") or existing["title"]
                            cur_time = float(payload.get("current_time", existing["playback_time"] or 0.0) or 0.0)
                            if event == "play":
                                playing = 1
                            elif event == "pause":
                                playing = 0
                            else:
                                playing = 1 if payload.get("playing", existing["playing"]) else 0

                            cursor.execute("""
                                UPDATE watch_streams
                                SET video_id = ?, url = ?, title = ?, playing = ?, playback_time = ?, updated_at = ?
                                WHERE stream_id = ?
                            """, (video_id, url, title, playing, cur_time, now_ts, stream_id))
                            conn.commit()
                            cursor.execute("SELECT * FROM watch_streams WHERE stream_id = ?", (stream_id,))
                            saved_row = cursor.fetchone()
                            conn.close()

                            all_watches = get_room_watches_db(room_id)
                            stream_obj = format_watch_stream_row(saved_row) if saved_row else {}
                            await manager.broadcast_to_room(room_id, {
                                "type": "watch_sync",
                                "room_id": room_id,
                                "stream_id": stream_id,
                                "sender": handle,
                                "event": event,
                                "watch": stream_obj,
                                "watches": all_watches,
                            })
                    else:
                        conn.close()

            elif action == "typing":
                room_id = payload.get("room_id")
                is_typing = payload.get("is_typing", False)
                await manager.broadcast_to_room(room_id, {
                    "type": "user_typing",
                    "room_id": room_id,
                    "user": handle,
                    "is_typing": is_typing
                })

            elif action == "reaction":
                msg_id = payload.get("msg_id")
                emoji = payload.get("emoji")
                room_id = payload.get("room_id")

                conn = sqlite3.connect(DB_PATH)
                cursor = conn.cursor()
                cursor.execute("SELECT reactions FROM messages WHERE id = ?", (msg_id,))
                row = cursor.fetchone()
                
                reactions_dict = {}
                if row and row[0]:
                    try:
                        reactions_dict = json.loads(row[0])
                    except Exception:
                        reactions_dict = {}

                if emoji not in reactions_dict:
                    reactions_dict[emoji] = []

                if handle in reactions_dict[emoji]:
                    reactions_dict[emoji].remove(handle)
                    if not reactions_dict[emoji]:
                        del reactions_dict[emoji]
                else:
                    reactions_dict[emoji].append(handle)

                cursor.execute("UPDATE messages SET reactions = ? WHERE id = ?", (json.dumps(reactions_dict), msg_id))
                conn.commit()
                conn.close()

                out = {
                    "type": "message_reaction",
                    "msg_id": msg_id,
                    "room_id": room_id,
                    "reactions": reactions_dict
                }
                await manager.broadcast_to_room(room_id, out)

            elif action == "call_user":
                target_user = payload.get("target_user")
                is_video = payload.get("is_video", False)
                delivered = await manager.send_to_user(target_user, {
                    "type": "incoming_call",
                    "caller": handle,
                    "is_video": is_video,
                    "room_id": payload.get("room_id")
                }, exclude_ws=websocket)
                if not delivered:
                    await websocket.send_text(json.dumps({
                        "type": "call_error",
                        "message": f"'{target_user}' şu anda çevrimdışı veya yanıt veremiyor."
                    }))

            elif action == "call_response":
                target_user = payload.get("target_user")
                accepted = payload.get("accepted", False)
                await manager.send_to_user(target_user, {
                    "type": "call_response",
                    "responder": handle,
                    "accepted": accepted
                }, exclude_ws=websocket)

            elif action == "webrtc_signal":
                target_user = payload.get("target_user")
                signal = payload.get("signal")
                await manager.send_to_user(target_user, {
                    "type": "webrtc_signal",
                    "sender": handle,
                    "signal": signal
                }, exclude_ws=websocket)

            elif action == "voice_join":
                room_id = (payload.get("room_id") or "").strip()
                if not room_id:
                    continue
                prev_left = manager.leave_all_voice_rooms(handle)
                for old_rid in prev_left:
                    if old_rid != room_id:
                        for m_key in list(manager.voice_rooms.get(old_rid, {}).keys()):
                            await manager.send_to_user(m_key, {
                                "type": "voice_peer_left",
                                "room_id": old_rid,
                                "handle": handle
                            })

                prof_now = get_profile_db(handle)
                member_obj = {
                    "handle": handle,
                    "username": username,
                    "tag": tag,
                    "avatar_url": prof_now.get("avatar_url", ""),
                    "color": prof_now.get("color", "#10b981"),
                    "muted": bool(payload.get("muted", False)),
                    "deafened": bool(payload.get("deafened", False)),
                    "speaking": False,
                }
                room_bucket = manager.voice_rooms.setdefault(room_id, {})
                existing_peers = [m for k, m in room_bucket.items() if k != handle.lower()]
                room_bucket[handle.lower()] = member_obj

                for peer in existing_peers:
                    await manager.send_to_user(peer["handle"], {
                        "type": "voice_peer_joined",
                        "room_id": room_id,
                        "peer": member_obj
                    }, exclude_ws=websocket)

                await websocket.send_text(json.dumps({
                    "type": "voice_joined",
                    "room_id": room_id,
                    "peers": existing_peers
                }))
                await manager.broadcast_voice_rooms()

            elif action == "voice_leave":
                left_rooms = manager.leave_all_voice_rooms(handle)
                for rid in left_rooms:
                    for peer in list(manager.voice_rooms.get(rid, {}).values()):
                        await manager.send_to_user(peer["handle"], {
                            "type": "voice_peer_left",
                            "room_id": rid,
                            "handle": handle
                        })
                await manager.broadcast_voice_rooms()

            elif action == "voice_state":
                room_id = payload.get("room_id")
                if room_id and room_id in manager.voice_rooms and handle.lower() in manager.voice_rooms[room_id]:
                    entry = manager.voice_rooms[room_id][handle.lower()]
                    if "muted" in payload:
                        entry["muted"] = bool(payload.get("muted"))
                    if "deafened" in payload:
                        entry["deafened"] = bool(payload.get("deafened"))
                    if "speaking" in payload:
                        entry["speaking"] = bool(payload.get("speaking"))
                    await manager.broadcast_voice_rooms()

            elif action == "voice_signal":
                target_user = payload.get("target_user")
                room_id = payload.get("room_id")
                signal = payload.get("signal")
                if target_user and signal:
                    await manager.send_to_user(target_user, {
                        "type": "voice_signal",
                        "room_id": room_id,
                        "sender": handle,
                        "signal": signal
                    }, exclude_ws=websocket)

            elif action == "screen_start":
                room_id = payload.get("room_id")
                title = str(payload.get("title") or "Ekran Paylaşımı").strip()[:80]
                if room_id:
                    existing_share = manager.screen_shares.get(room_id)
                    if existing_share and existing_share["host_handle"].lower() != handle.lower():
                        await manager.send_to_user(handle, {
                            "type": "toast_error",
                            "message": f"{existing_share['host_name']} şu anda bu odada zaten ekran paylaşıyor."
                        })
                    else:
                        manager.screen_shares[room_id] = {
                            "room_id": room_id,
                            "host_handle": handle,
                            "host_name": username,
                            "title": title,
                            "started_at": time.time(),
                            "viewers": set(),
                        }
                        await manager.broadcast_all({
                            "type": "screen_share_state",
                            "room_id": room_id,
                            "share": manager.get_screen_share_public(room_id),
                        })

            elif action == "screen_stop":
                room_id = payload.get("room_id")
                if room_id and room_id in manager.screen_shares:
                    if manager.screen_shares[room_id]["host_handle"].lower() == handle.lower():
                        del manager.screen_shares[room_id]
                        await manager.broadcast_all({
                            "type": "screen_share_state",
                            "room_id": room_id,
                            "share": None,
                        })

            elif action == "screen_watch_join":
                room_id = payload.get("room_id")
                if room_id and room_id in manager.screen_shares:
                    share = manager.screen_shares[room_id]
                    if share["host_handle"].lower() != handle.lower():
                        share.setdefault("viewers", set()).add(handle)
                        await manager.send_to_user(share["host_handle"], {
                            "type": "screen_viewer_joined",
                            "room_id": room_id,
                            "viewer_handle": handle,
                            "viewer_name": username,
                        }, exclude_ws=websocket)
                        await manager.broadcast_all({
                            "type": "screen_share_state",
                            "room_id": room_id,
                            "share": manager.get_screen_share_public(room_id),
                        })

            elif action == "screen_watch_leave":
                room_id = payload.get("room_id")
                if room_id and room_id in manager.screen_shares:
                    share = manager.screen_shares[room_id]
                    viewers = share.setdefault("viewers", set())
                    matched = [v for v in viewers if v.lower() == handle.lower()]
                    if matched:
                        for mv in matched:
                            viewers.discard(mv)
                        await manager.send_to_user(share["host_handle"], {
                            "type": "screen_viewer_left",
                            "room_id": room_id,
                            "viewer_handle": handle,
                        }, exclude_ws=websocket)
                        await manager.broadcast_all({
                            "type": "screen_share_state",
                            "room_id": room_id,
                            "share": manager.get_screen_share_public(room_id),
                        })

            elif action == "screen_signal":
                target_user = payload.get("target_user")
                room_id = payload.get("room_id")
                signal = payload.get("signal")
                if target_user and signal:
                    await manager.send_to_user(target_user, {
                        "type": "screen_signal",
                        "room_id": room_id,
                        "sender": handle,
                        "signal": signal,
                    }, exclude_ws=websocket)

            elif action == "end_call":
                target_user = payload.get("target_user")
                if target_user:
                    await manager.send_to_user(target_user, {
                        "type": "call_ended",
                        "sender": handle
                    }, exclude_ws=websocket)

    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket hatası ({handle}):", e)
    finally:
        left_voice, stopped_screens, left_screen_viewers = manager.disconnect(websocket)
        for rid in left_voice:
            for peer in list(manager.voice_rooms.get(rid, {}).values()):
                await manager.send_to_user(peer["handle"], {
                    "type": "voice_peer_left",
                    "room_id": rid,
                    "handle": handle
                })
        for s_rid in stopped_screens:
            await manager.broadcast_all({"type": "screen_share_state", "room_id": s_rid, "share": None})
        for v_rid, host_h in left_screen_viewers:
            await manager.send_to_user(host_h, {"type": "screen_viewer_left", "room_id": v_rid, "viewer_handle": handle})
            await manager.broadcast_all({"type": "screen_share_state", "room_id": v_rid, "share": manager.get_screen_share_public(v_rid)})
        await manager.broadcast_user_list()
        if left_voice:
            await manager.broadcast_voice_rooms()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    print("=" * 50)
    print("Chat Uygulamasi Baslatiliyor...")
    print(f"Port: {port}")
    print("=" * 50)
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=False)
