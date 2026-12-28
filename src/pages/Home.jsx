import { useEffect, useState } from "react";
import Banner from "../components/Banner";
import Category from '../components/Category';

function Home() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetch("/api/categories")
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(setCategories)
            .catch(console.error);
    }, []);

    return (
        <div class="page">
           <Banner />
           {categories.map((category) => (
                <Category category={category.name} list={category.products} />
           ))}
        </div>
    )
}

export default Home;