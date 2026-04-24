import { useNavigate } from "react-router-dom";
import { Sparkles, Zap, Brain, BarChart3, Users, Building2, ChevronRight, Sun, Moon, ArrowRight } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback.jsx";
import { useTheme } from "../contexts/ThemeContext.jsx";
import { FaWhatsapp, FaInstagram, FaFacebook } from "react-icons/fa";

const logoImg = "/logo.png";
const HERO_IMG = "https://images.unsplash.com/photo-1683758507025-6e74ad3ca1e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjBpbnRlcmlvciUyMGRhcmslMjBjaW5lbWF0aWMlMjBkcmFtYXRpYyUyMHdlaWdodHN8ZW58MXx8fHwxNzcxNTM3NjUwfDA&ixlib=rb-4.1.0&q=80&w=1080";

const getStyles = (isDark) => {
  const d = isDark;
  return `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=Barlow+Condensed:wght@600;700;800&display=swap');

  .fm-root * { box-sizing: border-box; margin: 0; padding: 0; }

  .fm-root {
    font-family: 'DM Sans', sans-serif;
    background: ${d ? "#080808" : "#F7F7F7"};
    color: ${d ? "#FFFFFF" : "#111111"};
    overflow-x: hidden;
    min-height: 100vh;
  }

  .fm-root ::-webkit-scrollbar { width: 3px; }
  .fm-root ::-webkit-scrollbar-track { background: ${d ? "#080808" : "#F0F0F0"}; }
  .fm-root ::-webkit-scrollbar-thumb { background: #FF1A2E; border-radius: 2px; }

  .fm-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 56px; height: 56px;
    background: ${d ? "rgba(8,8,8,0.92)" : "rgba(247,247,247,0.94)"};
    border-bottom: 1px solid ${d ? "rgba(255,26,46,0.1)" : "rgba(0,0,0,0.07)"};
    backdrop-filter: blur(20px);
  }
  .fm-nav-logo {
    display: flex; align-items: center; gap: 10px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px; letter-spacing: 3px;
    color: ${d ? "#FFFFFF" : "#111111"};
  }
  .fm-nav-logo img { width: 30px; height: 30px; filter: drop-shadow(0 0 8px rgba(255,26,46,0.45)); }
  .fm-nav-links { display: flex; align-items: center; gap: 36px; }
  .fm-nav-link {
    font-size: 13px; font-weight: 500;
    color: ${d ? "#777" : "#888"};
    text-decoration: none; transition: color 0.2s;
    cursor: pointer; background: none; border: none;
    font-family: 'DM Sans', sans-serif;
  }
  .fm-nav-link:hover { color: ${d ? "#FFF" : "#111"}; }
  .fm-nav-right { display: flex; align-items: center; gap: 10px; }
  .fm-icon-btn {
    width: 36px; height: 36px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: ${d ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"};
    border: 1px solid ${d ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"};
    color: ${d ? "#777" : "#888"}; cursor: pointer; transition: all 0.2s;
  }
  .fm-icon-btn:hover { border-color: #FF1A2E; color: #FF1A2E; }
  .fm-btn-red {
    font-family: 'DM Sans', sans-serif;
    font-size: 13px; font-weight: 600;
    padding: 9px 22px; border-radius: 8px;
    background: #FF1A2E; color: #FFF; border: none; cursor: pointer;
    transition: all 0.2s; box-shadow: 0 0 16px rgba(255,26,46,0.35);
  }
  .fm-btn-red:hover { box-shadow: 0 0 28px rgba(255,26,46,0.6); transform: translateY(-1px); }

  .fm-hero {
    position: relative; min-height: 100vh;
    display: flex; align-items: center; justify-content: center;
    text-align: center; overflow: hidden;
  }
  .fm-hero-bg { position: absolute; inset: 0; }
  .fm-hero-bg img {
    width: 100%; height: 100%; object-fit: cover;
    filter: ${d ? "brightness(0.25) saturate(0.35)" : "brightness(0.58) saturate(0.8) contrast(1.04)"};
  }
  .fm-hero-bg::after {
    content: ''; position: absolute; inset: 0;
    background: ${d
      ? "linear-gradient(180deg, rgba(8,8,8,0.55) 0%, rgba(8,8,8,0.25) 50%, rgba(8,8,8,0.9) 100%)"
      : "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.18) 45%, rgba(247,247,247,0.9) 100%)"};
  }
  .fm-hero-content {
    position: relative; z-index: 2;
    padding: 100px 24px 80px; max-width: 820px; margin: 0 auto;
    display: flex; flex-direction: column; align-items: center;
  }
  .fm-hero-badge {
    display: inline-flex; align-items: center; gap: 7px;
    font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase;
    color: #FF1A2E; padding: 6px 16px; border-radius: 100px;
    border: 1px solid rgba(255,26,46,0.3); background: rgba(255,26,46,0.06);
    margin-bottom: 28px; animation: fadeUp 0.6s ease both;
  }
  .fm-hero-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(72px, 12vw, 148px);
    line-height: 0.9; letter-spacing: 3px; color: ${d ? "#FFFFFF" : "#111111"};
    margin-bottom: 8px; animation: fadeUp 0.7s ease 0.08s both;
  }
  .fm-hero-title-accent {
    display: block; color: #FF1A2E;
    text-shadow: 0 0 50px rgba(255,26,46,0.5), 0 0 100px rgba(255,26,46,0.15);
    animation: fadeUp 0.7s ease 0.14s both;
  }
  .fm-hero-tagline {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(26px, 4vw, 48px); letter-spacing: 7px;
    color: ${d ? "rgba(255,255,255,0.2)" : "rgba(17,17,17,0.45)"}; margin-bottom: 28px;
    animation: fadeUp 0.7s ease 0.18s both;
  }
  .fm-hero-desc {
    font-size: 16px; font-weight: 300; line-height: 1.75;
    color: ${d ? "rgba(255,255,255,0.55)" : "rgba(17,17,17,0.72)"}; max-width: 460px; margin-bottom: 40px;
    animation: fadeUp 0.7s ease 0.22s both;
  }
  .fm-hero-ctas {
    display: flex; align-items: center; gap: 14px; margin-bottom: 56px;
    animation: fadeUp 0.7s ease 0.26s both;
  }
  .fm-btn-outline {
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
    padding: 9px 22px; border-radius: 8px; background: transparent;
    color: ${d ? "rgba(255,255,255,0.65)" : "rgba(17,17,17,0.82)"};
    border: 1px solid ${d ? "rgba(255,255,255,0.2)" : "rgba(17,17,17,0.2)"};
    cursor: pointer; transition: all 0.2s;
  }
  .fm-btn-outline:hover {
    border-color: ${d ? "rgba(255,255,255,0.4)" : "rgba(17,17,17,0.36)"};
    color: ${d ? "#FFF" : "#111"};
  }
  .fm-hero-stats {
    display: flex; align-items: stretch; gap: 0;
    border: 1px solid ${d ? "rgba(255,255,255,0.1)" : "rgba(17,17,17,0.12)"}; border-radius: 14px; overflow: hidden;
    background: ${d ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.72)"}; backdrop-filter: blur(12px);
    animation: fadeUp 0.7s ease 0.3s both;
  }
  .fm-stat { padding: 18px 32px; text-align: center; border-right: 1px solid ${d ? "rgba(255,255,255,0.07)" : "rgba(17,17,17,0.1)"}; }
  .fm-stat:last-child { border-right: none; }
  .fm-stat-val {
    font-family: 'Bebas Neue', sans-serif; font-size: 36px; letter-spacing: 1px;
    color: ${d ? "#FFF" : "#111"}; line-height: 1; text-shadow: 0 0 20px rgba(255,26,46,0.22);
  }
  .fm-stat-lbl {
    font-size: 10px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase;
    color: ${d ? "rgba(255,255,255,0.35)" : "rgba(17,17,17,0.55)"}; margin-top: 3px;
  }

  .fm-ticker {
    height: 40px; background: #FF1A2E;
    overflow: hidden; display: flex; align-items: center;
  }
  .fm-ticker-track { display: flex; animation: ticker 22s linear infinite; white-space: nowrap; }
  .fm-ticker-item {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 12px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase;
    color: rgba(255,255,255,0.88); padding: 0 36px;
    display: flex; align-items: center; gap: 14px;
  }
  .fm-ticker-dot { width: 3px; height: 3px; border-radius: 50%; background: rgba(255,255,255,0.4); }

  .fm-section { padding: 100px 56px; background: ${d ? "#080808" : "#F7F7F7"}; }
  .fm-section.alt {
    background: ${d ? "#0D0D0D" : "#EFEFEF"};
    border-top: 1px solid ${d ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"};
    border-bottom: 1px solid ${d ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"};
  }
  .fm-section-inner { max-width: 1100px; margin: 0 auto; }
  .fm-section-header { text-align: center; margin-bottom: 60px; }
  .fm-eyebrow {
    display: inline-flex; align-items: center; gap: 10px;
    font-size: 11px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase;
    color: #FF1A2E; margin-bottom: 14px;
  }
  .fm-eyebrow::before, .fm-eyebrow::after {
    content: ''; display: block; width: 22px; height: 1px;
    background: #FF1A2E; box-shadow: 0 0 6px rgba(255,26,46,0.5);
  }
  .fm-section-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(44px, 6vw, 80px); letter-spacing: 2px; line-height: 0.95;
    color: ${d ? "#FFF" : "#111"}; margin-bottom: 14px;
  }
  .fm-section-title span { color: #FF1A2E; text-shadow: 0 0 30px rgba(255,26,46,0.3); }
  .fm-section-sub {
    font-size: 15px; font-weight: 300; line-height: 1.7;
    color: ${d ? "#666" : "#999"}; max-width: 460px; margin: 0 auto;
  }

  .fm-features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .fm-feature-card {
    background: ${d ? "#111" : "#FFF"};
    border: 1px solid ${d ? "#1E1E1E" : "#E4E4E4"};
    border-radius: 16px; padding: 36px 28px;
    position: relative; overflow: hidden;
    transition: border-color 0.3s, box-shadow 0.3s;
  }
  .fm-feature-card:hover { border-color: rgba(255,26,46,0.3); box-shadow: 0 4px 32px rgba(255,26,46,0.06); }
  .fm-feature-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, #FF1A2E, transparent);
    opacity: 0; transition: opacity 0.3s;
  }
  .fm-feature-card:hover::before { opacity: 1; }
  .fm-feature-num {
    font-family: 'Bebas Neue', sans-serif; font-size: 80px;
    color: ${d ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)"};
    position: absolute; top: 8px; right: 16px; line-height: 1; pointer-events: none;
  }
  .fm-feature-icon-wrap {
    width: 46px; height: 46px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(255,26,46,0.08); color: #FF1A2E; margin-bottom: 18px;
    border: 1px solid rgba(255,26,46,0.15);
  }
  .fm-feature-badge {
    font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
    color: #FF1A2E; display: inline-block; margin-bottom: 10px;
  }
  .fm-feature-title {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 20px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase;
    color: ${d ? "#FFF" : "#111"}; margin-bottom: 10px;
  }
  .fm-feature-desc { font-size: 14px; font-weight: 300; line-height: 1.7; color: ${d ? "#666" : "#888"}; }

  .fm-roles-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; max-width: 780px; margin: 0 auto; }
  .fm-role-card {
    border-radius: 18px; padding: 40px 36px;
    border: 1px solid ${d ? "#1E1E1E" : "#E0E0E0"};
    background: ${d ? "#111" : "#FFF"};
    transition: border-color 0.3s, box-shadow 0.3s; display: flex; flex-direction: column;
  }
  .fm-role-card:hover { border-color: rgba(255,26,46,0.2); box-shadow: 0 8px 40px ${d ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.06)"}; }
  .fm-role-card.featured {
    border-color: rgba(255,26,46,0.28);
    background: ${d ? "#110808" : "#FFF8F8"};
    box-shadow: 0 0 40px rgba(255,26,46,0.05);
  }
  .fm-role-tag {
    font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase;
    color: #FFF; background: #FF1A2E; padding: 4px 12px; border-radius: 100px;
    display: inline-block; margin-bottom: 24px; align-self: flex-start;
    box-shadow: 0 0 12px rgba(255,26,46,0.3);
  }
  .fm-role-spacer { height: 30px; margin-bottom: 24px; }
  .fm-role-icon-wrap {
    width: 52px; height: 52px; border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    border: 1px solid ${d ? "#222" : "#E4E4E4"};
    background: ${d ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"};
    color: ${d ? "#CCC" : "#555"}; margin-bottom: 18px;
  }
  .fm-role-card.featured .fm-role-icon-wrap { border-color: rgba(255,26,46,0.2); background: rgba(255,26,46,0.07); color: #FF1A2E; }
  .fm-role-title { font-family: 'Bebas Neue', sans-serif; font-size: 42px; letter-spacing: 2px; color: ${d ? "#FFF" : "#111"}; margin-bottom: 10px; }
  .fm-role-desc { font-size: 14px; font-weight: 300; line-height: 1.7; color: ${d ? "#666" : "#888"}; margin-bottom: 24px; flex: 1; }
  .fm-role-list { list-style: none; margin-bottom: 28px; display: flex; flex-direction: column; gap: 7px; }
  .fm-role-list li { font-size: 13px; font-weight: 400; color: ${d ? "#777" : "#888"}; display: flex; align-items: center; gap: 9px; }
  .fm-role-list li::before { content: ''; width: 16px; height: 1px; flex-shrink: 0; background: #FF1A2E; box-shadow: 0 0 5px rgba(255,26,46,0.4); }
  .fm-btn-role-primary {
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
    padding: 12px 24px; border-radius: 10px; background: #FF1A2E; color: #FFF; border: none; cursor: pointer;
    transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
    box-shadow: 0 0 18px rgba(255,26,46,0.3);
  }
  .fm-btn-role-primary:hover { box-shadow: 0 0 32px rgba(255,26,46,0.55); transform: translateY(-1px); }
  .fm-btn-role-secondary {
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
    padding: 12px 24px; border-radius: 10px; background: transparent;
    color: ${d ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)"};
    border: 1px solid ${d ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"};
    cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .fm-btn-role-secondary:hover { border-color: ${d ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.2)"}; color: ${d ? "#FFF" : "#111"}; }

  .fm-community {
    padding: 100px 56px;
    background: ${d ? "#0D0D0D" : "#EFEFEF"};
    border-top: 1px solid ${d ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"};
    border-bottom: 1px solid ${d ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"};
  }
  .fm-community-inner { max-width: 900px; margin: 0 auto; text-align: center; }
  .fm-community-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 52px; }
  .fm-community-card {
    border-radius: 18px; padding: 36px 28px;
    background: ${d ? "#111" : "#FFF"};
    border: 1px solid ${d ? "#1E1E1E" : "#E4E4E4"};
    display: flex; flex-direction: column; align-items: center; gap: 14px;
    text-decoration: none; transition: border-color 0.3s, transform 0.2s, box-shadow 0.3s; cursor: pointer;
  }
  .fm-community-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.15); }
  .fm-community-card.whatsapp:hover { border-color: #25D366; box-shadow: 0 12px 40px rgba(37,211,102,0.1); }
  .fm-community-card.instagram:hover { border-color: #E1306C; box-shadow: 0 12px 40px rgba(225,48,108,0.1); }
  .fm-community-card.facebook:hover { border-color: #1877F2; box-shadow: 0 12px 40px rgba(24,119,242,0.1); }
  .fm-community-icon { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; }
  .fm-community-icon.whatsapp { background: rgba(37,211,102,0.1); }
  .fm-community-icon.instagram { background: rgba(225,48,108,0.1); }
  .fm-community-icon.facebook { background: rgba(24,119,242,0.1); }
  .fm-community-title { font-family: 'Barlow Condensed', sans-serif; font-size: 18px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: ${d ? "#FFF" : "#111"}; }
  .fm-community-desc { font-size: 13px; font-weight: 300; line-height: 1.6; color: ${d ? "#666" : "#999"}; text-align: center; }
  .fm-community-btn { font-size: 12px; font-weight: 600; letter-spacing: 1px; padding: 8px 20px; border-radius: 100px; border: none; cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; margin-top: 4px; }
  .fm-community-btn.whatsapp { background: rgba(37,211,102,0.12); color: #25D366; }
  .fm-community-btn.whatsapp:hover { background: #25D366; color: #FFF; }
  .fm-community-btn.instagram { background: rgba(225,48,108,0.12); color: #E1306C; }
  .fm-community-btn.instagram:hover { background: #E1306C; color: #FFF; }
  .fm-community-btn.facebook { background: rgba(24,119,242,0.12); color: #1877F2; }
  .fm-community-btn.facebook:hover { background: #1877F2; color: #FFF; }
  .fm-community-members {
    display: inline-flex; align-items: center; gap: 8px;
    margin-top: 40px; padding: 10px 20px; border-radius: 100px;
    background: ${d ? "rgba(255,26,46,0.06)" : "rgba(255,26,46,0.05)"};
    border: 1px solid rgba(255,26,46,0.2); font-size: 13px; font-weight: 500;
    color: ${d ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)"};
  }
  .fm-community-members span { color: #FF1A2E; font-weight: 700; }

  .fm-cta-section {
    margin: 0 56px 80px; border-radius: 20px; padding: 80px 40px;
    text-align: center; position: relative; overflow: hidden;
    background: ${d ? "#0F0505" : "#FFF5F5"};
    border: 1px solid rgba(255,26,46,0.18);
  }
  .fm-cta-section::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,26,46,0.5), transparent); }
  .fm-cta-section::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(255,26,46,0.06) 0%, transparent 65%); pointer-events: none; }
  .fm-cta-title { font-family: 'Bebas Neue', sans-serif; font-size: clamp(52px, 8vw, 108px); letter-spacing: 3px; line-height: 0.9; color: ${d ? "#FFF" : "#111"}; margin-bottom: 20px; position: relative; z-index: 1; }
  .fm-cta-title span { color: #FF1A2E; text-shadow: 0 0 40px rgba(255,26,46,0.4); }
  .fm-cta-sub { font-size: 15px; font-weight: 300; line-height: 1.7; color: ${d ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)"}; margin-bottom: 36px; position: relative; z-index: 1; }

  .fm-footer {
    border-top: 1px solid ${d ? "#151515" : "#E0E0E0"};
    padding: 60px 56px 40px; display: flex; flex-direction: column; gap: 40px;
    background: ${d ? "#080808" : "#F7F7F7"};
  }
  .fm-footer-top { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px; max-width: 1200px; margin: 0 auto; width: 100%; }
  .fm-footer-col h4 { font-family: 'Barlow Condensed', sans-serif; font-size: 14px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: ${d ? "#FFF" : "#111"}; margin-bottom: 18px; }
  .fm-footer-col a, .fm-footer-col button { display: block; font-size: 13px; color: ${d ? "#666" : "#888"}; text-decoration: none; margin-bottom: 10px; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: color 0.2s; }
  .fm-footer-col a:hover, .fm-footer-col button:hover { color: #FF1A2E; }
  .fm-footer-brand { display: flex; flex-direction: column; gap: 14px; }
  .fm-footer-logo { display: flex; align-items: center; gap: 9px; font-family: 'Bebas Neue', sans-serif; font-size: 18px; letter-spacing: 3px; color: ${d ? "#FFF" : "#111"}; }
  .fm-footer-logo img { width: 24px; height: 24px; filter: drop-shadow(0 0 5px rgba(255,26,46,0.35)); }
  .fm-footer-desc { font-size: 13px; color: ${d ? "#555" : "#999"}; line-height: 1.6; }
  .fm-footer-bottom { border-top: 1px solid ${d ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.08)"}; padding-top: 28px; display: flex; align-items: center; justify-content: space-between; max-width: 1200px; margin: 0 auto; width: 100%; }
  .fm-footer-copy { font-size: 12px; color: ${d ? "#444" : "#BBB"}; }
  .fm-footer-bottom-links { display: flex; gap: 24px; }
  .fm-footer-link { font-size: 12px; color: ${d ? "#666" : "#999"}; text-decoration: none; transition: color 0.2s; }
  .fm-footer-link:hover { color: #FF1A2E; }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }

  @media (max-width: 768px) {
    .fm-nav { padding: 0 20px; }
    .fm-nav-links { display: none; }
    .fm-features-grid, .fm-roles-grid, .fm-community-cards { grid-template-columns: 1fr; }
    .fm-section { padding: 72px 20px; }
    .fm-community { padding: 72px 20px; }
    .fm-cta-section { margin: 0 20px 60px; padding: 60px 24px; }
    .fm-footer { padding: 48px 20px 32px; }
    .fm-footer-top { grid-template-columns: 1fr; gap: 32px; }
    .fm-footer-bottom { flex-direction: column; gap: 20px; text-align: center; }
    .fm-footer-bottom-links { flex-wrap: wrap; justify-content: center; }
    .fm-hero-stats { flex-direction: column; }
    .fm-stat { border-right: none; border-bottom: 1px solid ${d ? "rgba(255,255,255,0.07)" : "rgba(17,17,17,0.1)"}; }
    .fm-stat:last-child { border-bottom: none; }
  }
  `;
};

