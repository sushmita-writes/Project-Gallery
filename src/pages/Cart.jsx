

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ShoppingBag,
    Trash2,
    Plus,
    Minus,
    ArrowLeft,
    ShieldCheck
} from "lucide-react";

const API = "http://127.0.0.1:8000";

function getGuestId() {
    let guestId = localStorage.getItem("guest_id");

    if (!guestId) {
        guestId = crypto.randomUUID();
        localStorage.setItem("guest_id", guestId);
    }

    return guestId;
}

// Add to Cart button
export function CartButton({ product }) {
    const [message, setMessage] = useState("");

    async function addToCart() {
        try {
            const response = await fetch(`${API}/api/cart/items`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    guest_id: getGuestId(),
                    product_id: product.id,
                    quantity: 1
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Could not add product");
            }

            setMessage("Added to cart!");
        } catch (error) {
            setMessage(error.message);
        }
    }

    return (
        <div>
            <button
                onClick={addToCart}
                className="bg-pink-900 hover:bg-pink-800 text-white px-6 py-3 rounded-lg transition"
            >
                Add to Cart
            </button>

            {message && (
                <p className="text-sm mt-2 text-pink-700">{message}</p>
            )}
        </div>
    );
}

// Cart page
function Cart() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    async function loadCart() {
        try {
            const response = await fetch(
                `${API}/api/cart?guest_id=${getGuestId()}`
            );

            if (!response.ok) {
                throw new Error("Unable to load cart");
            }

            const data = await response.json();
            setCart(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCart();
    }, []);

    async function updateQuantity(itemId, quantity) {
        if (quantity < 1) return;

        const response = await fetch(
            `${API}/api/cart/items/${itemId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    guest_id: getGuestId(),
                    quantity
                })
            }
        );

        if (response.ok) {
            await loadCart();
        }
    }

    async function removeItem(itemId) {
        const response = await fetch(
            `${API}/api/cart/items/${itemId}?guest_id=${getGuestId()}`,
            { method: "DELETE" }
        );

        if (response.ok) {
            await loadCart();
        }
    }

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <p className="text-pink-900 text-lg">Loading your cart...</p>
            </div>
        );
    }

    if (!cart) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <p className="text-red-600">Unable to load your cart. Please try again.</p>
            </div>
        );
    }

    const subtotal = Number(cart.total);

    return (
        <main className="min-h-screen bg-pink-50/50 py-10 px-4 sm:px-8">

            {/* Page Heading */}
            <div className="max-w-6xl mx-auto mb-8">
                <p className="text-pink-700 text-sm font-semibold uppercase tracking-widest">
                    Your Collection
                </p>

                <h1 className="text-3xl sm:text-4xl font-bold text-pink-950 mt-2">
                    Shopping Cart
                </h1>

                <p className="text-gray-500 mt-2">
                    Review your selected artworks before checkout.
                </p>
            </div>

            {cart.items.length === 0 ? (

                /* Empty Cart */
                <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-sm p-10 text-center">
                    <div className="bg-pink-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
                        <ShoppingBag size={35} className="text-pink-800" />
                    </div>

                    <h2 className="text-2xl font-bold text-pink-950">
                        Your cart is empty
                    </h2>

                    <p className="text-gray-500 mt-3 mb-7">
                        Discover beautiful artworks and add your favourites to your cart.
                    </p>

                    <Link
                        to="/all-products"
                        className="inline-flex items-center gap-2 bg-pink-900 hover:bg-pink-800 text-white px-6 py-3 rounded-lg transition"
                    >
                        <ArrowLeft size={18} />
                        Explore Artworks
                    </Link>
                </div>

            ) : (

                /* Cart with Products */
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Product List */}
                    <div className="lg:col-span-2 space-y-5">

                        {cart.items.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4 sm:p-5 flex flex-col sm:flex-row gap-5"
                            >
                                {/* Product Image */}
                                <img
                                    src={item.product.image_url}
                                    alt={item.product.name}
                                    className="w-full sm:w-36 h-48 sm:h-36 object-cover rounded-xl"
                                />

                                {/* Product Details */}
                                <div className="flex-1 flex flex-col justify-between">

                                    <div>
                                        <h2 className="text-xl font-bold text-pink-950">
                                            {item.product.name}
                                        </h2>

                                        <p className="text-gray-500 mt-1">
                                            By {item.product.artist}
                                        </p>

                                        <p className="text-pink-900 font-semibold mt-3">
                                            Rs. {Number(item.product.price).toLocaleString("en-IN")}
                                        </p>
                                    </div>

                                    {/* Quantity and Remove */}
                                    <div className="flex flex-wrap items-center justify-between gap-4 mt-5">

                                        <div className="flex items-center border border-pink-200 rounded-lg overflow-hidden">
                                            <button
                                                onClick={() =>
                                                    updateQuantity(item.id, item.quantity - 1)
                                                }
                                                disabled={item.quantity <= 1}
                                                className="p-2 hover:bg-pink-100 disabled:opacity-40"
                                            >
                                                <Minus size={16} />
                                            </button>

                                            <span className="px-4 font-semibold">
                                                {item.quantity}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    updateQuantity(item.id, item.quantity + 1)
                                                }
                                                disabled={item.quantity >= item.product.stock}
                                                className="p-2 hover:bg-pink-100 disabled:opacity-40"
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>

                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="flex items-center gap-2 text-red-500 hover:text-red-700 text-sm font-medium"
                                        >
                                            <Trash2 size={17} />
                                            Remove
                                        </button>
                                    </div>
                                </div>

                                {/* Item Total */}
                                <div className="sm:text-right">
                                    <p className="text-xs text-gray-400">Item total</p>
                                    <p className="font-bold text-pink-950 text-lg">
                                        Rs. {(Number(item.product.price) * item.quantity).toLocaleString("en-IN")}
                                    </p>
                                </div>
                            </div>
                        ))}

                        <Link
                            to="/all-products"
                            className="inline-flex items-center gap-2 text-pink-900 hover:text-pink-700 font-medium mt-3"
                        >
                            <ArrowLeft size={18} />
                            Continue Shopping
                        </Link>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-6 sticky top-6">

                            <h2 className="text-xl font-bold text-pink-950 mb-6">
                                Order Summary
                            </h2>

                            <div className="flex justify-between text-gray-600 mb-4">
                                <span>Items ({cart.items.reduce((sum, item) => sum + item.quantity, 0)})</span>
                                <span>Rs. {subtotal.toLocaleString("en-IN")}</span>
                            </div>

                            <div className="flex justify-between text-gray-600 mb-4">
                                <span>Shipping</span>
                                <span className="text-green-600">Calculated at checkout</span>
                            </div>

                            <div className="border-t border-pink-100 my-5"></div>

                            <div className="flex justify-between items-center mb-6">
                                <span className="font-bold text-lg text-pink-950">
                                    Total
                                </span>

                                <span className="font-bold text-2xl text-pink-900">
                                    Rs. {subtotal.toLocaleString("en-IN")}
                                </span>
                            </div>

                            <button
                                disabled
                                className="w-full bg-pink-900 text-white py-3 rounded-lg font-semibold opacity-60 cursor-not-allowed"
                                title="Checkout is not implemented yet"
                            >
                                Proceed to Checkout
                            </button>

                            <div className="flex items-center justify-center gap-2 text-gray-400 text-xs mt-5">
                                <ShieldCheck size={17} />
                                Secure shopping experience
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}

export default Cart;
