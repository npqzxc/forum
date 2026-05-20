"""版块相关Schema"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class CategoryCreate(BaseModel):
    """创建版块"""
    name: str = Field(..., min_length=1, max_length=50)
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None


class CategoryResponse(BaseModel):
    """版块响应"""
    id: int
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    sort_order: int = 0
    post_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class CategoryListResponse(BaseModel):
    """版块列表响应"""
    items: List[CategoryResponse]
