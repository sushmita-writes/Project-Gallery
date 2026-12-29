 import { Link } from "react-router-dom";

function PaymentResult({ success }) {
    return (
        <section className="page text-center py-10">
            <h3 className={`text-3xl mb-5 font-extrabold ${success ? "text-green-500" : "text-red-500"}`}>
                {success ? "Payment successful" : "Payment not completed"}
            </h3>
            <Link to={success ? "/all-products" : "/cart"}>
                {success ? "Continue shopping" : "Back to cart"}
            </Link>
        </section>
    );
}

export default PaymentResult;