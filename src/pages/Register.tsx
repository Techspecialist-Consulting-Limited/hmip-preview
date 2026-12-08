import { Button, Link, Radio, RadioGroup, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { isBusiness, SELLER_CATEGORIES, validateRegistration, type FieldErrors, type Registration } from '../domain/account';
import { accountService } from '../services/accountService';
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
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState('');

  if (account) return <Navigate to={next} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found = validateRegistration(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(first === 'category' ? 'category-0' : first)?.focus();
      return;
    }
    const { error } = await accountService.register(values);
    if (error) setProblem(error);
    else navigate(next);
  }

  const field = (key: 'name' | 'email' | 'phone' | 'password' | 'businessName' | 'registrationNumber', label: string, type: 'text' | 'email' | 'tel' | 'password' = 'text', autoComplete?: string) => (
    <TextInput
      id={key}
      name={key}
      type={type}
      label={label}
      autoComplete={autoComplete}
      value={values[key] ?? ''}
      errorMessage={errors[key]}
      onChange={(e) => setValues({ ...values, [key]: e.target.value })}
    />
  );

  return (
    <div className="h-page nds-container h-form">
      <h1>Register as a {role}</h1>
      <form onSubmit={submit} noValidate>
        {role === 'seller' && (
          <RadioGroup legend="I am an" errorMessage={errors.category}>
            {SELLER_CATEGORIES.map((c, i) => (
              <Radio key={c} id={`category-${i}`} name="category" label={c} checked={values.category === c} onChange={() => setValues({ ...values, category: c })} />
            ))}
          </RadioGroup>
        )}
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email address', 'email', 'email')}
        {field('phone', 'Phone number', 'tel', 'tel')}
        {isBusiness(values.category) && (
          <>
            {field('businessName', 'Registered business name', 'text', 'organization')}
            {field('registrationNumber', 'Business registration number')}
          </>
        )}
        {field('password', 'Password', 'password', 'new-password')}
        {problem && <p role="alert" className="h-error">{problem}</p>}
        <Button type="submit">Create account</Button>
      </form>
      <Link href="/sign-in" standalone>Sign in instead</Link>
    </div>
  );
}
