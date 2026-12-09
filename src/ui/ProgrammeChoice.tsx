import { Radio, RadioGroup } from '@nigerian-design-system/react';
import { loanProgrammes } from '../data/loanProgrammes';
import type { LoanProgramme } from '../domain/loans';

export function ProgrammeChoice({ name, value, onChange }: { name: string; value: LoanProgramme; onChange: (p: LoanProgramme) => void }) {
  return (
    <RadioGroup legend="Home loan programme" hint={value.whoCanApply}>
      {loanProgrammes.map((p) => (
        <Radio
          key={p.id}
          id={`${name}-${p.id}`}
          name={name}
          label={`${p.name}, ${+(p.annualRate * 100).toFixed(2)}% a year`}
          checked={p.id === value.id}
          onChange={() => onChange(p)}
        />
      ))}
    </RadioGroup>
  );
}
