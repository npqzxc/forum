/**
 * 页脚组件
 */
import React from 'react';

function AppFooter() {
    return (
        <footer className="app-footer">
            <div className="footer-content">
                <div className="footer-logo">星辰论坛</div>
                <p className="footer-desc">
                    开发者技术交流社区 · 分享知识 · 共同成长
                </p>
                <div className="footer-links">
                    <a className="footer-link" href="#/">首页</a>
                    <a className="footer-link" href="#/">关于我们</a>
                    <a className="footer-link" href="#/">使用条款</a>
                    <a className="footer-link" href="#/">隐私政策</a>
                    <span className="footer-link">© 2024 星辰论坛</span>
                </div>
            </div>
        </footer>
    );
}

export default AppFooter;
