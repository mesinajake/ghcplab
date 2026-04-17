import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { CartProvider, CartContext } from './CartContext';
import { useContext } from 'react';
import { Product } from '../types';

const testProduct: Product = {
    id: '1',
    name: 'Apple',
    price: 0.5,
    inStock: true,
    reviews: []
};

const testProduct2: Product = {
    id: '2',
    name: 'Orange',
    price: 0.75,
    inStock: true,
    reviews: []
};

// Test helper component that exposes cart actions
const CartTestHelper = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('No CartContext');
    const { cartItems, addToCart, clearCart } = context;

    return (
        <div>
            <div data-testid="cart-count">{cartItems.length}</div>
            <div data-testid="cart-items">
                {cartItems.map(item => (
                    <div key={item.id} data-testid={`item-${item.id}`}>
                        {item.name} x{item.quantity}
                    </div>
                ))}
            </div>
            <button onClick={() => addToCart(testProduct)}>Add Apple</button>
            <button onClick={() => addToCart(testProduct2)}>Add Orange</button>
            <button onClick={() => clearCart()}>Clear Cart</button>
        </div>
    );
};

describe('CartContext', () => {
    const renderWithProvider = () => {
        return render(
            <CartProvider>
                <CartTestHelper />
            </CartProvider>
        );
    };

    it('starts with an empty cart', () => {
        renderWithProvider();
        expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    });

    it('adds an item to the cart', async () => {
        const user = userEvent.setup();
        renderWithProvider();
        await user.click(screen.getByText('Add Apple'));
        expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
        expect(screen.getByTestId('item-1')).toHaveTextContent('Apple x1');
    });

    it('increments quantity when adding same item twice', async () => {
        const user = userEvent.setup();
        renderWithProvider();
        await user.click(screen.getByText('Add Apple'));
        await user.click(screen.getByText('Add Apple'));
        expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
        expect(screen.getByTestId('item-1')).toHaveTextContent('Apple x2');
    });

    it('adds different items separately', async () => {
        const user = userEvent.setup();
        renderWithProvider();
        await user.click(screen.getByText('Add Apple'));
        await user.click(screen.getByText('Add Orange'));
        expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
        expect(screen.getByTestId('item-1')).toHaveTextContent('Apple x1');
        expect(screen.getByTestId('item-2')).toHaveTextContent('Orange x1');
    });

    it('clears the cart', async () => {
        const user = userEvent.setup();
        renderWithProvider();
        await user.click(screen.getByText('Add Apple'));
        await user.click(screen.getByText('Add Orange'));
        expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
        await user.click(screen.getByText('Clear Cart'));
        expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    });
});
