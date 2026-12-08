import { Button, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { accountService } from '../../services/accountService';
import { PasswordInput, Problem, useAction } from '../../ui/form';
import { usePageTitle } from '../../ui/hooks';
import { useWorkspace } from './Workspace';

export function Settings() {
  const account = useWorkspace();
  const seller = account.role === 'seller';
  const title = seller ? 'Account settings' : 'Profile and settings';
  usePageTitle(title);
  const nameLocked = seller && account.verification === 'verified';
  const [contact, setContact] = useState({ name: account.name, phone: account.phone });
  const [passwords, setPasswords] = useState({ current: '', next: '' });
  const [done, setDone] = useState('');
  const details = useAction();
  const password = useAction();

  async function saveContact(event: FormEvent) {
    event.preventDefault();
    setDone('');
    if (await details.run(() => accountService.updateContact(contact))) setDone('contact');
  }
  async function savePassword(event: FormEvent) {
    event.preventDefault();
    setDone('');
    if (await password.run(() => accountService.changePassword(passwords.current, passwords.next))) {
      setPasswords({ current: '', next: '' });
      setDone('password');
    }
  }

  return (
    <>
      <h1>{title}</h1>
      <form className="h-fields" onSubmit={saveContact} noValidate aria-label="Your details">
        <TextInput id="name" name="name" label="Full name" autoComplete="name" value={contact.name} readOnly={nameLocked} hint={nameLocked ? 'HMIP verified this name, so it cannot be changed here.' : undefined} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
        <TextInput id="phone" name="phone" type="tel" label="Phone number" autoComplete="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
        <TextInput id="email" name="email" type="email" label="Email address" value={account.email} readOnly />
        {!seller && account.verification === 'verified' && <p>Account verified by HMIP.</p>}
        <Problem message={details.problem} />
        <div className="h-actions-row">
          <Button type="submit">Save details</Button>
          <span role="status" className="h-muted">{done === 'contact' && 'Saved'}</span>
        </div>
      </form>
      <h2>Change password</h2>
      <form className="h-fields" onSubmit={savePassword} noValidate aria-label="Change password">
        <PasswordInput id="current-password" label="Current password" autoComplete="current-password" value={passwords.current} onChange={(current) => setPasswords({ ...passwords, current })} />
        <PasswordInput id="new-password" label="New password" hint="At least 8 characters." autoComplete="new-password" value={passwords.next} onChange={(next) => setPasswords({ ...passwords, next })} />
        <Problem message={password.problem} />
        <div className="h-actions-row">
          <Button type="submit" variant="outline">Change password</Button>
          <span role="status" className="h-muted">{done === 'password' && 'Password changed'}</span>
        </div>
      </form>
    </>
  );
}
