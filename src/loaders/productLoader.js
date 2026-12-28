export const productLoader = async ({ params }) => {
    const res = await fetch(`/api/products/${params.id}`);
    if (res.status === 404 || res.status === 422) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const p = await res.json();

    return {
        product: {
            ...p,
            name: p.name,
            image: p.image_url,
            price: Number(p.price).toLocaleString("en-IN"),
        },
        categoryName: p.category?.name,
    };
};