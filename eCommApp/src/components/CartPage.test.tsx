import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import CartPage from './CartPage';
import { CartContext, CartItem } from '../context/CartContext';

// Mock components
vi.mock('./Header', () => ({
    default: () => <div data-testid="header">Header</div>
}));

vi.mock('./Footer', () => ({
    default: () => <div data-testid="footer">Footer</div>
}));

vi.mock('./CheckoutModal', () => ({
    default: ({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) => (
        <div data-testid="checkout-modal">
            <button onClick={onConfirm} data-testid="confirm-checkout">Confirm</button>
            <button onClick={onCancel} data-testid="cancel-checkout">Cancel</button>
        </div>
    )
}));

const mockCartItems: CartItem[] = [
    {
        id: '1',
        name: 'Test Product 1',
        price: 29.99,
        quantity: 2,
        image: 'test1.jpg',
        reviews: [],
        inStock: true
    },
    {
        id: '2',
        name: 'Test Product 2',
        price: 49.99,
        quantity: 1,
        image: 'test2.jpg',
        reviews: [],
        inStock: true
    }
];

const mockCartContext = {
    cartItems: mockCartItems,
    addToCart: vi.fn(),
    clearCart: vi.fn()
};

const renderWithCartContext = (cartContext = mockCartContext) => {
    return render(
        <CartContext.Provider value={cartContext}>
            <CartPage />
        </CartContext.Provider>
    );
};

describe('CartPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('displays cart items when cart has items', () => {
        renderWithCartContext();
        
        expect(screen.getByText('Your Cart')).toBeInTheDocument();
        expect(screen.getByText('Test Product 1')).toBeInTheDocument();
        expect(screen.getByText('Test Product 2')).toBeInTheDocument();
        expect(screen.getByText('Price: $29.99')).toBeInTheDocument();
        expect(screen.getByText('Price: $49.99')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 1')).toBeInTheDocument();
    });

    it('shows empty cart message when no items', () => {
        renderWithCartContext({
            cartItems: [],
            addToCart: vi.fn(),
            clearCart: vi.fn()
        });
        expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
        expect(screen.queryByText('Checkout')).not.toBeInTheDocument();
    });

    it('renders Header and Footer', () => {
        renderWithCartContext();
        expect(screen.getByTestId('header')).toBeInTheDocument();
        expect(screen.getByTestId('footer')).toBeInTheDocument();
    });

    it('shows Checkout button when cart has items', () => {
        renderWithCartContext();
        expect(screen.getByText('Checkout')).toBeInTheDocument();
    });

    it('shows checkout modal when Checkout is clicked', async () => {
        const user = userEvent.setup();
        renderWithCartContext();
        await user.click(screen.getByText('Checkout'));
        expect(screen.getByTestId('checkout-modal')).toBeInTheDocument();
    });

    it('hides checkout modal when cancel is clicked', async () => {
        const user = userEvent.setup();
        renderWithCartContext();
        await user.click(screen.getByText('Checkout'));
        expect(screen.getByTestId('checkout-modal')).toBeInTheDocument();
        await user.click(screen.getByTestId('cancel-checkout'));
        expect(screen.queryByTestId('checkout-modal')).not.toBeInTheDocument();
    });

    it('processes order and shows confirmation on confirm checkout', async () => {
        const user = userEvent.setup();
        const mockClear = vi.fn();
        renderWithCartContext({
            ...mockCartContext,
            clearCart: mockClear
        });
        await user.click(screen.getByText('Checkout'));
        await user.click(screen.getByTestId('confirm-checkout'));
        expect(mockClear).toHaveBeenCalled();
        expect(screen.getByText('Your order has been processed!')).toBeInTheDocument();
    });

    it('displays product images with correct alt text', () => {
        renderWithCartContext();
        const images = screen.getAllByRole('img');
        expect(images[0]).toHaveAttribute('alt', 'Test Product 1');
        expect(images[1]).toHaveAttribute('alt', 'Test Product 2');
    });

    it('shows processed items after checkout confirmation', async () => {
        const user = userEvent.setup();
        renderWithCartContext({
            ...mockCartContext,
            clearCart: vi.fn()
        });
        await user.click(screen.getByText('Checkout'));
        await user.click(screen.getByTestId('confirm-checkout'));
        expect(screen.getByText('Test Product 1')).toBeInTheDocument();
        expect(screen.getByText('Test Product 2')).toBeInTheDocument();
    });
});
