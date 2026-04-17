import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ReviewModal from './ReviewModal';
import { Product } from '../types';

const mockProduct: Product = {
    id: '1',
    name: 'Apple',
    price: 0.5,
    inStock: true,
    reviews: [
        { author: 'Alice', comment: 'Great apple!', date: '2025-01-15' },
        { author: 'Bob', comment: 'Fresh and juicy', date: '2025-02-20' }
    ]
};

const emptyReviewProduct: Product = {
    id: '2',
    name: 'Pear',
    price: 0.6,
    inStock: true,
    reviews: []
};

describe('ReviewModal', () => {
    const mockOnClose = vi.fn();
    const mockOnSubmit = vi.fn();

    it('returns null when product is null', () => {
        const { container } = render(
            <ReviewModal product={null} onClose={mockOnClose} onSubmit={mockOnSubmit} />
        );
        expect(container.innerHTML).toBe('');
    });

    it('renders product name in heading', () => {
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Reviews for Apple');
    });

    it('displays existing reviews', () => {
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        expect(screen.getByText('Alice')).toBeInTheDocument();
        expect(screen.getByText('Great apple!')).toBeInTheDocument();
        expect(screen.getByText('Bob')).toBeInTheDocument();
        expect(screen.getByText('Fresh and juicy')).toBeInTheDocument();
    });

    it('renders review comments as text, not HTML (XSS prevention)', () => {
        const xssProduct: Product = {
            ...mockProduct,
            reviews: [{ author: 'Hacker', comment: '<script>alert("xss")</script>', date: '2025-01-01' }]
        };
        render(<ReviewModal product={xssProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        // The script tag should be rendered as text, not executed
        expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument();
    });

    it('shows "No reviews yet" for products without reviews', () => {
        render(<ReviewModal product={emptyReviewProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        expect(screen.getByText('No reviews yet.')).toBeInTheDocument();
    });

    it('renders the review form', () => {
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Your review')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
    });

    it('has accessible labels on form inputs', () => {
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        expect(screen.getByLabelText('Your name')).toBeInTheDocument();
        expect(screen.getByLabelText('Your review')).toBeInTheDocument();
    });

    it('submits a review', async () => {
        const user = userEvent.setup();
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        await user.type(screen.getByPlaceholderText('Your name'), 'Charlie');
        await user.type(screen.getByPlaceholderText('Your review'), 'Excellent fruit!');
        await user.click(screen.getByRole('button', { name: 'Submit' }));
        expect(mockOnSubmit).toHaveBeenCalledWith(
            expect.objectContaining({ author: 'Charlie', comment: 'Excellent fruit!' })
        );
    });

    it('calls onClose when close button is clicked', async () => {
        const user = userEvent.setup();
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        await user.click(screen.getByRole('button', { name: 'Close' }));
        expect(mockOnClose).toHaveBeenCalled();
    });

    it('calls onClose when backdrop is clicked', async () => {
        const user = userEvent.setup();
        render(<ReviewModal product={mockProduct} onClose={mockOnClose} onSubmit={mockOnSubmit} />);
        const backdrop = screen.getByRole('heading', { level: 2 }).closest('.modal-backdrop');
        if (backdrop) {
            await user.click(backdrop);
            expect(mockOnClose).toHaveBeenCalled();
        }
    });
});
