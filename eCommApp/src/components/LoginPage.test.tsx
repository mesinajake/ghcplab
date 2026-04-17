import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';

vi.mock('./Header', () => ({
    default: () => <div data-testid="header">Header</div>
}));

vi.mock('./Footer', () => ({
    default: () => <div data-testid="footer">Footer</div>
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return { ...actual, useNavigate: () => mockNavigate };
});

describe('LoginPage', () => {
    const renderLoginPage = () => {
        return render(
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        );
    };

    it('renders the login form', () => {
        renderLoginPage();
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Admin Login');
        expect(screen.getByPlaceholderText('Username')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
    });

    it('has accessible labels for form inputs', () => {
        renderLoginPage();
        expect(screen.getByLabelText('Username')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
    });

    it('shows error for invalid credentials', async () => {
        const user = userEvent.setup();
        renderLoginPage();
        await user.type(screen.getByPlaceholderText('Username'), 'wrong');
        await user.type(screen.getByPlaceholderText('Password'), 'wrong');
        await user.click(screen.getByRole('button', { name: 'Login' }));
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });

    it('navigates to admin on valid credentials', async () => {
        const user = userEvent.setup();
        renderLoginPage();
        await user.type(screen.getByPlaceholderText('Username'), 'admin');
        await user.type(screen.getByPlaceholderText('Password'), 'admin');
        await user.click(screen.getByRole('button', { name: 'Login' }));
        expect(mockNavigate).toHaveBeenCalledWith('/admin');
    });

    it('clears inputs after successful login', async () => {
        const user = userEvent.setup();
        renderLoginPage();
        const usernameInput = screen.getByPlaceholderText('Username');
        const passwordInput = screen.getByPlaceholderText('Password');
        await user.type(usernameInput, 'admin');
        await user.type(passwordInput, 'admin');
        await user.click(screen.getByRole('button', { name: 'Login' }));
        expect(usernameInput).toHaveValue('');
        expect(passwordInput).toHaveValue('');
    });

    it('clears error after successful login', async () => {
        const user = userEvent.setup();
        renderLoginPage();
        // First, trigger error
        await user.type(screen.getByPlaceholderText('Username'), 'wrong');
        await user.type(screen.getByPlaceholderText('Password'), 'wrong');
        await user.click(screen.getByRole('button', { name: 'Login' }));
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
        // Then, login successfully
        await user.clear(screen.getByPlaceholderText('Username'));
        await user.clear(screen.getByPlaceholderText('Password'));
        await user.type(screen.getByPlaceholderText('Username'), 'admin');
        await user.type(screen.getByPlaceholderText('Password'), 'admin');
        await user.click(screen.getByRole('button', { name: 'Login' }));
        expect(screen.queryByText('Invalid credentials')).not.toBeInTheDocument();
    });
});
