import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../i18n';

const SIZES = [
  { key: 'normal', label: 'A' },
  { key: 'large', label: 'A+' },
  { key: 'xlarge', label: 'A++' },
];

export default function TopBar() {
  const {
    t, language, setLanguage, textSize, setTextSize,
    role, toggleRole, speakCurrentScreen, speaking, navigateTo, account, logout,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="top-bar" role="banner">
      <div className="top-bar-row">
      <div className="brand-lockup">
          <div className="brand-square" aria-hidden="true">+</div>
          <div><span className="brand-title">MediFriend</span>{account?.name && <small className="account-name">{account.name}</small>}</div>
        </div>
        <button type="button" className="menu-trigger" aria-label="Open options" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span aria-hidden="true">•••</span>
        </button>
      </div>

      {menuOpen && <div className="quick-menu">
      <button type="button" className={`quick-menu-action ${speaking ? 'speaking' : ''}`} onClick={speakCurrentScreen}><span aria-hidden="true">◖))</span>{t('voiceBtn')}</button>
      <button type="button" className="quick-menu-link" onClick={() => { navigateTo('history'); setMenuOpen(false); }}>Weekly report</button>
      <div className="quick-menu-account">Signed in as <strong>{account?.email}</strong></div>
      <button type="button" className="quick-menu-link" onClick={logout}>Sign out</button>
      <div className="quick-menu-label">Language</div>
      <div className="lang-bar" role="group" aria-label="Choose language">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            className={`lang-pill ${language === l.code ? 'active' : ''}`}
            aria-pressed={language === l.code}
            onClick={() => setLanguage(l.code)}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="quick-menu-label">Text size</div>
      <div className="top-bar-row">
        <div className="size-group" role="group" aria-label="Text size">
          {SIZES.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`size-btn ${textSize === s.key ? 'active' : ''}`}
              aria-pressed={textSize === s.key}
              onClick={() => setTextSize(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`chip-btn ${role === 'caregiver' ? 'caregiver-active' : ''}`}
          onClick={toggleRole}
        >
          <span aria-hidden="true">{role === 'caregiver' ? '👨‍👩‍👧' : '👴'}</span>
          <span>{role === 'caregiver' ? t('family') : t('dadaji')}</span>
        </button>
      </div>
      </div>}
    </header>
  );
}
