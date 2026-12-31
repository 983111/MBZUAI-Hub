import { FormEvent, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

export default function AccountPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    if (!supabase) {
      setMessage('Authentication is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your deployment environment, then configure Supabase Auth.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage('Signed in successfully. Your authentication session is active in this browser.');
      } else {
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } });
        if (error) throw error;
        setMessage('Sign-up request submitted. Check your email if email confirmation is enabled in Supabase.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Authentication could not be completed.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    setMessage(error ? error.message : 'You have been signed out.');
  }

  return <main className="page-wrap">
    <div className="page-intro"><div className="eyebrow">APPLICANT ACCOUNT</div><h1>Your workspace starts here.</h1><p>Create an account or sign in to prepare for connected applicant features. Cloud-backed profile and booking features require the project owner to complete the Supabase setup.</p></div>
    <div className="account-layout">
      <section className="panel account-panel">
        <div className="account-tabs"><button className={mode==='signin'?'active':''} onClick={()=>{setMode('signin');setMessage('')}}>Sign in</button><button className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setMessage('')}}>Create account</button></div>
        <form onSubmit={submit}>
          {mode==='signup'&&<label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}
          <label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <label>Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
          <button className="button button-primary full-button" disabled={busy}>{busy?'Please wait…':mode==='signin'?'Sign in':'Create account'} <ArrowRight size={15}/></button>
        </form>
        {message&&<div className="auth-message" role="status">{message}</div>}
        {isSupabaseConfigured&&<button className="text-link signout-link" onClick={signOut}>Sign out of current session</button>}
        <div className="account-note"><ShieldCheck size={16}/><span>Never share your application portal password with mentors or other applicants.</span></div>
      </section>
      <aside className="account-side"><div className="eyebrow">ACCOUNT SETUP</div><h2>One place for your applicant resources.</h2><p>Once authentication and database policies are configured, this account can support saved resources, preparation progress and future applicant support features.</p><ul><li>Save useful admissions guidance</li><li>Keep track of preparation resources</li><li>Manage future guidance enquiries</li></ul><p className="muted">Independent platform · Think 42 AI Labs</p></aside>
    </div>
  </main>;
}
