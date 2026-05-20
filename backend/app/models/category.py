"""版块分类模型"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Text
from app.database import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), unique=True, nullable=False, comment="版块名称")
    description = Column(Text, nullable=True, comment="版块描述")
    icon = Column(String(50), nullable=True, comment="图标标识")
    color = Column(String(20), nullable=True, comment="主题色")
    sort_order = Column(Integer, default=0, comment="排序")
    post_count = Column(Integer, default=0, comment="帖子数")
    created_at = Column(DateTime, default=datetime.now, comment="创建时间")
