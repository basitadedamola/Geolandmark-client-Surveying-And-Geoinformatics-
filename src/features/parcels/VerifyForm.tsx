import { clsx } from 'clsx';
import { ArrowRight, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';

export function VerifyForm({ initial = '', size = 'md' }: { initial?: string; size?: 'md' | 'lg' }) {
  const [value, setValue] = useState(initial);
  const navigate = useNavigate();

  function submit(event: FormEvent) {
    event.preventDefault();
    const plan = value.trim();
    if (plan) navigate(`/verify/${encodeURIComponent(plan)}`);
  }

  return (
    <form onSubmit={submit} role="search" className="flex flex-col gap-2 sm:flex-row">
      <label className="relative flex-1">
        <span className="sr-only">Survey plan number</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-line-strong" />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Enter a survey plan number"
          autoComplete="off"
          spellCheck={false}
          className={clsx('input pl-12 font-mono uppercase placeholder:font-sans placeholder:normal-case', size === 'lg' && 'h-14 rounded-xl text-base')}
        />
      </label>
      <button type="submit" className={clsx('btn-primary', size === 'lg' && 'h-14 rounded-xl px-6 text-base')} disabled={!value.trim()}>
        Verify <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
