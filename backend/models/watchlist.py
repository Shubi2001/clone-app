from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class ContentItem(BaseModel):
    id: int
    title: str
    backdrop: str
    poster: str
    overview: str
    rating: float
    year: str
    type: str
    trailer: Optional[str] = None

class WatchlistItem(BaseModel):
    _id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    userId: str
    contentId: int
    content: ContentItem
    addedAt: datetime = Field(default_factory=datetime.utcnow)

class WatchlistAddRequest(BaseModel):
    userId: str
    content: ContentItem

class WatchlistRemoveRequest(BaseModel):
    userId: str
    contentId: int
