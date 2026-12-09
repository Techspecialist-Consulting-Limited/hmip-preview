import { Button, Link, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { accountService } from '../services/accountService';
import { AuthLayout } from '../ui/AuthLayout';
import { PasswordInput, Problem, useAction } from '../ui/form';
import { usePageTitle } from '../ui/hooks';
import { nextPath } from './SignIn';

export function Recover() {
  usePageTitle('Reset your password');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [asked, setAsked] = useState(false);
  const { problem, busy, run, clear } = useAction();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!asked) {
      if (await run(() => accountService.requestRecovery(email))) setAsked(true);
    } else if (await run(() => accountService.resetPassword(email, code, password))) {
      navigate(nextPath(params.get('next')));
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      lead={asked ? `If ${email} has an account, HMIP has sent it a six-digit code. It works for 15 minutes.` : 'Enter the email address on your account.'}
      panelText="Get back into your account."
    >
      <form onSubmit={submit} noValidate>
        {asked ? (
          <>
            <TextInput id="code" name="code" label="Six-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
            <PasswordInput id="new-password" label="New password" hint="At least 8 characters." autoComplete="new-password" value={password} onChange={setPassword} />
          </>
        ) : (
          <TextInput id="email" name="email" type="email" label="Email address" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        )}
        <Problem message={problem} />
        <Button type="submit" disabled={busy}>{asked ? 'Change password' : 'Send code'}</Button>
        {asked && <Button type="button" variant="tertiary" onClick={() => { setAsked(false); setCode(''); clear(); }}>Send a new code</Button>}
      </form>
      <Link href="/sign-in" standalone>Back to sign in</Link>
    </AuthLayout>
  );
}
