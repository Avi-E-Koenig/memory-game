import type { ComponentProps } from 'react';
import './Button.css';

type Props = ComponentProps<'button'> & { variant: 'primary' | 'secondary' };

export function Button({ variant, type = 'button', className = '', ...rest }: Props) {
  return (
    <button type={type} className={`button button--${variant} ${className}`.trim()} {...rest} />
  );
}
