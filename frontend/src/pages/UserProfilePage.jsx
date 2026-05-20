/**
 * 用户个人中心页面
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Avatar, Tabs, Skeleton, Empty, message } from 'antd';
import {
    UserOutlined,
    EditOutlined,
    FileTextOutlined,
    MessageOutlined,
    MailOutlined,
    CalendarOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { authAPI, postAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';
import PostCard from '../components/PostCard';

const { TextArea } = Input;

function UserProfilePage() {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const [form] = Form.useForm();
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [myPosts, setMyPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            message.warning('请先登录');
            navigate('/');
            return;
        }

        form.setFieldsValue({
            nickname: user.nickname,
            bio: user.bio,
            avatar: user.avatar,
        });

        // 获取用户帖子（简单方式：获取全部帖子然后筛选）
        const fetchMyPosts = async () => {
            setPostsLoading(true);
            try {
                const result = await postAPI.list({ page: 1, page_size: 50 });
                const filtered = result.items.filter((p) => p.author_id === user.id);
                setMyPosts(filtered);
            } catch (err) {
                // 已在拦截器处理
            } finally {
                setPostsLoading(false);
            }
        };
        fetchMyPosts();
    }, [user, navigate, form]);

    const handleSave = async (values) => {
        setSaving(true);
        try {
            const result = await authAPI.updateMe(values);
            updateUser(result);
            message.success('个人资料更新成功');
            setEditing(false);
        } catch (err) {
            // 已在拦截器处理
        } finally {
            setSaving(false);
        }
    };

    if (!user) return null;

    const tabItems = [
        {
            key: 'profile',
            label: (
                <span><UserOutlined /> 个人资料</span>
            ),
            children: (
                <div style={{ maxWidth: 500 }}>
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSave}
                        disabled={!editing}
                    >
                        <Form.Item
                            name="nickname"
                            label="昵称"
                            rules={[{ max: 50, message: '昵称最多50个字符' }]}
                        >
                            <Input placeholder="你的昵称" />
                        </Form.Item>

                        <Form.Item
                            name="avatar"
                            label="头像URL"
                            rules={[{ max: 500, message: 'URL最多500个字符' }]}
                        >
                            <Input placeholder="头像图片的URL地址" />
                        </Form.Item>

                        <Form.Item
                            name="bio"
                            label="个人简介"
                            rules={[{ max: 500, message: '简介最多500个字符' }]}
                        >
                            <TextArea rows={3} placeholder="介绍一下自己..." showCount maxLength={500} />
                        </Form.Item>

                        <Form.Item>
                            {editing ? (
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <Button type="primary" htmlType="submit" loading={saving}>
                                        保存
                                    </Button>
                                    <Button onClick={() => setEditing(false)}>取消</Button>
                                </div>
                            ) : (
                                <Button
                                    type="primary"
                                    icon={<EditOutlined />}
                                    onClick={() => setEditing(true)}
                                >
                                    编辑资料
                                </Button>
                            )}
                        </Form.Item>
                    </Form>
                </div>
            ),
        },
        {
            key: 'posts',
            label: (
                <span><FileTextOutlined /> 我的帖子 ({myPosts.length})</span>
            ),
            children: postsLoading ? (
                <Skeleton active paragraph={{ rows: 6 }} />
            ) : myPosts.length > 0 ? (
                <div className="post-list">
                    {myPosts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            ) : (
                <Empty description="暂无帖子" />
            ),
        },
    ];

    return (
        <div style={{ maxWidth: 900, margin: '0 auto' }} className="fade-in-up">
            {/* 用户信息卡片 */}
            <div
                className="card"
                style={{ marginBottom: 24 }}
                id="user-profile-card"
            >
                <div
                    style={{
                        background: 'var(--primary-gradient)',
                        padding: '32px 32px 48px',
                        position: 'relative',
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            top: -50,
                            right: -20,
                            width: 300,
                            height: 300,
                            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
                            borderRadius: '50%',
                        }}
                    />
                </div>
                <div
                    style={{
                        padding: '0 32px 24px',
                        marginTop: -32,
                        position: 'relative',
                        zIndex: 1,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
                        <Avatar
                            size={80}
                            src={user.avatar}
                            icon={<UserOutlined />}
                            style={{
                                border: '4px solid white',
                                backgroundColor: '#667eea',
                                boxShadow: 'var(--shadow-md)',
                            }}
                        />
                        <div style={{ flex: 1, paddingBottom: 4 }}>
                            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: -8, marginTop: 12 }}>
                                {user.nickname || user.username}
                            </h2>
                            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 0 }}>
                                @{user.username}
                            </p>
                        </div>
                    </div>

                    {user.bio && (
                        <p style={{ marginTop: 16, color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>
                            {user.bio}
                        </p>
                    )}

                    <div style={{
                        display: 'flex',
                        gap: 24,
                        marginTop: 16,
                        flexWrap: 'wrap',
                    }}>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                            <MailOutlined style={{ marginRight: 4 }} /> {user.email}
                        </span>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                            <CalendarOutlined style={{ marginRight: 4 }} /> 注册于 {dayjs(user.created_at).format('YYYY-MM-DD')}
                        </span>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                            <FileTextOutlined style={{ marginRight: 4 }} /> {user.post_count} 篇帖子
                        </span>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                            <MessageOutlined style={{ marginRight: 4 }} /> {user.comment_count} 条评论
                        </span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="card" style={{ padding: '16px 24px' }}>
                <Tabs items={tabItems} />
            </div>
        </div>
    );
}

export default UserProfilePage;
