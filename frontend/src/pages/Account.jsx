import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Account() {
  const { login, register, authError, clearAuthError, authBusy } = useApp();
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = (event) => {
    event.preventDefault();
    clearAuthError();
    if (mode === 'register') register({ name: name.trim(), email: email.trim(), password });
    else login({ email: email.trim(), password });
  };

  return <main className="account-page">
    <div className="account-brand"><span className="brand-square">+</span><span className="brand-title">MediFriend</span></div>
    <section className="account-card">
      <p className="account-eyebrow">YOUR MEDICINE, IN ONE PLACE</p>
      <h1>{mode === 'register' ? 'Create your account' : 'Welcome back'}</h1>
      <p className="account-intro">Sign in to keep your medicine schedule and stock saved to your account.</p>
      <div className="backend-setup-note"><strong>MySQL-backed account</strong><span>Sign-in needs the MediFriend backend and its MySQL database to be running.</span></div>
      <form onSubmit={submit}>
        {mode === 'register' && <label>Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Name" /></label>}
        <label>Email address<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
        <label>Password<input type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} placeholder="At least 8 characters" /></label>
        {authError && <p className="account-error" role="alert">{authError}</p>}
        <button className="btn btn-primary" type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="account-switch" type="button" onClick={() => { setMode(mode === 'register' ? 'signin' : 'register'); clearAuthError(); }}>
        {mode === 'register' ? 'Already have an account? Sign in' : 'New here? Create an account'}
      </button>
      <p className="account-privacy">Your password is stored as a salted hash. Your medicine records are private to your account.</p>
    </section>
  </main>;
}
