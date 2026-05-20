"""点赞模型"""
from datetime import datetime
from sqlalchemy import Column, Integer, DateTime, String, ForeignKey, UniqueConstraint
from app.database import Base


class Like(Base):
    __tablename__ = "likes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, comment="用户ID")
    target_id = Column(Integer, nullable=False, comment="目标ID")
    target_type = Column(String(20), nullable=False, comment="目标类型: post/comment")
    created_at = Column(DateTime, default=datetime.now, comment="点赞时间")

    __table_args__ = (
        UniqueConstraint("user_id", "target_id", "target_type", name="uq_like"),
    )