export function Landing() {
  const navigate = useNavigate();
  const { toggleTheme, isDark } = useTheme();

  const tickerItems = [
    "Professional Gym Management", "Smart Booking System", "Revenue Forecasting",
    "Peak Hour Prediction", "Tunisia Nationwide", "Real-Time Analytics",
  ];

  const communityCards = [
    { type: "whatsapp", icon: <FaWhatsapp size={28} color="#25D366" />, title: "WhatsApp Group", desc: "Join our active community group. Get tips, updates, and connect with gym owners across Tunisia.", btn: "Join Group", link: "https://chat.whatsapp.com/flexmatch-tunisia" },
    { type: "instagram", icon: <FaInstagram size={28} color="#E1306C" />, title: "Instagram", desc: "Follow us for daily fitness inspiration, platform updates, and success stories from our members.", btn: "Follow Us", link: "https://instagram.com/flexmatch.tn" },
    { type: "facebook", icon: <FaFacebook size={28} color="#1877F2" />, title: "Facebook Page", desc: "Like our page to stay up to date with new gym listings, features, and community events.", btn: "Like Page", link: "https://facebook.com/flexmatch.tn" },
  ];

  return (
    <div className="fm-root">
      <style>{getStyles(isDark)}</style>

      {/* NAVBAR */}
      <nav className="fm-nav">
        <div className="fm-nav-logo">
          <img src={logoImg} alt="FlexMatch" />
          <span>FlexMatch</span>
        </div>
        <div className="fm-nav-links">
          <button className="fm-nav-link" onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}>Features</button>
          <button className="fm-nav-link" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}>How it works</button>
          <button className="fm-nav-link" onClick={() => document.getElementById("community")?.scrollIntoView({ behavior: "smooth" })}>Community</button>
        </div>
        <div className="fm-nav-right">
          <button className="fm-icon-btn" onClick={toggleTheme}>
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button className="fm-btn-red" onClick={() => navigate("/login")}>Login</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="fm-hero">
        <div className="fm-hero-bg">
          <ImageWithFallback src={HERO_IMG} alt="Gym" />
        </div>
        <div className="fm-hero-content">
          <div className="fm-hero-badge"><Sparkles size={11} /> Premium · Tunisia · 2026</div>
          <h1 className="fm-hero-title">
            No Limits.
            <span className="fm-hero-title-accent">No Excuses.</span>
          </h1>
          <div className="fm-hero-tagline">Train Different.</div>
          <p className="fm-hero-desc">
            FlexMatch connects gym owners and athletes across Tunisia with professional scheduling, smart booking, and real-time analytics — all in one platform.
          </p>
          <div className="fm-hero-ctas">
            <button className="fm-btn-red" style={{ fontSize: "14px", padding: "12px 28px", borderRadius: "10px" }} onClick={() => navigate("/register")}>
              Get Started Free <ChevronRight size={15} style={{ display: "inline", verticalAlign: "middle" }} />
            </button>
            <button className="fm-btn-outline" onClick={() => navigate("/login")}>Sign In</button>
          </div>
          <div className="fm-hero-stats">
            {[["500+", "Gyms"], ["12K+", "Members"], ["98%", "Satisfaction"], ["TN", "Nationwide"]].map(([val, lbl]) => (
              <div key={lbl} className="fm-stat">
                <div className="fm-stat-val">{val}</div>
                <div className="fm-stat-lbl">{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="fm-ticker">
        <div className="fm-ticker-track">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span key={i} className="fm-ticker-item">{item}<span className="fm-ticker-dot" /></span>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="fm-section">
        <div className="fm-section-inner">
          <div className="fm-section-header">
            <div className="fm-eyebrow">Core Capabilities</div>
            <h2 className="fm-section-title">Built to <span>Dominate</span></h2>
            <p className="fm-section-sub">Intelligent tools that adapt and evolve with your gym — and your goals.</p>
          </div>
          <div className="fm-features-grid">
            {[
              { num: "01", icon: <Brain size={22} />, badge: "Smart Match", title: "Smart Recommendations", desc: "Personalized gym and class suggestions based on your goals, location, and schedule." },
              { num: "02", icon: <BarChart3 size={22} />, badge: "Revenue Insights", title: "Revenue Forecasting", desc: "Advanced revenue predictions help gym owners plan capacity, staffing, and promotions weeks in advance." },
              { num: "03", icon: <Zap size={22} />, badge: "Live Intelligence", title: "Peak Hour Prediction", desc: "Real-time occupancy tracking tells athletes when to visit and helps owners maximize capacity intelligently." },
            ].map((f) => (
              <div key={f.title} className="fm-feature-card">
                <div className="fm-feature-num">{f.num}</div>
                <div className="fm-feature-icon-wrap">{f.icon}</div>
                <div className="fm-feature-badge">{f.badge}</div>
                <div className="fm-feature-title">{f.title}</div>
                <p className="fm-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="fm-section alt">
        <div className="fm-section-inner">
          <div className="fm-section-header">
            <div className="fm-eyebrow">Two Portals</div>
            <h2 className="fm-section-title">One <span>Platform</span></h2>
            <p className="fm-section-sub">Designed for every stakeholder in the fitness ecosystem.</p>
          </div>
          <div className="fm-roles-grid">
            {[
              { icon: <Users size={26} />, role: "Athlete", desc: "Browse gyms by proximity, book sessions instantly, track your fitness journey, and get personalized recommendations tailored to your goals.", actions: ["Discover gyms near you", "Book sessions instantly", "Smart support access", "Track your progress"], cta: "Join as Athlete", featured: true },
              { icon: <Building2 size={26} />, role: "Gym Owner", desc: "List your gym, manage services, handle reservations, monitor revenue, and grow your business with advanced operational insights.", actions: ["List & manage your gym", "Handle all bookings", "Revenue analytics", "Forecasting tools"], cta: "Register Your Gym", featured: false },
            ].map((card) => (
              <div key={card.role} className={`fm-role-card${card.featured ? " featured" : ""}`}>
                {card.featured ? <div className="fm-role-tag">Most Popular</div> : <div className="fm-role-spacer" />}
                <div className="fm-role-icon-wrap">{card.icon}</div>
                <div className="fm-role-title">{card.role}</div>
                <p className="fm-role-desc">{card.desc}</p>
                <ul className="fm-role-list">{card.actions.map(a => <li key={a}>{a}</li>)}</ul>
                <button className={card.featured ? "fm-btn-role-primary" : "fm-btn-role-secondary"} onClick={() => navigate("/register")}>
                  {card.cta} <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY */}
      <section id="community" className="fm-community">
        <div className="fm-community-inner">
          <div className="fm-section-header">
            <div className="fm-eyebrow">Join the Community</div>
            <h2 className="fm-section-title">Stay <span>Connected</span></h2>
            <p className="fm-section-sub">Join thousands of gym owners and fitness lovers already in our community across Tunisia.</p>
          </div>
          <div className="fm-community-cards">
            {communityCards.map((card) => (
              <a key={card.type} href={card.link} target="_blank" rel="noopener noreferrer" className={`fm-community-card ${card.type}`}>
                <div className={`fm-community-icon ${card.type}`}>{card.icon}</div>
                <div className="fm-community-title">{card.title}</div>
                <p className="fm-community-desc">{card.desc}</p>
                <span className={`fm-community-btn ${card.type}`}>{card.btn} →</span>
              </a>
            ))}
          </div>
          <div className="fm-community-members">
            <span>2,400+</span> members already in the community — and growing!
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="fm-cta-section">
        <h2 className="fm-cta-title">Ready to<br /><span>FlexMatch?</span></h2>
        <p className="fm-cta-sub">Join thousands of gym owners and fitness enthusiasts already crushing their goals across Tunisia.</p>
        <button className="fm-btn-red" style={{ fontSize: "14px", padding: "14px 36px", borderRadius: "10px", position: "relative", zIndex: 1 }} onClick={() => navigate("/register")}>
          Start for Free — No credit card required
        </button>
      </div>

      {/* FOOTER */}
      <footer className="fm-footer">
        <div className="fm-footer-top">
          {/* Brand */}
          <div className="fm-footer-brand">
            <div className="fm-footer-logo">
              <img src={logoImg} alt="FlexMatch" />
              <span>FlexMatch</span>
            </div>
            <p className="fm-footer-desc">Professional gym management platform connecting fitness enthusiasts across Tunisia.</p>
          </div>

          {/* Product */}
          <div className="fm-footer-col">
            <h4>Product</h4>
            <button onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}>Features</button>
            <button onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}>How it Works</button>
            <button onClick={() => document.getElementById("community")?.scrollIntoView({ behavior: "smooth" })}>Community</button>
            <button onClick={() => navigate("/admin")}>Admin Portal</button>
          </div>

          {/* Company */}
          <div className="fm-footer-col">
            <h4>Company</h4>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/terms-of-service">Terms of Service</a>
            <a href="mailto:support@flexmatch.tn">Contact Support</a>
            <a href="mailto:legal@flexmatch.tn">Legal</a>
          </div>

          {/* Contact */}
          <div className="fm-footer-col">
            <h4>Get in Touch</h4>
            <a href="tel:+21670123456">+216 (70) 123-456</a>
            <a href="mailto:support@flexmatch.tn">support@flexmatch.tn</a>
            <a href="https://instagram.com/flexmatch.tn" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://facebook.com/flexmatch.tn" target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
        </div>

        {/* Bottom */}
        <div className="fm-footer-bottom">
          <span className="fm-footer-copy">© 2026 FlexMatch Tunisia. All rights reserved.</span>
          <div className="fm-footer-bottom-links">
            <a href="/privacy-policy" className="fm-footer-link">Privacy</a>
            <a href="/terms-of-service" className="fm-footer-link">Terms</a>
            <a href="mailto:legal@flexmatch.tn" className="fm-footer-link">Legal</a>
          </div>
        </div>
      </footer>
    </div>
  );
}