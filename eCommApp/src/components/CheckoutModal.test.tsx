import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import CheckoutModal from './CheckoutModal';

describe('CheckoutModal', () => {
    const mockOnConfirm = vi.fn();
    const mockOnCancel = vi.fn();

    const renderModal = () => {
        return render(<CheckoutModal onConfirm={mockOnConfirm} onCancel={mockOnCancel} />);
    };

    it('renders the confirmation heading', () => {
        renderModal();
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Are you sure?');
    });

    it('renders the confirmation message', () => {
        renderModal();
        expect(screen.getByText('Do you want to proceed with the checkout?')).toBeInTheDocument();
    });

    it('renders Continue Checkout and Return to cart buttons', () => {
        renderModal();
        expect(screen.getByRole('button', { name: 'Continue Checkout' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Return to cart' })).toBeInTheDocument();
    });

    it('calls onConfirm when Continue Checkout is clicked', async () => {
        const user = userEvent.setup();
        renderModal();
        await user.click(screen.getByRole('button', { name: 'Continue Checkout' }));
        expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    });

    it('calls onCancel when Return to cart is clicked', async () => {
        const user = userEvent.setup();
        renderModal();
        await user.click(screen.getByRole('button', { name: 'Return to cart' }));
        expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });
});
