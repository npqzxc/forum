"""帖子路由"""
import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, func

from app.database import get_db
from app.models.user import User
from app.models.post import Post
from app.models.category import Category
from app.models.like import Like
from app.schemas.post import (
    PostCreate,
    PostUpdate,
    PostResponse,
    PostListResponse,
    AuthorInfo,
    CategoryInfo,
)
from app.auth import get_required_user, get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/posts", tags=["帖子"])


def _build_post_response(post: Post, current_user: Optional[User] = None) -> PostResponse:
    """构建帖子响应"""
    is_liked = False
    if current_user:
        like = Like.__table__
        # 简单查询判断
        from app.database import SessionLocal
        db = SessionLocal()
        try:
            is_liked = (
                db.query(Like)
                .filter(
                    Like.user_id == current_user.id,
                    Like.target_id == post.id,
                    Like.target_type == "post",
                )
                .first()
                is not None
            )
        finally:
            db.close()

    return PostResponse(
        id=post.id,
        title=post.title,
        content=post.content,
        summary=post.summary,
        category_id=post.category_id,
        author_id=post.author_id,
        view_count=post.view_count,
        like_count=post.like_count,
        comment_count=post.comment_count,
        is_pinned=post.is_pinned,
        is_featured=post.is_featured,
        created_at=post.created_at,
        updated_at=post.updated_at,
        author=AuthorInfo.model_validate(post.author),
        category=CategoryInfo.model_validate(post.category),
        is_liked=is_liked,
    )


@router.get("", response_model=PostListResponse, summary="获取帖子列表")
def list_posts(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    sort: str = Query("latest", regex="^(latest|hot|featured)$"),
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取帖子列表，支持分页、版块筛选、搜索及排序"""
    query = db.query(Post).filter(Post.is_deleted.is_(False))

    if category_id:
        query = query.filter(Post.category_id == category_id)

    if search:
        query = query.filter(Post.title.contains(search))

    # 置顶帖优先
    if sort == "hot":
        query = query.order_by(desc(Post.is_pinned), desc(Post.view_count))
    elif sort == "featured":
        query = query.filter(Post.is_featured.is_(True)).order_by(
            desc(Post.is_pinned), desc(Post.created_at)
        )
    else:
        query = query.order_by(desc(Post.is_pinned), desc(Post.created_at))

    total = query.count()
    posts = query.offset((page - 1) * page_size).limit(page_size).all()

    items = [_build_post_response(p, current_user) for p in posts]

    return PostListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/hot", response_model=PostListResponse, summary="获取热门帖子")
def hot_posts(
    limit: int = Query(10, ge=1, le=20),
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取热门帖子（按浏览量排序）"""
    posts = (
        db.query(Post)
        .filter(Post.is_deleted.is_(False))
        .order_by(desc(Post.view_count))
        .limit(limit)
        .all()
    )
    items = [_build_post_response(p, current_user) for p in posts]
    return PostListResponse(items=items, total=len(items), page=1, page_size=limit)


@router.get("/{post_id}", response_model=PostResponse, summary="获取帖子详情")
def get_post(
    post_id: int,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """获取帖子详情，同时增加浏览量"""
    post = (
        db.query(Post)
        .filter(Post.id == post_id, Post.is_deleted.is_(False))
        .first()
    )
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")

    post.view_count += 1
    db.commit()
    db.refresh(post)

    return _build_post_response(post, current_user)


@router.post("", response_model=PostResponse, summary="发布帖子")
def create_post(
    data: PostCreate,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """发布新帖子"""
    category = db.query(Category).filter(Category.id == data.category_id).first()
    if not category:
        raise HTTPException(status_code=400, detail="版块不存在")

    summary = data.content[:200] if len(data.content) > 200 else data.content

    post = Post(
        title=data.title,
        content=data.content,
        summary=summary,
        category_id=data.category_id,
        author_id=user.id,
    )
    db.add(post)

    # 更新计数
    category.post_count += 1
    user.post_count += 1

    db.commit()
    db.refresh(post)
    logger.info("帖子发布成功: [%d] %s by %s", post.id, post.title, user.username)

    return _build_post_response(post, user)


@router.put("/{post_id}", response_model=PostResponse, summary="更新帖子")
def update_post(
    post_id: int,
    data: PostUpdate,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """更新帖子（仅作者或管理员）"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_deleted.is_(False)).first()
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")
    if post.author_id != user.id and not user.is_admin:
        raise HTTPException(status_code=403, detail="无权编辑此帖子")

    if data.title is not None:
        post.title = data.title
    if data.content is not None:
        post.content = data.content
        post.summary = data.content[:200] if len(data.content) > 200 else data.content
    if data.category_id is not None:
        category = db.query(Category).filter(Category.id == data.category_id).first()
        if not category:
            raise HTTPException(status_code=400, detail="版块不存在")
        post.category_id = data.category_id

    db.commit()
    db.refresh(post)
    logger.info("帖子更新: [%d] %s", post.id, post.title)

    return _build_post_response(post, user)


@router.delete("/{post_id}", summary="删除帖子")
def delete_post(
    post_id: int,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """删除帖子（软删除，仅作者或管理员）"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_deleted.is_(False)).first()
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")
    if post.author_id != user.id and not user.is_admin:
        raise HTTPException(status_code=403, detail="无权删除此帖子")

    post.is_deleted = True

    # 更新计数
    category = db.query(Category).filter(Category.id == post.category_id).first()
    if category and category.post_count > 0:
        category.post_count -= 1
    if user.post_count > 0:
        user.post_count -= 1

    db.commit()
    logger.info("帖子删除: [%d] %s", post.id, post.title)
    return {"message": "帖子已删除"}


@router.post("/{post_id}/like", summary="点赞/取消点赞帖子")
def toggle_like_post(
    post_id: int,
    user: User = Depends(get_required_user),
    db: Session = Depends(get_db),
):
    """切换帖子点赞状态"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_deleted.is_(False)).first()
    if not post:
        raise HTTPException(status_code=404, detail="帖子不存在")

    existing = (
        db.query(Like)
        .filter(
            Like.user_id == user.id,
            Like.target_id == post_id,
            Like.target_type == "post",
        )
        .first()
    )

    if existing:
        db.delete(existing)
        post.like_count = max(0, post.like_count - 1)
        db.commit()
        return {"liked": False, "like_count": post.like_count}
    else:
        like = Like(user_id=user.id, target_id=post_id, target_type="post")
        db.add(like)
        post.like_count += 1
        db.commit()
        return {"liked": True, "like_count": post.like_count}
