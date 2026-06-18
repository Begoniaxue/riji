from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from database import engine, SessionLocal, Base
import models
import schemas

Base.metadata.create_all(bind=engine)

app = FastAPI(title="个人日记API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def read_root():
    return {"message": "欢迎使用个人日记API"}


@app.get("/api/diaries", response_model=List[schemas.DiaryResponse])
def get_diaries(skip: int = 0, limit: int = 100, keyword: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Diary)
    if keyword:
        query = query.filter(
            models.Diary.title.contains(keyword) | models.Diary.content.contains(keyword)
        )
    diaries = query.order_by(models.Diary.date.desc(), models.Diary.id.desc()).offset(skip).limit(limit).all()
    return diaries


@app.get("/api/diaries/{diary_id}", response_model=schemas.DiaryResponse)
def get_diary(diary_id: int, db: Session = Depends(get_db)):
    diary = db.query(models.Diary).filter(models.Diary.id == diary_id).first()
    if not diary:
        raise HTTPException(status_code=404, detail="日记不存在")
    return diary


@app.post("/api/diaries", response_model=schemas.DiaryResponse)
def create_diary(diary: schemas.DiaryCreate, db: Session = Depends(get_db)):
    db_diary = models.Diary(**diary.model_dump())
    db.add(db_diary)
    db.commit()
    db.refresh(db_diary)
    return db_diary


@app.put("/api/diaries/{diary_id}", response_model=schemas.DiaryResponse)
def update_diary(diary_id: int, diary: schemas.DiaryUpdate, db: Session = Depends(get_db)):
    db_diary = db.query(models.Diary).filter(models.Diary.id == diary_id).first()
    if not db_diary:
        raise HTTPException(status_code=404, detail="日记不存在")
    for key, value in diary.model_dump().items():
        setattr(db_diary, key, value)
    db.commit()
    db.refresh(db_diary)
    return db_diary


@app.delete("/api/diaries/{diary_id}")
def delete_diary(diary_id: int, db: Session = Depends(get_db)):
    db_diary = db.query(models.Diary).filter(models.Diary.id == diary_id).first()
    if not db_diary:
        raise HTTPException(status_code=404, detail="日记不存在")
    db.delete(db_diary)
    db.commit()
    return {"message": "删除成功"}
