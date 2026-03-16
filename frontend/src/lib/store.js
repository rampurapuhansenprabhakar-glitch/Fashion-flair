import { create } from 'zustand';

const useCartStore = create((set) => ({
    cart: [],
    addToCart: (product, size, color, quantity) => set((state) => {
        // Check if product already exists with same size & color
        const existingItemIndex = state.cart.findIndex(
            (item) => item.product._id === product._id && item.size === size && item.color === color
        );

        if (existingItemIndex >= 0) {
            const newCart = [...state.cart];
            newCart[existingItemIndex].quantity += quantity;
            return { cart: newCart };
        }

        return {
            cart: [...state.cart, { product, size, color, quantity }],
        };
    }),
    removeFromCart: (productId, size, color) => set((state) => ({
        cart: state.cart.filter(
            (item) => !(item.product._id === productId && item.size === size && item.color === color)
        ),
    })),
    clearCart: () => set({ cart: [] }),
}));

export default useCartStore;
