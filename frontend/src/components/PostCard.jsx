/**
 * 帖子卡片组件
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    EyeOutlined,
    LikeOutlined,
    MessageOutlined,
    PushpinOutlined,
    StarOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

function PostCard({ post }) {
    const navigate = useNavigate();

    const categoryColorMap = {
        '#1677ff': { bg: 'rgba(22, 119, 255, 0.08)', text: '#1677ff' },
        '#52c41a': { bg: 'rgba(82, 196, 26, 0.08)', text: '#52c41a' },
        '#722ed1': { bg: 'rgba(114, 46, 209, 0.08)', text: '#722ed1' },
        '#fa541c': { bg: 'rgba(250, 84, 28, 0.08)', text: '#fa541c' },
        '#13c2c2': { bg: 'rgba(19, 194, 194, 0.08)', text: '#13c2c2' },
        '#eb2f96': { bg: 'rgba(235, 47, 150, 0.08)', text: '#eb2f96' },
    };

    const catColor = categoryColorMap[post.category?.color] || {
        bg: 'rgba(102, 126, 234, 0.08)',
        text: '#667eea',
    };

    return (
        <article
            className={`post-card fade-in-up ${post.is_pinned ? 'pinned' : ''} ${post.is_featured ? 'featured' : ''}`}
            onClick={() => navigate(`/post/${post.id}`)}
            id={`post-card-${post.id}`}
        >
            <div style={{ marginBottom: 8 }}>
                {post.is_pinned && (
                    <span className="post-badge pinned">
                        <PushpinOutlined /> 置顶
                    </span>
                )}
                {post.is_featured && (
                    <span className="post-badge featured">
                        <StarOutlined /> 精华
                    </span>
                )}
            </div>

            <div className="post-header">
                <h3 className="post-title">{post.title}</h3>
                <span
                    className="post-category-tag"
                    style={{ background: catColor.bg, color: catColor.text }}
                >
                    {post.category?.name}
                </span>
            </div>

            <p className="post-summary">{post.summary}</p>

            <div className="post-meta">
                <div className="post-author">
                    {post.author?.avatar ? (
                        <img
                            className="post-author-avatar"
                            src={post.author.avatar}
                            alt={post.author.nickname}
                        />
                    ) : (
                        <div className="avatar-placeholder">
                            {(post.author?.nickname || post.author?.username || '?')[0]}
                        </div>
                    )}
                    <span className="post-author-name">
                        {post.author?.nickname || post.author?.username}
                    </span>
                    <span className="post-time">
                        {dayjs(post.created_at).fromNow()}
                    </span>
                </div>

                <div className="post-stats">
                    <span className="post-stat">
                        <EyeOutlined /> {post.view_count}
                    </span>
                    <span className="post-stat">
                        <LikeOutlined /> {post.like_count}
                    </span>
                    <span className="post-stat">
                        <MessageOutlined /> {post.comment_count}
                    </span>
                </div>
            </div>
        </article>
    );
}

export default PostCard;
