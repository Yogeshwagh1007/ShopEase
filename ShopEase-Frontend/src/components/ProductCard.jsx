import React from 'react';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { currency } from '../services/mockData';
import { useStore } from '../context/Store';

export default function ProductCard({ p }) {
    const s = useStore();

    const rating = Number(p.rating);
    const hasRating = Number.isFinite(rating);

    return (
        <article className="product">
            <button
                className={'wish ' + (s.wish.includes(p.id) ? 'liked' : '')}
                onClick={() => s.toggleWish(p.id)}
            >
                <Heart size={20} />
            </button>

            <button
                className="art"
                onClick={() => {
                    s.setSelected(p.id);
                    s.go('detail');
                }}
            >
                {p.emoji || '🛍️'}
            </button>

            <div className="productbody">
                <small>{p.category || 'General'}</small>

                <button
                    className="link"
                    onClick={() => {
                        s.setSelected(p.id);
                        s.go('detail');
                    }}
                >
                    <strong>{p.name}</strong>
                </button>

                {hasRating && (
                    <p className="rating">
                        <Star size={14} fill="currentColor" />
                        {rating.toFixed(1)}
                    </p>
                )}

                <h3>{currency(Number(p.price) || 0)}</h3>

                <button
                    className="btn blue full"
                    onClick={() => s.add(p)}
                >
                    <ShoppingCart size={16} />
                    Add to Cart
                </button>
            </div>
        </article>
    );
}