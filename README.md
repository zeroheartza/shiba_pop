# Shiba Pop 🐕

![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)

เกมคลิกสะสมคะแนนแบบหลายผู้เล่น: กรอกชื่อ แล้วกดที่น้องชิบะให้ได้คะแนนมากที่สุด
คะแนนของทุกคนเก็บไว้ที่ server และมีตาราง TOP 10 ที่อัปเดตทุกครั้งที่คลิก

![หน้าเล่นเกม](docs/screenshots/game.png)

| หน้าเริ่มเกม | หน้าเล่นเกม |
|---|---|
| ![หน้าเริ่มเกม](docs/screenshots/start.png) | ![หน้าเล่นเกม](docs/screenshots/game.png) |

## การทำงาน

```
React (shiba-pop-frontend)  ──HTTP──▶  FastAPI (shiba-pop-backend)  ──▶  SQLite (scores.db)
```

- **Frontend:** React 19 + Tailwind CSS ไอคอนใช้ lucide-react รูปน้องชิบะเปลี่ยนตอนกดค้างและปล่อย และโหลดรูปไว้ล่วงหน้าให้ภาพไม่กระพริบ
  ถ้าต่อ server ไม่ได้ เกมยังนับคะแนนในเครื่องต่อได้
- **Backend:** FastAPI เก็บคะแนนต่อชื่อผู้เล่นใน SQLite ใช้ query แบบ parameter กัน SQL injection และสร้างตารางให้เองตอนเริ่มรัน

## API

| Method | Endpoint | ทำอะไร |
|---|---|---|
| POST | `/increment` | เพิ่มคะแนน `{"username": "Hachi", "increment": 1}` → `{"sum": 981}` |
| GET | `/score/{username}` | คะแนนของผู้เล่น → `{"score": 980}` |
| GET | `/leaderboard` | 10 อันดับแรก → `{"top10": [{"username": "...", "score": 0}]}` |

ระหว่างรัน backend เปิดเอกสาร API (Swagger) ได้ที่ http://localhost:8000/docs

## วิธีรัน

**Backend** (Python 3.10+)
```bash
cd shiba-pop-backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend** (Node.js 18+)
```bash
cd shiba-pop-frontend
npm install
npm start                       # http://localhost:3000
```

frontend จะเรียก backend ที่ `http://localhost:8000` เป็นค่าเริ่มต้น
ถ้า backend อยู่ที่อื่น (เช่นเปิดผ่าน ngrok ให้เพื่อนเล่นด้วย) ให้คัดลอก `.env.example` เป็น `.env.local` แล้วแก้ `REACT_APP_API_URL`
