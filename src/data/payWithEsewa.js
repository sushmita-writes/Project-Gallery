export async function payWithEsewa(cart) {
    const res = await fetch("/api/payments/esewa/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            items: cart.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
        }),
    });
    if (!res.ok) throw new Error("Checkout failed");

    const { url, fields } = await res.json();
    const form = document.createElement("form");
    form.method = "POST";
    form.action = url;
    Object.entries(fields).forEach(([name, value]) => {
        const input = document.createElement("input");
        Object.assign(input, { type: "hidden", name, value });
        form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
}