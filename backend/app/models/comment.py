"""评论模型"""
from datetime import datetime
from sqlalchemy import Column, Integer, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, autoincrement=True)
    content = Column(Text, nullable=False, comment="评论内容")
    post_id = Column(Integer, ForeignKey("posts.id"), nullable=False, comment="帖子ID")
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False, comment="作者ID")
    parent_id = Column(Integer, ForeignKey("comments.id"), nullable=True, comment="父评论ID")
    like_count = Column(Integer, default=0, comment="点赞数")
    is_deleted = Column(Boolean, default=False, comment="是否删除")
    created_at = Column(DateTime, default=datetime.now, comment="评论时间")

    # 关系
    author = relationship("User", backref="comments", lazy="joined")
    post = relationship("Post", backref="comments", lazy="joined")
    parent = relationship("Comment", remote_side=[id], backref="replies", lazy="joined")
