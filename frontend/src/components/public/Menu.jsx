import { Grid, List, Music, Search, Star, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Footer from "../common/customer/Footer";
import ItemCard from "../common/customer/ItemCard";
import Layout from "../common/customer/Layout";

const Menu = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("http://localhost:3000/api/v1/item/getItems");
        const data = await response.json();
        console.log("Menu.jsx response data:", data);
        if (data.success) {
          setProducts(data.data);
        } else {
          setProducts([]);
          setError("Failed to fetch products: " + (data.message || "Unknown error"));
        }
      } catch (e) {
        setProducts([]);
        setError("Network error: " + (e.message || e));
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <>
      <Layout />
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">All Products</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Every item currently available on the system is shown below, live from the database. If you just added one as admin, it should appear here immediately.</p>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-6"></div>
              <p className="text-gray-600 text-lg">Loading items...</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg text-red-700 text-center max-w-2xl mx-auto">
              <p className="font-semibold">{error}</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-lg max-w-2xl mx-auto p-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">No products found</h2>
              <p className="text-gray-600">If you just added a product as admin and it's not here, try refreshing or check your backend server/database.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200 hover:border-blue-300 flex flex-col transform hover:-translate-y-2"
                >
                  <div className="relative overflow-hidden bg-gray-100">
                    <img
                      src={product.image ? `http://localhost:3000/uploads/${product.image}` : 'https://via.placeholder.com/320x220?text=No+Image'}
                      alt={product.name}
                      className="h-64 w-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-blue-600 shadow-md">
                      New
                    </div>
                  </div>
                  <div className="p-5 flex-auto flex flex-col">
                    <h3 className="text-xl font-bold mb-2 text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">{product.name}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-2 text-sm leading-relaxed">{product.description}</p>
                    <div className="mt-auto pt-4 border-t border-gray-200 flex items-center justify-between">
                      <div>
                        <span className="text-3xl font-bold text-blue-700">Rs {product.price}</span>
                      </div>
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Footer />
      </div>
    </>
  );
};

export default Menu;
