/**
 * 登录/注册弹窗组件
 */
import React, { useState } from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { authAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';

function AuthModal({ open, mode, onModeChange, onClose }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const { login: authLogin } = useAuth();

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            let result;
            if (mode === 'login') {
                result = await authAPI.login({
                    username: values.username,
                    password: values.password,
                });
                message.success('登录成功，欢迎回来！');
            } else {
                result = await authAPI.register({
                    username: values.username,
                    email: values.email,
                    password: values.password,
                    nickname: values.nickname,
                });
                message.success('注册成功，欢迎加入！');
            }

            authLogin(result.access_token, result.user);
            form.resetFields();
            onClose();
        } catch (err) {
            // 错误已在拦截器处理
        } finally {
            setLoading(false);
        }
    };

    const handleModeSwitch = () => {
        form.resetFields();
        onModeChange(mode === 'login' ? 'register' : 'login');
    };

    return (
        <Modal
            open={open}
            onCancel={onClose}
            footer={null}
            width={420}
            destroyOnClose
            className="auth-modal"
            centered
        >
            <h2 className="auth-form-title">
                {mode === 'login' ? '欢迎回来' : '加入星辰论坛'}
            </h2>

            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                size="large"
            >
                <Form.Item
                    name="username"
                    rules={[
                        { required: true, message: '请输入用户名' },
                        { min: 3, message: '用户名至少3个字符' },
                    ]}
                >
                    <Input
                        prefix={<UserOutlined />}
                        placeholder="用户名"
                    />
                </Form.Item>

                {mode === 'register' && (
                    <>
                        <Form.Item
                            name="email"
                            rules={[
                                { required: true, message: '请输入邮箱' },
                                { type: 'email', message: '请输入有效的邮箱地址' },
                            ]}
                        >
                            <Input
                                prefix={<MailOutlined />}
                                placeholder="邮箱地址"
                            />
                        </Form.Item>

                        <Form.Item
                            name="nickname"
                            rules={[{ max: 50, message: '昵称最多50个字符' }]}
                        >
                            <Input
                                prefix={<UserOutlined />}
                                placeholder="昵称（可选）"
                            />
                        </Form.Item>
                    </>
                )}

                <Form.Item
                    name="password"
                    rules={[
                        { required: true, message: '请输入密码' },
                        { min: 6, message: '密码至少6个字符' },
                    ]}
                >
                    <Input.Password
                        prefix={<LockOutlined />}
                        placeholder="密码"
                    />
                </Form.Item>

                {mode === 'register' && (
                    <Form.Item
                        name="confirmPassword"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: '请确认密码' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('password') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('两次密码输入不一致'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="确认密码"
                        />
                    </Form.Item>
                )}

                <Form.Item>
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                        block
                        style={{ height: 44 }}
                    >
                        {mode === 'login' ? '登 录' : '注 册'}
                    </Button>
                </Form.Item>
            </Form>

            <div className="auth-form-switch">
                {mode === 'login' ? (
                    <>还没有账号？<a onClick={handleModeSwitch}>立即注册</a></>
                ) : (
                    <>已有账号？<a onClick={handleModeSwitch}>立即登录</a></>
                )}
            </div>
        </Modal>
    );
}

export default AuthModal;
