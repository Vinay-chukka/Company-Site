import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ExternalLink, MessageCircle, RotateCcw, X } from 'lucide-react';
import { answerFaq, knowledge, quickActions } from './knowledge.js';
import { whatsappNumber } from '../data/site.js';
import './Chatbot.css';

const welcome = "Hi! 👋 Welcome to PageOrigin. I'm your AI assistant. How can I help you build your digital presence today?";
const privacy = /(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d\s().-]{8,}\d))/i;
const allowed = new Set([
  ...knowledge.projects.map(project => project.url),
  `mailto:${knowledge.email}`, `mailto:${knowledge.supportEmail}`,
]);
const anchorLabels = { '#contact': 'Contact Us', '#services': 'Services', '#projects': 'Projects', '#pricing': 'Pricing', '#project-form': 'Request a Quote' };
const fallback = 'I cannot answer that reliably right now. Please use the contact form at #project-form or email hello@pageorigin.in.';

function MessageText({ text, onNavigate }) {
  const parts = text.split(/(https?:\/\/[^\s]+|#[a-z-]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/gi);
  return parts.map((part, index) => {
    const href = part.startsWith('#') ? part : part.includes('@') && !part.startsWith('http') ? `mailto:${part}` : part;
    const safe = /^#(?:contact|services|projects|pricing|project-form)$/.test(href) || allowed.has(href);
    return safe
      ? <a key={index} href={href} onClick={href.startsWith('#') ? event => { event.preventDefault(); onNavigate(href); } : undefined} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}>{anchorLabels[part] || part}{href.startsWith('http') && <ExternalLink size={12} aria-hidden="true" />}</a>
      : <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export default function Chatbot({ open, onClose }) {
  const [messages, setMessages] = useState([{ role: 'model', text: welcome }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [optionsFor, setOptionsFor] = useState(null);
  const messagesArea = useRef(null);
  const optionsPanel = useRef(null);
  const field = useRef(null);
  const pending = useRef(null);

  useEffect(() => {
    if (open && !window.matchMedia('(max-width: 600px)').matches) field.current?.focus();
  }, [open]);
  useEffect(() => {
    if (open && messagesArea.current) messagesArea.current.scrollTo({ top: messagesArea.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);
  useEffect(() => {
    if (optionsFor !== null) optionsPanel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [optionsFor]);
  useEffect(() => () => pending.current?.abort(), []);

  async function submit(value) {
    const text = value.trim();
    if (!text || busy || text.length > 800) return;
    setOptionsFor(null);
    setInput('');
    const next = [...messages, { role: 'user', text }];
    setMessages(next);
    if (privacy.test(text)) {
      setMessages([...next, { role: 'model', text: 'Please share your phone number or email through our contact form at #project-form, not in the AI chat.' }]);
      return;
    }
    const faq = answerFaq(text);
    if (faq) { setMessages([...next, { role: 'model', text: faq }]); return; }
    setBusy(true);
    const controller = new AbortController();
    pending.current = controller;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text, history: next.slice(-7, -1).filter(item => item.text !== welcome) }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (pending.current === controller) setMessages([...next, { role: 'model', text: typeof data.reply === 'string' ? data.reply : fallback }]);
    } catch {
      if (pending.current === controller) setMessages([...next, { role: 'model', text: fallback }]);
    } finally { if (pending.current === controller) { pending.current = null; setBusy(false); } }
  }

  function restart() {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setInput('');
    setMessages([{ role: 'model', text: welcome }]);
    setOptionsFor(null);
    if (!window.matchMedia('(max-width: 600px)').matches) field.current?.focus();
  }

  function navigateToSection(href) {
    onClose();
    history.replaceState(null, '', href);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  }

  function actionClick(action) {
    if (action.href) navigateToSection(action.href);
    else submit(action.question);
  }

  const lastRequirement = [...messages].reverse().find(item => item.role === 'user')?.text || 'I would like to discuss a website project.';
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello PageOrigin, I'm interested in your services. My requirement: ${lastRequirement.slice(0, 220)}`)}`
    : null;
  const hasAsked = messages.some(item => item.role === 'user');
  const actions = (inline = false) => (
    <div ref={inline ? optionsPanel : undefined} className={'po-chat__actions' + (inline ? ' po-chat__actions--inline' : '')} aria-label="Suggested actions" id={inline ? `po-chat-options-${optionsFor}` : undefined}>
      {quickActions.map(action => <button key={action.label} type="button" onClick={() => { setOptionsFor(null); actionClick(action); }} disabled={busy}>{action.label}</button>)}
    </div>
  );

  return (
    <section className={'po-chat' + (open ? ' po-chat--open' : '')} aria-label="PageOrigin AI Assistant" inert={!open} onKeyDown={event => { if (event.key === 'Escape') { onClose(); event.stopPropagation(); } }}>
      <header className="po-chat__header">
        <span className="po-chat__mark"><MessageCircle size={22} aria-hidden="true" /></span>
        <span className="po-chat__heading"><strong>PageOrigin AI Assistant</strong><small>Virtual assistant · Here to help</small></span>
        <button type="button" title="Restart conversation" aria-label="Restart conversation" onClick={restart}><RotateCcw size={18} /></button>
        <button type="button" title="Minimize chat" aria-label="Minimize chat" onClick={onClose}><X size={20} /></button>
      </header>
      <div ref={messagesArea} className="po-chat__messages" role="log" aria-live="polite" aria-relevant="additions text">
        <p className="po-chat__date">PAGEORIGIN SUPPORT</p>
        {messages.map((item, index) => item.role === 'model' && index > 0 ? (
          <div className="po-chat__reply" key={index}>
            <div className="po-chat__bubble po-chat__bubble--model"><MessageText text={item.text} onNavigate={navigateToSection} /></div>
            <button className="po-chat__options-toggle" type="button" aria-expanded={optionsFor === index} aria-controls={optionsFor === index ? `po-chat-options-${index}` : undefined} onClick={() => setOptionsFor(current => current === index ? null : index)}>
              {optionsFor === index ? 'Hide options' : 'Show options'}
            </button>
            {optionsFor === index && actions(true)}
          </div>
        ) : <div className={'po-chat__bubble po-chat__bubble--' + item.role} key={index}><MessageText text={item.text} onNavigate={navigateToSection} /></div>)}
        {busy && <div className="po-chat__bubble po-chat__bubble--model po-chat__typing" role="status" aria-label="Assistant is typing"><i /><i /><i /></div>}
      </div>
      {!hasAsked && actions()}
      <form className="po-chat__form" onSubmit={event => { event.preventDefault(); submit(input); }}>
        <label className="sr-only" htmlFor="po-chat-input">Ask the PageOrigin AI Assistant</label>
        <input id="po-chat-input" ref={field} value={input} onChange={event => setInput(event.target.value)} maxLength={800} placeholder="Ask about services, pricing..." disabled={busy} tabIndex={open ? 0 : -1} />
        <button type="submit" aria-label="Send message" disabled={!input.trim() || busy}><ArrowUp size={20} /></button>
      </form>
      <p className="po-chat__footer">Powered by PageOrigin AI · <a href="#project-form" onClick={onClose}>Contact form</a>{whatsappHref && <> · <a href={whatsappHref} target="_blank" rel="noopener noreferrer">Preview WhatsApp enquiry</a></>}</p>
    </section>
  );
}
