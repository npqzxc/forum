"""帖子相关Schema"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class PostCreate(BaseModel):
    """创建帖子"""
    title: str = Field(..., min_length=1, max_length=200, description="标题")
    content: str = Field(..., min_length=1, description="内容")
    category_id: int = Field(..., description="版块ID")


class PostUpdate(BaseModel):
    """更新帖子"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1)
    category_id: Optional[int] = None


class AuthorInfo(BaseModel):
    """作者信息"""
    id: int
    username: str
    nickname: Optional[str] = None
    avatar: Optional[str] = None

    class Config:
        from_attributes = True


class CategoryInfo(BaseModel):
    """版块信息"""
    id: int
    name: str
    icon: Optional[str] = None
    color: Optional[str] = None

    class Config:
        from_attributes = True


class PostResponse(BaseModel):
    """帖子响应"""
    id: int
    title: str
    content: str
    summary: Optional[str] = None
    category_id: int
    author_id: int
    view_count: int = 0
    like_count: int = 0
    comment_count: int = 0
    is_pinned: bool = False
    is_featured: bool = False
    created_at: datetime
    updated_at: datetime
    author: AuthorInfo
    category: CategoryInfo
    is_liked: bool = False

    class Config:
        from_attributes = True


class PostListResponse(BaseModel):
    """帖子列表响应"""
    items: List[PostResponse]
    total: int
    page: int
    page_size: int
