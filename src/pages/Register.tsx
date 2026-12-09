import { Button, Link, Radio, RadioGroup, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { SELLER_CATEGORIES, validateRegistration, type Errors, type Registration } from '../domain/account';
import { accountService } from '../services/accountService';
import { AuthLayout } from '../ui/AuthLayout';
import { focusFirst, PasswordInput, Problem, useAction } from '../ui/form';
import { useAccount, usePageTitle } from '../ui/hooks';
import { nextPath } from './SignIn';

export function Register() {
  const [params] = useSearchParams();
  const role = params.get('role') === 'seller' ? 'seller' : 'buyer';
  usePageTitle(`Register as a ${role}`);
  return <RegisterForm key={role} role={role} next={nextPath(params.get('next'))} />;
}

function RegisterForm({ role, next }: { role: Registration['role']; next: string }) {
  const navigate = useNavigate();
  const account = useAccount();
  const [values, setValues] = useState<Registration>({ role, name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const { problem, busy, run } = useAction();
  // New sellers go straight to the next thing they have to do.
  const destination = role === 'seller' && next === '/account' ? '/account/verification' : next;

  if (account) return <Navigate to={destination} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = validateRegistration(values);
    setErrors(found);
    if (!focusFirst(found, { category: 'category-0' })) return;
    if (await run(() => accountService.register(values))) navigate(destination);
  }

  const field = (key: 'name' | 'email' | 'phone', label: string, type: 'text' | 'email' | 'tel', autoComplete: string) => (
    <TextInput id={key} name={key} type={type} label={label} autoComplete={autoComplete} value={values[key]} errorMessage={errors[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
  );

  return (
    <AuthLayout
      title={`Register as a ${role}`}
      lead={role === 'seller' ? 'List properties for sale or rent once HMIP has verified your account.' : 'Ask sellers about properties and keep track of your enquiries.'}
      panelText={role === 'seller' ? 'Reach people looking to buy or rent properties in Nigeria.' : 'Find a property, then ask the seller.'}
      image={role === 'seller' ? 'lagos' : 'abujaHomes'}
    >
      <form onSubmit={submit} noValidate>
        {role === 'seller' && (
          <RadioGroup legend="What kind of seller are you?" errorMessage={errors.category}>
            {SELLER_CATEGORIES.map((c, i) => (
              <Radio key={c} id={`category-${i}`} name="category" label={c} checked={values.category === c} onChange={() => setValues({ ...values, category: c })} />
            ))}
          </RadioGroup>
        )}
        {field('name', role === 'seller' ? 'Your full name' : 'Full name', 'text', 'name')}
        {field('email', 'Email address', 'email', 'email')}
        {field('phone', 'Phone number', 'tel', 'tel')}
        <PasswordInput id="password" label="Password" hint="At least 8 characters." autoComplete="new-password" value={values.password} error={errors.password} onChange={(password) => setValues({ ...values, password })} />
        <Problem message={problem} />
        <Button type="submit" disabled={busy} fullWidth>Create account</Button>
      </form>
      <Link href={`/sign-in?next=${encodeURIComponent(next)}`} standalone>I already have an account</Link>
      <Link href={`/register?role=${role === 'seller' ? 'buyer' : 'seller'}`} standalone>
        {role === 'seller' ? 'Register as a buyer instead' : 'Register as a seller instead'}
      </Link>
    </AuthLayout>
  );
}
