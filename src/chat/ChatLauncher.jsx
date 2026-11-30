import React, { Suspense, lazy, useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import './launcher.css';

const Chatbot = lazy(() => import('./Chatbot.jsx'));

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footerLinks = document.querySelector('.footer-bottom');
    if (!footerLinks) return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting), {
      rootMargin: '0px 0px 56px 0px',
    });
    observer.observe(footerLinks);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    setLoaded(true);
    setOpen(value => !value);
  }

  return (
    <div className="po-chat-root">
      {loaded && <Suspense fallback={null}><Chatbot open={open} onClose={() => setOpen(false)} /></Suspense>}
      <button
        type="button"
        className={'po-chat-launcher' + (open || footerVisible ? ' po-chat-launcher--hidden' : '')}
        aria-label={open ? 'Close PageOrigin AI Assistant' : 'Open PageOrigin AI Assistant'}
        aria-expanded={open}
        onClick={toggle}
      >
        {open ? <X aria-hidden="true" /> : <MessageCircle aria-hidden="true" />}
        <span className="po-chat-launcher__label">Ask PageOrigin AI</span>
      </button>
    </div>
  );
}
