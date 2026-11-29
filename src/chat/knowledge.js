// Public business facts from the PageOrigin site. Keep prices and links in sync
// with src/data when changing the website. Do not add private client details.
export const knowledge = {
  name: 'PageOrigin',
  description: 'PageOrigin is a web design and development studio based in Hyderabad, India.',
  services: [
    'Business Websites', 'Portfolios', 'Digital Invitations',
    'Digital Profiles', 'Landing Pages', 'Custom Websites',
  ],
  prices: [
    { name: 'Launch', startingAt: 1999 },
    { name: 'Elevate', startingAt: 7999 },
    { name: 'Signature', startingAt: 12999 },
  ],
  pricingNote: 'These are starting estimates. Final pricing and inclusions depend on the project requirements and will be confirmed in a quotation.',
  projects: [
    { name: 'Wedding Invitation', url: 'https://sainathreddy-manisha.vercel.app/' },
    { name: 'Sai Developer Portfolio', url: 'https://sai-portfolio.pageorigin.in/' },
    { name: 'SVE Works Business Website', url: 'https://sveworks.vercel.app/' },
    { name: 'SKML Fabrications', url: 'https://skml.vercel.app/' },
  ],
  email: 'hello@pageorigin.in',
  supportEmail: 'support@pageorigin.in',
  instagram: 'https://www.instagram.com/pageorigin.in/',
  note: 'Project examples are displayed as concepts on the site. Do not claim unverified client counts, deadlines, reviews, or discounts.',
};

export const quickActions = [
  { label: 'Explore Services', href: '#services' },
  { label: 'Website Pricing', question: 'What are your website prices?' },
  { label: 'Wedding Invitations', question: 'Tell me about digital wedding invitations' },
  { label: 'Business Websites', question: 'What business websites do you create?' },
  { label: 'View Projects', href: '#projects' },
  { label: 'Get a Free Quote', href: '#project-form' },
  { label: 'Talk to Our Team', href: '#contact' },
];

export function detectLanguage(message) {
  if (/[\u0c00-\u0c7f]/u.test(message) || /\b(enti|ela|chey|kavali|untunda|nak(u|i)|me(e|ku)|telugu)\b/i.test(message)) return 'te';
  if (/[\u0900-\u097f]/u.test(message) || /\b(kya|kaise|chahiye|mujhe|aap|hindi)\b/i.test(message)) return 'hi';
  return 'en';
}

const money = value => `₹${new Intl.NumberFormat('en-IN').format(value)}`;
const priceList = knowledge.prices.map(plan => `${plan.name}: ${money(plan.startingAt)}`).join(' · ');
const projectList = knowledge.projects.map(project => `${project.name}: ${project.url}`).join('\n');

// Return null for questions that need AI understanding. These answers also work
// without an API key or when the service is unavailable.
export function answerFaq(message) {
  const q = message.toLowerCase().trim();
  const lang = detectLanguage(message);
  if (/^(hi|hello|hey|namaste|namaskaram|హాయ్|నమస్తే|नमस्ते)[! .]*$/iu.test(q)) {
    return lang === 'te' ? 'హాయ్! PageOrigin సేవలు, ధరలు, లేదా ప్రాజెక్టుల గురించి అడగండి.' : lang === 'hi' ? 'नमस्ते! PageOrigin की सेवाओं, कीमतों या प्रोजेक्ट के बारे में पूछें।' : 'Hello! Ask me about PageOrigin services, prices, projects, or how to request a quote.';
  }
  if (/\b(prices?|pricing|costs?|rates?|budget|packages?|plans?|entha|kharcha|kimat)\b|ధర|ధరలు|ధరెంత|कीमत|दाम/u.test(q)) {
    if (lang === 'te') return `మా ప్రారంభ ధరలు: ${priceList}. తుది ధర మీ అవసరాలపై ఆధారపడి ఉంటుంది. వివరాల కోసం #project-form లో సంప్రదించండి.`;
    if (lang === 'hi') return `हमारी शुरुआती कीमतें: ${priceList}. अंतिम कीमत आपकी ज़रूरतों पर निर्भर करेगी। कोटेशन के लिए #project-form पर संपर्क करें।`;
    return `Our starting prices are ${priceList}. ${knowledge.pricingNote} Request a quote at #project-form.`;
  }
  if (/\b(wedding|invitation|marriage|pelli|shadi|shaadi)\b|పెళ్లి|शादी/u.test(q)) {
    if (lang === 'te') return `షేర్ చేయగల డిజిటల్ వెడ్డింగ్ ఇన్విటేషన్లు తయారు చేస్తాము. మా నమూనా: ${knowledge.projects[0].url}. మీ తేదీ, వివరాలు చెప్పి #project-form ద్వారా కోట్ అడగండి.`;
    if (lang === 'hi') return `हम शेयर करने योग्य डिजिटल वेडिंग इनविटेशन बनाते हैं। नमूना: ${knowledge.projects[0].url}. कोटेशन के लिए #project-form पर संपर्क करें।`;
    return `We create shareable digital invitations with event details, photos and directions. See an example: ${knowledge.projects[0].url}. Tell us your requirements at #project-form for a quote.`;
  }
  if (/\b(service|services|website|websites|portfolio|landing page|digital profile|em chestaru|kya banate)\b|సేవలు|सेवाएं/u.test(q)) {
    if (lang === 'te') return `PageOrigin సేవలు: ${knowledge.services.join(', ')}. మీకు ఏ రకమైన వెబ్‌సైట్ కావాలో చెప్పండి.`;
    if (lang === 'hi') return `PageOrigin की सेवाएँ: ${knowledge.services.join(', ')}. आपको किस तरह की वेबसाइट चाहिए?`;
    return `We create ${knowledge.services.join(', ')}. Tell me what you have in mind and I can guide you to the right service.`;
  }
  if (/\b(project|projects|demo|sample|work|templates?)\b|నమూనా|प्रोजेक्ट/u.test(q)) {
    return `${lang === 'te' ? 'మా నమూనాలు' : lang === 'hi' ? 'हमारे नमूने' : 'Explore our project examples'}:\n${projectList}`;
  }
  if (/\b(contact|human|team|email|support|whatsapp|call|quote|enquir|talk)\b|సంప్రదించ|संपर्क/u.test(q)) {
    if (lang === 'te') return `మా టీమ్‌తో మాట్లాడడానికి #project-form లో వివరాలు పంపండి లేదా ${knowledge.email} కు ఈమెయిల్ చేయండి. WhatsApp లింక్ #contact లో ఉంది.`;
    if (lang === 'hi') return `हमारी टीम से संपर्क के लिए #project-form पर लिखें या ${knowledge.email} पर ईमेल करें। WhatsApp लिंक #contact पर है।`;
    return `You can contact our team through #project-form, email ${knowledge.email}, or use the WhatsApp link in #contact. Please share personal details only through those channels.`;
  }
  return null;
}
