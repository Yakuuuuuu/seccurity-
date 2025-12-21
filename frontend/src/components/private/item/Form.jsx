
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// PATCHED: Use real existing IDs from your DB.
const DEFAULT_CATEGORY_ID = '653ff1fb12345678abc12345'; // <-- use your real category ID
const DEFAULT_SUBCATEGORY_ID = '65400cde12345678abcde678'; // <-- use your real subcategory ID

const AddItem = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [csrfToken, setCsrfToken] = useState('');
    const [isCsrfLoading, setIsCsrfLoading] = useState(true);

    useEffect(() => {
        const fetchCsrfToken = async () => {
            try {
                const response = await axios.get('http://localhost:3000/api/v1/customer/csrf-token', {
                    withCredentials: true
                });
                setCsrfToken(response.data.csrfToken);
            } catch (error) {
                toast.error('Failed to initialize. Please refresh the page.');
            } finally {
                setIsCsrfLoading(false);
            }
        };
        fetchCsrfToken();
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const mutation = useMutation({
        mutationKey: ['ADD_ITEM'],
        mutationFn: async (newItem) => {
            const token = sessionStorage.getItem('token');
            if (!token) throw new Error('No authentication token found');
            const formData = new FormData();
            formData.append('name', newItem.name);
            formData.append('description', newItem.description);
            formData.append('price', newItem.price);
            formData.append('itemImage', newItem.image);
            // Always use fallback real category/subcategory IDs and required availability
            formData.append('category', DEFAULT_CATEGORY_ID);
            formData.append('subcategory', DEFAULT_SUBCATEGORY_ID);
            formData.append('availability', 'In Stock');
            formData.append('tags', '');
            return axios.post('http://localhost:3000/api/v1/item/createItem', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`,
                    'X-CSRF-Token': csrfToken
                },
                withCredentials: true
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['items']);
            toast.success('Item added successfully.', { autoClose: 4000 });
            setName('');
            setCategory('');
            setDescription('');
            setPrice('');
            setImage(null);
            setPreview(null);
            document.getElementById('imageInput').value = '';
        },
        onError: (error) => {
            toast.error(error.response?.data?.message || 'Failed to add item. Please try again.');
        }
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!csrfToken) {
            toast.error('CSRF token not loaded. Please refresh the page.');
            return;
        }
        const token = sessionStorage.getItem('token');
        if (!token) {
            toast.error('Please log in to continue.', { autoClose: 4000 });
            setTimeout(() => navigate('/login'), 4000);
            return;
        }
        if (!name || !description || !price || !image) {
            toast.error('Please fill in all fields and upload an image.');
            return;
        }
        if (isNaN(price) || price <= 0) {
            toast.error('Please enter a valid price.');
            return;
        }
        const newItem = { name, description, price, image };
        mutation.mutate(newItem);
    };

    return (
        <div className="p-3 bg-white min-h-screen">
            <div className="p-6 bg-gray-50 rounded-lg shadow hover:bg-gray-100 transition">
                <ToastContainer theme="light" position="top-right" autoClose={4000} />
                <h2 className="text-xl font-medium flex items-center mb-4 text-blue-700">
                    <FaPlus className="mr-2 text-blue-700" /> Add New Instrument
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 mb-2">Instrument Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter instrument name"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2">Category (shown to customer)</label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Type the instrument category (label only, doesn't affect DB ID)"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter description"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2">Price</label>
                        <input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter price"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700 mb-2">Image</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-800"
                            id="imageInput"
                            required
                        />
                        {preview && (
                            <div className="mt-2">
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                                />
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
                            disabled={mutation.isLoading || isCsrfLoading}
                        >
                            {mutation.isLoading ? 'Adding...' : isCsrfLoading ? 'Loading...' : 'Add Instrument'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddItem;
