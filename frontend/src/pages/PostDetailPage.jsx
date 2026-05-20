/**
 * 帖子详情页
 */
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Tag, Skeleton, Popconfirm, message } from 'antd';
import {
    ArrowLeftOutlined,
    EyeOutlined,
    LikeOutlined,
    LikeFilled,
    MessageOutlined,
    EditOutlined,
    DeleteOutlined,
    PushpinOutlined,
    StarOutlined,
    ClockCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import { postAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';
import CommentSection from '../components/CommentSection';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

function PostDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);

    useEffect(() => {
        const fetchPost = async () => {
            setLoading(true);
            try {
                const result = await postAPI.get(id);
                setPost(result);
                setLiked(result.is_liked);
                setLikeCount(result.like_count);
            } catch (err) {
                // 已在拦截器处理
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [id]);

    const handleLike = async () => {
        if (!user) {
            message.warning('请先登录');
            return;
        }
        try {
            const result = await postAPI.toggleLike(id);
            setLiked(result.liked);
            setLikeCount(result.like_count);
        } catch (err) {
            // 已在拦截器处理
        }
    };

    const handleDelete = async () => {
        try {
            await postAPI.delete(id);
            message.success('帖子已删除');
            navigate('/');
        } catch (err) {
            // 已在拦截器处理
        }
    };

    // 简单的Markdown-like渲染
    const renderContent = (content) => {
        if (!content) return '';
        const lines = content.split('\n');
        const result = [];
        let inList = false;
        let listItems = [];

        const flushList = () => {
            if (listItems.length > 0) {
                result.push(<ul key={`list-${result.length}`}>{listItems}</ul>);
                listItems = [];
                inList = false;
            }
        };

        lines.forEach((line, i) => {
            const trimmed = line.trim();

            if (trimmed.startsWith('## ')) {
                flushList();
                result.push(<h2 key={i}>{trimmed.substring(3)}</h2>);
            } else if (trimmed.startsWith('### ')) {
                flushList();
                result.push(<h3 key={i}>{trimmed.substring(4)}</h3>);
            } else if (trimmed.startsWith('- ')) {
                inList = true;
                listItems.push(<li key={i}>{trimmed.substring(2)}</li>);
            } else if (/^\d+\.\s/.test(trimmed)) {
                inList = true;
                listItems.push(<li key={i}>{trimmed.replace(/^\d+\.\s/, '')}</li>);
            } else if (trimmed === '') {
                flushList();
            } else {
                flushList();
                result.push(<p key={i}>{trimmed}</p>);
            }
        });
        flushList();
        return result;
    };

    if (loading) {
        return (
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <Skeleton active paragraph={{ rows: 12 }} />
            </div>
        );
    }

    if (!post) {
        return (
            <div style={{ textAlign: 'center', padding: 80 }}>
                <p>帖子不存在或已被删除</p>
                <Button onClick={() => navigate('/')}>返回首页</Button>
            </div>
        );
    }

    const isAuthor = user && user.id === post.author_id;
    const isAdmin = user && user.is_admin;

    return (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
            {/* 返回按钮 */}
            <Button
                type="text"
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate(-1)}
                style={{ marginBottom: 16, color: '#667eea' }}
                id="back-btn"
            >
                返回
            </Button>

            {/* 帖子内容 */}
            <article className="post-detail fade-in-up" id="post-detail">
                {/* 徽章 */}
                <div style={{ marginBottom: 12 }}>
                    {post.is_pinned && (
                        <Tag color="blue" icon={<PushpinOutlined />}>置顶</Tag>
                    )}
                    {post.is_featured && (
                        <Tag color="gold" icon={<StarOutlined />}>精华</Tag>
                    )}
                    <Tag color={post.category?.color || '#667eea'}>
                        {post.category?.name}
                    </Tag>
                </div>

                <h1 className="post-detail-title">{post.title}</h1>

                <div className="post-detail-meta">
                    <div className="post-author">
                        {post.author?.avatar ? (
                            <img
                                className="post-author-avatar"
                                src={post.author.avatar}
                                alt={post.author.nickname}
                                style={{ width: 36, height: 36 }}
                            />
                        ) : (
                            <div className="avatar-placeholder" style={{ width: 36, height: 36 }}>
                                {(post.author?.nickname || '?')[0]}
                            </div>
                        )}
                        <span style={{ fontWeight: 600, fontSize: 15 }}>
                            {post.author?.nickname || post.author?.username}
                        </span>
                    </div>
                    <span className="post-stat">
                        <ClockCircleOutlined /> {dayjs(post.created_at).format('YYYY-MM-DD HH:mm')}
                    </span>
                    <span className="post-stat">
                        <EyeOutlined /> {post.view_count} 阅读
                    </span>
                    <span className="post-stat">
                        <MessageOutlined /> {post.comment_count} 评论
                    </span>
                </div>

                <div className="post-detail-content">
                    {renderContent(post.content)}
                </div>

                <div className="post-detail-actions">
                    <Button
                        type={liked ? 'primary' : 'default'}
                        icon={liked ? <LikeFilled /> : <LikeOutlined />}
                        onClick={handleLike}
                        id="like-btn"
                    >
                        {liked ? '已点赞' : '点赞'} ({likeCount})
                    </Button>

                    {(isAuthor || isAdmin) && (
                        <>
                            <Button
                                icon={<EditOutlined />}
                                onClick={() => navigate(`/create?edit=${post.id}`)}
                                id="edit-btn"
                            >
                                编辑
                            </Button>
                            <Popconfirm
                                title="确定要删除这篇帖子吗？"
                                description="删除后不可恢复"
                                onConfirm={handleDelete}
                                okText="确定"
                                cancelText="取消"
                            >
                                <Button danger icon={<DeleteOutlined />} id="delete-btn">
                                    删除
                                </Button>
                            </Popconfirm>
                        </>
                    )}
                </div>
            </article>

            {/* 评论区 */}
            <CommentSection postId={parseInt(id)} />
        </div>
    );
}

export default PostDetailPage;
