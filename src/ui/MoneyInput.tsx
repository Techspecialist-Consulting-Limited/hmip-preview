import { TextInput } from '@nigerian-design-system/react';
import { parseAmount } from '../domain/format';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Naira amount that groups thousands once the person leaves the field. */
export function MoneyInput({ id, label, value, onChange }: Props) {
  return (
    <TextInput
      id={id}
      name={id}
      label={`${label} (₦)`}
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\d,]/g, ''))}
      onBlur={() => {
        const n = parseAmount(value);
        onChange(n ? n.toLocaleString('en-NG') : '');
      }}
    />
  );
}
