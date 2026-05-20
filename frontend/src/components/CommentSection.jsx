/**
 * 评论列表组件
 */
import React, { useState, useEffect } from 'react';
import { Button, Input, Skeleton, message } from 'antd';
import {
    LikeOutlined,
    LikeFilled,
    MessageOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';
import { commentAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

const { TextArea } = Input;

function CommentItem({ comment, postId, onRefresh }) {
    const { user } = useAuth();
    const [replyVisible, setReplyVisible] = useState(false);
    const [replyContent, setReplyContent] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [liked, setLiked] = useState(comment.is_liked);
    const [likeCount, setLikeCount] = useState(comment.like_count);

    const handleLike = async (e) => {
        e.stopPropagation();
        if (!user) {
            message.warning('请先登录');
            return;
        }
        try {
            const result = await commentAPI.toggleLike(postId, comment.id);
            setLiked(result.liked);
            setLikeCount(result.like_count);
        } catch (err) {
            // 已在拦截器处理
        }
    };

    const handleReply = async () => {
        if (!replyContent.trim()) {
            message.warning('请输入回复内容');
            return;
        }
        setSubmitting(true);
        try {
            await commentAPI.create(postId, {
                content: replyContent,
                parent_id: comment.id,
            });
            message.success('回复成功');
            setReplyContent('');
            setReplyVisible(false);
            onRefresh?.();
        } catch (err) {
            // 已在拦截器处理
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (e) => {
        e.stopPropagation();
        try {
            await commentAPI.delete(postId, comment.id);
            message.success('评论已删除');
            onRefresh?.();
        } catch (err) {
            // 已在拦截器处理
        }
    };

    return (
        <div className="comment-item" id={`comment-${comment.id}`}>
            <div className="comment-avatar">
                {comment.author?.avatar ? (
                    <img src={comment.author.avatar} alt={comment.author.nickname} />
                ) : (
                    <div className="avatar-placeholder" style={{ width: 40, height: 40 }}>
                        {(comment.author?.nickname || '?')[0]}
                    </div>
                )}
            </div>
            <div className="comment-body">
                <div className="comment-header">
                    <span className="comment-author">
                        {comment.author?.nickname || comment.author?.username}
                    </span>
                    <span className="comment-time">
                        {dayjs(comment.created_at).fromNow()}
                    </span>
                </div>
                <div className="comment-content">{comment.content}</div>
                <div className="comment-actions">
                    <button
                        className={`comment-action-btn ${liked ? 'liked' : ''}`}
                        onClick={handleLike}
                    >
                        {liked ? <LikeFilled /> : <LikeOutlined />}
                        {likeCount > 0 && <span>{likeCount}</span>}
                    </button>
                    {user && (
                        <button
                            className="comment-action-btn"
                            onClick={() => setReplyVisible(!replyVisible)}
                        >
                            <MessageOutlined /> 回复
                        </button>
                    )}
                    {user && (user.id === comment.author_id || user.is_admin) && (
                        <button className="comment-action-btn" onClick={handleDelete}>
                            <DeleteOutlined /> 删除
                        </button>
                    )}
                </div>

                {replyVisible && (
                    <div style={{ marginTop: 12 }}>
                        <TextArea
                            rows={2}
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder={`回复 ${comment.author?.nickname || comment.author?.username}...`}
                            maxLength={2000}
                        />
                        <div style={{ marginTop: 8, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                            <Button size="small" onClick={() => setReplyVisible(false)}>取消</Button>
                            <Button
                                size="small"
                                type="primary"
                                loading={submitting}
                                onClick={handleReply}
                            >
                                回复
                            </Button>
                        </div>
                    </div>
                )}

                {comment.replies && comment.replies.length > 0 && (
                    <div className="comment-replies">
                        {comment.replies.map((reply) => (
                            <CommentItem
                                key={reply.id}
                                comment={reply}
                                postId={postId}
                                onRefresh={onRefresh}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}


function CommentSection({ postId }) {
    const { user } = useAuth();
    const [comments, setComments] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [content, setContent] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchComments = async () => {
        setLoading(true);
        try {
            const result = await commentAPI.list(postId);
            setComments(result.items);
            setTotal(result.total);
        } catch (err) {
            // 已在拦截器处理
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComments();
    }, [postId]);

    const handleSubmit = async () => {
        if (!content.trim()) {
            message.warning('请输入评论内容');
            return;
        }
        setSubmitting(true);
        try {
            await commentAPI.create(postId, { content });
            message.success('评论发表成功');
            setContent('');
            fetchComments();
        } catch (err) {
            // 已在拦截器处理
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="comments-section card" id="comments-section">
            <div className="card-header">
                <h3>
                    <MessageOutlined /> 评论 ({total})
                </h3>
            </div>
            <div className="card-body">
                {user && (
                    <div style={{ marginBottom: 24 }}>
                        <TextArea
                            rows={3}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="写下你的评论..."
                            maxLength={2000}
                            showCount
                        />
                        <div style={{ marginTop: 25, textAlign: 'right' }}>
                            <Button
                                type="primary"
                                loading={submitting}
                                onClick={handleSubmit}
                            >
                                发表评论
                            </Button>
                        </div>
                    </div>
                )}

                {loading ? (
                    <Skeleton active paragraph={{ rows: 4 }} />
                ) : comments.length > 0 ? (
                    comments.map((comment) => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            postId={postId}
                            onRefresh={fetchComments}
                        />
                    ))
                ) : (
                    <div className="empty-state">
                        <p>暂无评论，快来抢沙发吧 🎉</p>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CommentSection;
