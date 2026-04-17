import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

describe('Header', () => {
    const renderHeader = () => {
        return render(
            <MemoryRouter>
                <Header />
            </MemoryRouter>
        );
    };

    it('renders the app title', () => {
        renderHeader();
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Daily Harvest');
    });

    it('renders navigation links', () => {
        renderHeader();
        expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products');
        expect(screen.getByRole('link', { name: 'Cart' })).toHaveAttribute('href', '/cart');
    });

    it('renders Admin Login as a link (not a button inside a link)', () => {
        renderHeader();
        const adminLink = screen.getByRole('link', { name: 'Admin Login' });
        expect(adminLink).toHaveAttribute('href', '/login');
        // Verify no button is nested inside the link
        expect(adminLink.querySelector('button')).toBeNull();
    });

    it('renders navigation element', () => {
        renderHeader();
        expect(screen.getByRole('navigation')).toBeInTheDocument();
    });
});
