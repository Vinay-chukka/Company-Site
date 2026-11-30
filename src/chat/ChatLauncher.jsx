import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import './launcher.css';

const Chatbot = lazy(() => import('./Chatbot.jsx'));

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [footerLinksVisible, setFooterLinksVisible] = useState(false);
  const launcher = useRef(null);

  useEffect(() => {
    const footer = document.querySelector('.footer');
    const footerLinks = document.querySelector('.footer-bottom');
    if (!footer || !footerLinks) return;
    const footerObserver = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
    const linksObserver = new IntersectionObserver(([entry]) => setFooterLinksVisible(entry.isIntersecting), {
      rootMargin: '0px 0px 56px 0px',
    });
    footerObserver.observe(footer);
    linksObserver.observe(footerLinks);
    return () => { footerObserver.disconnect(); linksObserver.disconnect(); };
  }, []);

  function closeChat() {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && focused.closest('.po-chat')) focused.blur();
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  function toggle() {
    setLoaded(true);
    if (open) closeChat();
    else {
      launcher.current?.blur();
      setOpen(true);
    }
  }

  return (
    <div className="po-chat-root">
      {loaded && <Suspense fallback={null}><Chatbot open={open} onClose={closeChat} /></Suspense>}
      <button
        ref={launcher}
        type="button"
        className={'po-chat-launcher' + (open ? ' po-chat-launcher--hidden' : '') + (footerVisible ? ' po-chat-launcher--on-footer' : '') + (footerLinksVisible ? ' po-chat-launcher--above-footer-links' : '')}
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
