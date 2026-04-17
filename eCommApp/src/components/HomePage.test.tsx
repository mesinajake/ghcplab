import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './HomePage';

vi.mock('./Header', () => ({
    default: () => <div data-testid="header">Header</div>
}));

vi.mock('./Footer', () => ({
    default: () => <div data-testid="footer">Footer</div>
}));

describe('HomePage', () => {
    const renderHomePage = () => {
        return render(
            <MemoryRouter>
                <HomePage />
            </MemoryRouter>
        );
    };

    it('renders the welcome heading', () => {
        renderHomePage();
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Welcome to The Daily Harvest!');
    });

    it('renders the products page prompt', () => {
        renderHomePage();
        expect(screen.getByText('Check out our products page for some great deals.')).toBeInTheDocument();
    });

    it('renders Header and Footer', () => {
        renderHomePage();
        expect(screen.getByTestId('header')).toBeInTheDocument();
        expect(screen.getByTestId('footer')).toBeInTheDocument();
    });

    it('does not nest h2 inside p (DOM nesting fix)', () => {
        renderHomePage();
        const h2 = screen.getByRole('heading', { level: 2 });
        expect(h2.parentElement?.tagName).not.toBe('P');
    });
});
