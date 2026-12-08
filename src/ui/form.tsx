/** Small form helpers shared by the account screens. */
import { Alert, Button, Checkbox, TextInput } from '@nigerian-design-system/react';
import { useState, type ReactNode } from 'react';
import type { Errors } from '../domain/account';
import { ServiceError } from '../services/db';

export const date = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' });
export const dateTime = (iso: string) =>
  `${date(iso)}, ${new Date(iso).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}`;

/** Runs a service call and keeps its refusal to show beside the action. */
export function useAction() {
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(action: () => unknown): Promise<boolean> {
    setProblem('');
    setBusy(true);
    try {
      await action();
      return true;
    } catch (error) {
      if (!(error instanceof ServiceError)) console.error(error);
      setProblem(error instanceof ServiceError ? error.message : 'That did not work. Try again.');
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { problem, busy, run, clear: () => setProblem('') };
}

export const Problem = ({ message }: { message: string }) =>
  message ? <div role="alert"><Alert status="error" message={message} /></div> : null;

/** Moves focus to the first field with an error. Returns true when there is none. */
export function focusFirst(errors: Errors, ids: Record<string, string> = {}): boolean {
  const first = Object.keys(errors)[0];
  if (first) document.getElementById(ids[first] ?? first)?.focus();
  return !first;
}

export function PasswordInput({ id, label, value, onChange, error, autoComplete, hint }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete: 'current-password' | 'new-password';
  hint?: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="h-password">
      <TextInput id={id} name={id} type={shown ? 'text' : 'password'} label={label} hint={hint} autoComplete={autoComplete} spellCheck={false} value={value} errorMessage={error} onChange={(e) => onChange(e.target.value)} />
      <Checkbox id={`${id}-show`} label="Show password" aria-controls={id} checked={shown} onChange={(e) => setShown(e.target.checked)} />
    </div>
  );
}

/** Asks once more, in place, before something that cannot be undone. */
export function ConfirmButton({ children, question, confirm, onConfirm }: { children: ReactNode; question: string; confirm: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button type="button" variant="tertiary" onClick={() => setAsking(true)}>{children}</Button>;
  return (
    <div className="h-confirm" role="group" aria-label={question}>
      <span>{question}</span>
      <Button type="button" size="sm" onClick={onConfirm}>{confirm}</Button>
      <Button type="button" size="sm" variant="tertiary" onClick={() => setAsking(false)} autoFocus>Cancel</Button>
    </div>
  );
}
