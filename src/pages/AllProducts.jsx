import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";

const FILTERS = [
  { label: "No Filter", test: () => true },
  { label: "< Rs. 10,000", test: (p) => p < 10000 },
  { label: "Rs. 10,000 - 50,000", test: (p) => p >= 10000 && p <= 50000 },
  { label: "> Rs. 50,000", test: (p) => p > 50000 },
];

function AllProducts() {
  const [products, setProducts] = useState([]);
  const [showOptions, setShowOptions] = useState(false);
  const [filter, setFilter] = useState(0);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setProducts)
      .catch(console.error);
  }, []);

  const shown = products
    .filter((p) => FILTERS[filter].test(Number(p.price)))
    .map((p) => ({
      ...p,
      name: p.name,
      image: p.image_url,
      price: Number(p.price).toLocaleString("en-IN"),
    }));

  return (
    <section className="page">
      <div className="flex justify-between pb-4 pt-2 px-3 items-center">
        <h2 className="!text-pink-800">{shown.length} Art Prints</h2>
        <div className="relative">
          <button
            onClick={() => setShowOptions(!showOptions)}
            className="bg-pink-800 text-pink-100 text-sm sm:text-xl md:text-2xl rounded-lg py-2 px-3">
            {filter === 0 ? "Filter by Price" : FILTERS[filter].label}
          </button>
          {showOptions && (
            <div className="absolute z-10 top-full right-0 w-max min-w-full bg-pink-800 text-pink-100 rounded-lg mt-1">
              {FILTERS.map((option, i) => (
                <button
                  key={option.label}
                  className={`block w-full px-3 py-1 rounded-lg ${filter === i ? "bg-pink-100 text-pink-800" : ""}`}
                  onClick={() => {
                    setFilter(i);
                    setShowOptions(false);
                  }}>
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-3 md:gap-y-5">
        {shown.map((art) => (
          <ProductCard key={art.id} art={art} cardWidthForFlex="" />
        ))}
      </div>
    </section>
  );
}

export default AllProducts;