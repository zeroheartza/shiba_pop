from fastapi import FastAPI
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import sqlite3

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "scores.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    print("init_db")
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS scores (
            username TEXT PRIMARY KEY,
            score INTEGER NOT NULL
        )
    """)
    conn.commit()
    conn.close()


init_db()


class IncrementRequest(BaseModel):
    username: str
    increment: int


@app.post("/increment")
def increment_score(data: IncrementRequest):
    conn = get_db()
    row = conn.execute(
        "SELECT score FROM scores WHERE username = ?",
        (data.username,)
    ).fetchone()

    if row:
        new_score = row["score"] + data.increment
        conn.execute(
            "UPDATE scores SET score = ? WHERE username = ?",
            (new_score, data.username)
        )
    else:
        new_score = data.increment
        conn.execute(
            "INSERT INTO scores (username, score) VALUES (?, ?)",
            (data.username, new_score)
        )

    conn.commit()
    conn.close()

    return JSONResponse(content={"sum": new_score})


@app.get("/score/{username}")
def get_score(username: str):
    conn = get_db()
    row = conn.execute(
        "SELECT score FROM scores WHERE username = ?",
        (username,)
    ).fetchone()
    conn.close()
    print(row)
    return JSONResponse(content={
        "score": row["score"] if row else 0
    })


@app.get("/leaderboard")
def leaderboard():
    conn = get_db()
    rows = conn.execute(
        "SELECT username, score FROM scores ORDER BY score DESC LIMIT 10"
    ).fetchall()
    conn.close()

    return JSONResponse(content={
        "top10": [
            {"username": row["username"], "score": row["score"]}
            for row in rows
        ]
    })
