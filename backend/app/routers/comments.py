"""评论路由"""
import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.models.user import User
from app.models.post import Post
from app.models.comment import Comment
from app.models.like import Like
from app.schemas.comment import CommentCreate, CommentResponse, CommentListResponse
from app.schemas.post import AuthorInfo
from app.auth import get_required_user, get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/posts/{post_id}/comments", tags=["评论"])


def _build_comment_response(
    comment: Comment, current_user: Optional[User] = None, db: Session = None
) -> CommentResponse:
    """构建评论响应"""
    is_liked = False
    if current_user and db:
        is_liked = (
            db.query(Like)
            .filter(
                Like.user_id == current_user.id,
                Like.target_id == comment.id,
                Like.target_type == "comment",
            )
            .first()
            is not None
        )

    # 获取子回复（只取一级）
    replies = []
    if db and not comment.parent_id:
        child_comments = (
            db.query(Comment)
            .filter(Comment.parent_id == comment.id, Comment.is_deleted.is_(False))
            .order_by(Comment.created_at)
            .all()
        )
        replies = [
            _build_comment_response(c, current_user, db) for c in child_comments
        ]

    return CommentResponse(
        id=comment.id,
        content=comment.content,
        post_id=comment.post_id,
        author_id=comment.author_id,
        parent_id=comment.parent_id,
        like_count=comment.like_count,
        created_at=comment.created_at,
        author=AuthorInfo.model_validate(comment.author),
        replies=replies,
        is_liked=is_liked,
    )


@router.get("", response_model=CommentListResponse, summary="获取帖子评论")
def list_comments(
    post_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取帖子的评论列表（只返回顶级评论，子回复嵌套）"""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")

    query = (
        db.query(Comment)
        .filter(
            Comment.post_id == post_id,
            Comment.parent_id.is_(None),
            Comment.is_deleted.is_(False),
        )
        .order_by(desc(Comment.created_at))
    )

    total = query.count()
    comments = query.offset((page - 1) * page_size).limit(page_size).all()

    items = [_build_comment_response(c, current_user, db) for c in comments]
    return CommentListResponse(items=items, total=total)


@router.post("", response_model=CommentResponse, summary="发表评论")
def create_comment(
    post_id: int,
    data: CommentCreate,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """发表评论"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_deleted.is_(False)).first()
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")

    if data.parent_id:
        parent = db.query(Comment).filter(
            Comment.id == data.parent_id,
            Comment.post_id == post_id,
            Comment.is_deleted.is_(False),
        ).first()
        if not parent:
            raise HTTPException(status_code=400, detail="父评论不存在")

    comment = Comment(
        content=data.content,
        post_id=post_id,
        author_id=user.id,
        parent_id=data.parent_id,
    )
    db.add(comment)

    # 更新计数
    post.comment_count += 1
    user.comment_count += 1

    db.commit()
    db.refresh(comment)
    logger.info("评论发表: 帖子[%d] 用户[%s]", post_id, user.username)

    return _build_comment_response(comment, user, db)


@router.delete("/{comment_id}", summary="删除评论")
def delete_comment(
    post_id: int,
    comment_id: int,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """删除评论（软删除）"""
    comment = db.query(Comment).filter(
        Comment.id == comment_id,
        Comment.post_id == post_id,
        Comment.is_deleted.is_(False),
    ).first()
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    if comment.author_id != user.id and not user.is_admin:
        raise HTTPException(status_code=403, detail="无权删除此评论")

    comment.is_deleted = True

    post = db.query(Post).filter(Post.id == post_id).first()
    if post and post.comment_count > 0:
        post.comment_count -= 1

    db.commit()
    logger.info("评论删除: [%d]", comment_id)
    return {"message": "评论已删除"}


@router.post("/{comment_id}/like", summary="点赞/取消点赞评论")
def toggle_like_comment(
    post_id: int,
    comment_id: int,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """切换评论点赞状态"""
    comment = db.query(Comment).filter(
        Comment.id == comment_id,
        Comment.post_id == post_id,
        Comment.is_deleted.is_(False),
    ).first()
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")

    existing = (
        db.query(Like)
        .filter(
            Like.user_id == user.id,
            Like.target_id == comment_id,
            Like.target_type == "comment",
        )
        .first()
    )

    if existing:
        db.delete(existing)
        comment.like_count = max(0, comment.like_count - 1)
        db.commit()
        return {"liked": False, "like_count": comment.like_count}
    else:
        like = Like(user_id=user.id, target_id=comment_id, target_type="comment")
        db.add(like)
        comment.like_count += 1
        db.commit()
        return {"liked": True, "like_count": comment.like_count}
