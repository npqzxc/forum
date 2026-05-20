"""评论相关Schema"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.schemas.post import AuthorInfo


class CommentCreate(BaseModel):
    """创建评论"""
    content: str = Field(..., min_length=1, max_length=2000, description="评论内容")
    parent_id: Optional[int] = Field(None, description="父评论ID")


class CommentResponse(BaseModel):
    """评论响应"""
    id: int
    content: str
    post_id: int
    author_id: int
    parent_id: Optional[int] = None
    like_count: int = 0
    created_at: datetime
    author: AuthorInfo
    replies: List["CommentResponse"] = []
    is_liked: bool = False

    class Config:
        from_attributes = True


class CommentListResponse(BaseModel):
    """评论列表响应"""
    items: List[CommentResponse]
    total: int
