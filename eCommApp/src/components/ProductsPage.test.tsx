import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import ProductsPage from './ProductsPage';
import { CartContext } from '../context/CartContext';

const mockProducts = [
    {
        id: '1',
        name: 'Apple',
        description: 'A juicy red apple',
        price: 0.5,
        image: 'apple.png',
        inStock: true,
        reviews: [{ author: 'Alice', comment: 'Great apple!', date: '2025-01-01' }]
    },
    {
        id: '2',
        name: 'Grapes',
        description: 'A bunch of sweet grapes',
        price: 2.5,
        image: 'grapes.png',
        inStock: false,
        reviews: []
    },
    {
        id: '3',
        name: 'Orange',
        description: 'A tangy orange',
        price: 0.75,
        image: 'orange.png',
        inStock: true,
        reviews: []
    },
    {
        id: '4',
        name: 'Pear',
        description: 'A sweet and juicy pear',
        price: 0.6,
        image: 'pear.png',
        inStock: true,
        reviews: []
    }
];

const mockAddToCart = vi.fn();
const mockClearCart = vi.fn();

const mockCartContext = {
    cartItems: [],
    addToCart: mockAddToCart,
    clearCart: mockClearCart
};

vi.mock('./Header', () => ({
    default: () => <div data-testid="header">Header</div>
}));

vi.mock('./Footer', () => ({
    default: () => <div data-testid="footer">Footer</div>
}));

const renderProductsPage = () => {
    return render(
        <MemoryRouter>
            <CartContext.Provider value={mockCartContext}>
                <ProductsPage />
            </CartContext.Provider>
        </MemoryRouter>
    );
};

describe('ProductsPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubGlobal('fetch', vi.fn((url: string) => {
            const filename = url.split('/').pop();
            const product = mockProducts.find(p => `${p.name.toLowerCase()}.json` === filename);
            if (product) {
                return Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(product)
                });
            }
            return Promise.resolve({ ok: false });
        }));
    });

    it('shows loading state initially', () => {
        renderProductsPage();
        expect(screen.getByText('Loading products...')).toBeInTheDocument();
    });

    it('renders products after loading', async () => {
        renderProductsPage();
        await waitFor(() => {
            expect(screen.getByText('Apple')).toBeInTheDocument();
        });
        expect(screen.getByText('Grapes')).toBeInTheDocument();
        expect(screen.getByText('$0.50')).toBeInTheDocument();
        expect(screen.getByText('$2.50')).toBeInTheDocument();
    });

    it('displays product descriptions', async () => {
        renderProductsPage();
        await waitFor(() => {
            expect(screen.getByText('A juicy red apple')).toBeInTheDocument();
        });
        expect(screen.getByText('A bunch of sweet grapes')).toBeInTheDocument();
    });

    it('shows Add to Cart for in-stock items', async () => {
        renderProductsPage();
        await waitFor(() => {
            const addToCartBtns = screen.getAllByText('Add to Cart');
            expect(addToCartBtns.length).toBe(3); // Apple, Orange, Pear
        });
    });

    it('shows Out of Stock for out-of-stock items', async () => {
        renderProductsPage();
        await waitFor(() => {
            expect(screen.getByText('Out of Stock')).toBeInTheDocument();
        });
    });

    it('disables Out of Stock button', async () => {
        renderProductsPage();
        await waitFor(() => {
            const outOfStockBtn = screen.getByText('Out of Stock');
            expect(outOfStockBtn).toBeDisabled();
        });
    });

    it('calls addToCart when Add to Cart is clicked', async () => {
        const user = userEvent.setup();
        renderProductsPage();
        await waitFor(() => {
            expect(screen.getAllByText('Add to Cart').length).toBeGreaterThan(0);
        });
        await user.click(screen.getAllByText('Add to Cart')[0]);
        expect(mockAddToCart).toHaveBeenCalledWith(mockProducts[0]);
    });

    it('opens review modal when product image is clicked', async () => {
        const user = userEvent.setup();
        renderProductsPage();
        await waitFor(() => {
            expect(screen.getByAltText('Apple')).toBeInTheDocument();
        });
        await user.click(screen.getByAltText('Apple'));
        expect(screen.getByText('Reviews for Apple')).toBeInTheDocument();
    });

    it('product images are keyboard accessible', async () => {
        renderProductsPage();
        await waitFor(() => {
            const img = screen.getByAltText('Apple');
            expect(img).toHaveAttribute('role', 'button');
            expect(img).toHaveAttribute('tabindex', '0');
        });
    });

    it('handles fetch errors gracefully', async () => {
        vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Network error'))));
        renderProductsPage();
        // Should not crash — loading state should disappear
        await waitFor(() => {
            expect(screen.queryByText('Loading products...')).not.toBeInTheDocument();
        });
    });
});
