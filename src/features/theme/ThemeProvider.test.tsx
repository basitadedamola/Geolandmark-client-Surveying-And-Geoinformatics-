import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { ThemeProvider } from './ThemeProvider';

describe('theme toggle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('switches to dark mode and remembers the selection', async () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(await screen.findByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('geolandmark.theme')).toBe('dark');
  });
});
