import { SelectDropdown, type SelectDropdownOption } from '@nigerian-design-system/react';
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';

interface Props {
  id: string;
  name: string;
  label: ReactNode;
  value?: string | number;
  onChange?: (event: { target: { value: string; name: string } }) => void;
  errorMessage?: ReactNode;
  disabled?: boolean;
  /** Show the group name after each option, for lists where the groups matter, such as neighbourhoods by state. */
  qualify?: boolean;
  children?: ReactNode;
}

const text = (node: ReactNode): string =>
  Children.toArray(node).map((n) => (typeof n === 'string' || typeof n === 'number' ? String(n) : isValidElement(n) ? text((n as ReactElement<{ children?: ReactNode }>).props.children) : '')).join('');

/** Reads `<option>` and `<optgroup>` children, so a list is written as for a native select. */
function optionsOf(children: ReactNode, group?: string, qualify?: boolean): SelectDropdownOption[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [];
    const { props, type } = child as ReactElement<{ value?: string | number; children?: ReactNode }>;
    if (type === 'optgroup') return optionsOf(props.children, (props as { label?: string }).label, qualify);
    const label = text(props.children);
    return [{ value: String(props.value ?? label), label: qualify && group && !label.startsWith('All of') ? `${label}, ${group}` : label }];
  });
}

/**
 * A select that opens HMIP's own list instead of the browser's. It takes the same props as the native
 * select it replaces, so a list can be written once and keep its keyboard and screen reader behaviour.
 */
export function Select({ id, name, label, value, onChange, errorMessage, disabled, qualify, children }: Props) {
  return (
    <SelectDropdown
      id={id}
      name={name}
      label={label}
      options={optionsOf(children, undefined, qualify)}
      value={value === undefined ? undefined : String(value)}
      errorMessage={errorMessage}
      disabled={disabled}
      onValueChange={(v) => onChange?.({ target: { value: v, name } })}
    />
  );
}
