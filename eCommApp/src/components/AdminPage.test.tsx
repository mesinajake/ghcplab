import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AdminPage from './AdminPage';

vi.mock('./Header', () => ({
    default: () => <div data-testid="header">Header</div>
}));

vi.mock('./Footer', () => ({
    default: () => <div data-testid="footer">Footer</div>
}));

describe('AdminPage', () => {
    const renderAdminPage = () => {
        return render(
            <MemoryRouter>
                <AdminPage />
            </MemoryRouter>
        );
    };

    it('renders the admin portal heading', () => {
        renderAdminPage();
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Welcome to the admin portal.');
    });

    it('renders sale percent input with label', () => {
        renderAdminPage();
        expect(screen.getByLabelText(/Set Sale Percent/)).toBeInTheDocument();
    });

    it('shows no sale active by default', () => {
        renderAdminPage();
        expect(screen.getByText('No sale active.')).toBeInTheDocument();
    });

    it('sets sale percent on valid input', async () => {
        const user = userEvent.setup();
        renderAdminPage();
        const input = screen.getByLabelText(/Set Sale Percent/);
        await user.clear(input);
        await user.type(input, '25');
        await user.click(screen.getByText('Submit'));
        expect(screen.getByText('All products are 25% off!')).toBeInTheDocument();
    });

    it('shows error on invalid input', async () => {
        const user = userEvent.setup();
        renderAdminPage();
        const input = screen.getByLabelText(/Set Sale Percent/);
        await user.clear(input);
        await user.type(input, 'abc');
        await user.click(screen.getByText('Submit'));
        expect(screen.getByText(/Invalid input/)).toBeInTheDocument();
        expect(screen.getByText(/Please enter a valid number/)).toBeInTheDocument();
    });

    it('does not render error message as HTML (XSS prevention)', async () => {
        const user = userEvent.setup();
        renderAdminPage();
        const input = screen.getByLabelText(/Set Sale Percent/);
        await user.clear(input);
        await user.type(input, '<img src=x onerror=alert(1)>');
        await user.click(screen.getByText('Submit'));
        // The error message should contain the raw text, not rendered HTML
        const errorContainer = screen.getByText(/Invalid input/);
        expect(errorContainer.closest('div')?.querySelector('img')).toBeNull();
    });

    it('resets sale on End Sale click', async () => {
        const user = userEvent.setup();
        renderAdminPage();
        const input = screen.getByLabelText(/Set Sale Percent/);
        await user.clear(input);
        await user.type(input, '50');
        await user.click(screen.getByText('Submit'));
        expect(screen.getByText('All products are 50% off!')).toBeInTheDocument();
        await user.click(screen.getByText('End Sale'));
        expect(screen.getByText('No sale active.')).toBeInTheDocument();
    });

    it('has a back to storefront link', () => {
        renderAdminPage();
        expect(screen.getByRole('link', { name: /Back to Storefront/i })).toHaveAttribute('href', '/');
    });
});
