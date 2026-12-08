import { Alert, Button, Link, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { accountService } from '../services/accountService';
import { useAccount, usePageTitle } from '../ui/hooks';

/** Only same-site paths are followed after signing in. */
export const nextPath = (value: string | null) => (value?.startsWith('/') && !value.startsWith('//') ? value : '/account');

export function SignIn() {
  usePageTitle('Sign in');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const account = useAccount();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [failed, setFailed] = useState(false);
  const next = nextPath(params.get('next'));

  if (account) return <Navigate to={next} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await accountService.signIn(email, password)) navigate(next);
    else setFailed(true);
  }

  return (
    <div className="h-page nds-container h-form">
      <h1>Sign in</h1>
      {failed && <Alert status="error" message="The email or password is not correct." />}
      <form onSubmit={submit}>
        <TextInput id="email" name="email" type="email" label="Email address" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextInput id="password" name="password" type="password" label="Password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit">Sign in</Button>
      </form>
      <p>New to HMIP?</p>
      <Link href={`/register?role=buyer&next=${encodeURIComponent(next)}`} standalone>Register as a buyer</Link>
      <Link href="/register?role=seller" standalone>Register as a seller</Link>
    </div>
  );
}
