from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class DiaryBase(BaseModel):
    title: str
    content: str
    date: str
    mood: Optional[str] = None


class DiaryCreate(DiaryBase):
    pass


class DiaryUpdate(DiaryBase):
    pass


class DiaryResponse(DiaryBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
