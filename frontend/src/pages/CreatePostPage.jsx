/**
 * 发帖/编辑帖子页面
 */
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Form, Input, Select, Button, message } from 'antd';
import { EditOutlined, SendOutlined } from '@ant-design/icons';
import { postAPI, categoryAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';

const { TextArea } = Input;

function CreatePostPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');
    const { user } = useAuth();
    const [form] = Form.useForm();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            message.warning('请先登录');
            navigate('/');
            return;
        }

        const fetchData = async () => {
            setInitialLoading(true);
            try {
                const catRes = await categoryAPI.list();
                setCategories(catRes.items);

                if (editId) {
                    const postRes = await postAPI.get(editId);
                    form.setFieldsValue({
                        title: postRes.title,
                        content: postRes.content,
                        category_id: postRes.category_id,
                    });
                }
            } catch (err) {
                // 已在拦截器处理
            } finally {
                setInitialLoading(false);
            }
        };
        fetchData();
    }, [editId, user, navigate, form]);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            if (editId) {
                await postAPI.update(editId, values);
                message.success('帖子更新成功');
                navigate(`/post/${editId}`);
            } else {
                const result = await postAPI.create(values);
                message.success('帖子发布成功');
                navigate(`/post/${result.id}`);
            }
        } catch (err) {
            // 已在拦截器处理
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-post-page fade-in-up">
            <div className="create-post-card" id="create-post-form">
                <h2 className="create-post-title">
                    <EditOutlined style={{ marginRight: 8 }} />
                    {editId ? '编辑帖子' : '发布新帖子'}
                </h2>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    size="large"
                >
                    <Form.Item
                        name="title"
                        label="帖子标题"
                        rules={[
                            { required: true, message: '请输入帖子标题' },
                            { min: 1, max: 200, message: '标题长度 1-200 字符' },
                        ]}
                    >
                        <Input
                            placeholder="输入一个吸引人的标题..."
                            maxLength={200}
                            showCount
                        />
                    </Form.Item>

                    <Form.Item
                        name="category_id"
                        label="选择版块"
                        rules={[{ required: true, message: '请选择版块' }]}
                    >
                        <Select placeholder="请选择帖子所属版块">
                            {categories.map((cat) => (
                                <Select.Option key={cat.id} value={cat.id}>
                                    <span style={{ color: cat.color || '#667eea', fontWeight: 500 }}>
                                        {cat.name}
                                    </span>
                                    {cat.description && (
                                        <span style={{ color: '#999', fontSize: 12, marginLeft: 8 }}>
                                            {cat.description}
                                        </span>
                                    )}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="content"
                        label="帖子内容"
                        rules={[
                            { required: true, message: '请输入帖子内容' },
                            { min: 1, message: '内容不能为空' },
                        ]}
                    >
                        <TextArea
                            rows={14}
                            placeholder="在这里写下你的想法...&#10;&#10;支持简单的格式：&#10;## 二级标题&#10;### 三级标题&#10;- 无序列表&#10;1. 有序列表"
                            showCount
                            maxLength={10000}
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0 }}>
                        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                            <Button onClick={() => navigate(-1)}>
                                取消
                            </Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                icon={<SendOutlined />}
                            >
                                {editId ? '保存修改' : '发布帖子'}
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
}

export default CreatePostPage;
