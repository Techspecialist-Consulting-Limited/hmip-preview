import { Alert, Button, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { accountService } from '../services/accountService';
import { AuthLayout } from '../ui/AuthLayout';
import { PasswordInput } from '../ui/form';
import { useAccount, usePageTitle } from '../ui/hooks';

/** Only same-site paths are followed after signing in. */
export const nextPath = (value: string | null) => (value?.startsWith('/') && !/^\/[/\\]/.test(value) ? value : '/account');

export function SignIn() {
  usePageTitle('Sign in');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const account = useAccount();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [failed, setFailed] = useState(false);
  const next = nextPath(params.get('next'));
  const carry = next === '/account' ? '' : `&next=${encodeURIComponent(next)}`;

  if (account) return <Navigate to={next} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFailed(false);
    if (await accountService.signIn(email, password)) navigate(next);
    else setFailed(true);
  }

  return (
    <AuthLayout title="Sign in" lead="Manage your enquiries and properties." panelText="Properties, housing data and home loans in one place.">
      {failed && <div role="alert"><Alert status="error" message="The email or password is not correct." /></div>}
      <form onSubmit={submit}>
        <TextInput id="email" name="email" type="email" label="Email address" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput id="password" label="Password" autoComplete="current-password" value={password} onChange={setPassword} />
        <Button type="submit" fullWidth>Sign in</Button>
      </form>
      <p><a className="nds-link" href={`/recover${carry.replace('&', '?')}`}>Forgot your password?</a></p>
      <h2 className="h-subheading">New to HMIP?</h2>
      <ul className="h-links">
        <li>
          <a href={`/register?role=buyer${carry}`}>Register as a buyer</a>
          <p>Ask sellers about properties.</p>
        </li>
        <li>
          <a href="/register?role=seller">Register as a seller</a>
          <p>For property owners, estate agents and developers.</p>
        </li>
      </ul>
    </AuthLayout>
  );
}
