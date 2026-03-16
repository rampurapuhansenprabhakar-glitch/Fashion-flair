'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react';
import Image from 'next/image';

export default function ProductsManagementPage() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialFormState = {
        productId: `PROD-${Date.now()}`,
        productName: '',
        category: 'shirts',
        description: '',
        price: '',
        colors: '',
        sizes: '',
        stock: '',
        images: [],
        variants: [{ color: '', images: [] }]
    };

    const [formData, setFormData] = useState(initialFormState);
    const [uploading, setUploading] = useState(false);
    const [uploadingVariant, setUploadingVariant] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products?admin=true`);
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const uploadFileHandler = async (e) => {
        const file = e.target.files[0];
        const formDataObj = new FormData();
        formDataObj.append('image', file);
        setUploading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            };

            const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/upload`, formDataObj, config);

            const serverUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const imgUrl = `${serverUrl}${data}`;

            setFormData((prev) => ({
                ...prev,
                images: [...prev.images, imgUrl]
            }));
            setUploading(false);
        } catch (error) {
            console.error(error);
            setUploading(false);
        }
    };

    const removeImage = (index) => {
        const newImages = [...formData.images];
        newImages.splice(index, 1);
        setFormData((prev) => ({ ...prev, images: newImages }));
    };

    const addVariant = () => {
        setFormData(prev => ({ ...prev, variants: [...prev.variants, { color: '', images: [] }] }));
    };

    const removeVariant = (index) => {
        const newVariants = [...formData.variants];
        newVariants.splice(index, 1);
        setFormData(prev => ({ ...prev, variants: newVariants }));
    };

    const handleVariantColorChange = (index, value) => {
        const newVariants = [...formData.variants];
        newVariants[index].color = value;
        setFormData(prev => ({ ...prev, variants: newVariants }));
    };

    const removeVariantImage = (vIdx, imgIdx) => {
        const newVariants = [...formData.variants];
        newVariants[vIdx].images.splice(imgIdx, 1);
        setFormData(prev => ({ ...prev, variants: newVariants }));
    };

    const uploadVariantImageHandler = async (vIdx, e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formDataObj = new FormData();
        formDataObj.append('image', file);
        setUploadingVariant(vIdx);

        try {
            const config = { headers: { 'Content-Type': 'multipart/form-data' } };
            const { data } = await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/upload`, formDataObj, config);
            const serverUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const imgUrl = `${serverUrl}${data}`;

            const newVariants = [...formData.variants];
            newVariants[vIdx].images.push(imgUrl);
            setFormData(prev => ({ ...prev, variants: newVariants }));
        } catch (error) {
            console.error('Error uploading variant image', error);
        } finally {
            setUploadingVariant(null);
            e.target.value = null;
        }
    };

    const openForm = (product = null) => {
        if (product) {
            setEditingId(product._id);
            setFormData({
                productId: product.productId,
                productName: product.productName,
                category: product.category,
                description: product.description,
                price: product.price,
                colors: product.colors?.join(', ') || '',
                sizes: product.sizes?.join(', ') || '',
                stock: product.stock,
                images: product.images || [],
                variants: (product.variants && Array.isArray(product.variants) && product.variants.length > 0)
                    ? product.variants.map(v => ({
                        color: v.color || '',
                        images: v.images || []
                    }))
                    : [{ color: '', images: [] }]
            });
        } else {
            setEditingId(null);
            setFormData({ ...initialFormState, productId: `PROD-${Date.now()}` });
        }
        setIsModalOpen(true);
    };

    const closeForm = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData(initialFormState);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const adminInfo = JSON.parse(localStorage.getItem('adminInfo'));
            const config = {
                headers: { Authorization: `Bearer ${adminInfo?.token}` }
            };

            const formattedData = {
                ...formData,
                colors: formData.colors ? formData.colors.split(',').map(c => c.trim()).filter(Boolean) : formData.variants.map(v => v.color).filter(Boolean),
                sizes: formData.sizes ? formData.sizes.split(',').map(s => s.trim()).filter(Boolean) : [],
                price: Number(formData.price),
                stock: Number(formData.stock),
                images: formData.images,
            };

            if (editingId) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products/${editingId}`, formattedData, config);
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products`, formattedData, config);
            }

            fetchProducts();
            closeForm();
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Failed to save product');
        }
    };

    const deleteProduct = async (id) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            try {
                const adminInfo = JSON.parse(localStorage.getItem('adminInfo'));
                const config = {
                    headers: { Authorization: `Bearer ${adminInfo?.token}` }
                };
                await axios.delete(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products/${id}`, config);
                // Optimistically remove from state immediately
                setProducts(prevProducts => prevProducts.filter(p => p._id !== id));
            } catch (error) {
                console.error('Error deleting product:', error);
                const errorMessage = error.response?.data?.message || error.message;
                alert(`Failed to delete product: ${errorMessage}`);
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-gray-900 tracking-tight">Products Management</h1>
                    <p className="text-gray-500 text-sm mt-1 font-light">Add, edit, and manage your inventory</p>
                </div>
                <button
                    onClick={() => openForm()}
                    className="flex items-center bg-black text-white px-6 py-2 text-sm font-medium tracking-wider hover:bg-gold-600 transition-colors shadow-sm"
                >
                    <Plus size={16} className="mr-2" />
                    Add Product
                </button>
            </div>

            {isLoading ? (
                <div className="py-12">Loading products...</div>
            ) : (
                <div className="bg-white border border-gray-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                                    <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-sm text-gray-500">
                                            No products found. Click 'Add Product' to create one.
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 relative bg-gray-100 rounded-sm overflow-hidden border border-gray-200">
                                                        {((product.variants && product.variants.length > 0 && product.variants[0].images.length > 0) || (product.images && product.images.length > 0)) && (
                                                            <Image src={product.variants?.[0]?.images?.[0] || product.images[0]} alt="" fill className="object-cover" />
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{product.productName}</div>
                                                        <div className="text-xs text-gray-500">{product.productId}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800 capitalize">
                                                    {product.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                ₹{product.price}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {product.stock}
                                                {product.stock === 0 && <span className="text-red-500 text-xs ml-2">(Out)</span>}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => openForm(product)}
                                                    className="text-gold-600 hover:text-gold-900 mr-4 transition-colors"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => deleteProduct(product._id)}
                                                    className="text-red-500 hover:text-red-700 transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal / Slide-over for adding/editing product */}
            {isModalOpen && (
                <div className="fixed z-[100] inset-0 overflow-y-auto bg-gray-500 bg-opacity-75 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl overflow-hidden w-full max-w-2xl max-h-[90vh] flex flex-col relative z-[101]" onClick={e => e.stopPropagation()}>
                        <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg leading-6 font-serif font-bold text-gray-900" id="modal-title">
                                {editingId ? 'Edit Product' : 'Add New Product'}
                            </h3>
                            <button onClick={closeForm} className="text-gray-400 hover:text-gray-500">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="px-4 py-5 sm:p-6 max-h-[60vh] overflow-y-auto">

                                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">

                                    <div className="sm:col-span-2 bg-gray-50 border border-gray-200 p-4">
                                        <label className="block text-base font-bold text-gray-900 mb-2">Product Images (General/Default)</label>
                                        <p className="text-xs text-gray-500 mb-4">Upload default photos. Variant specific photos can be uploaded below.</p>

                                        <div className="mb-4">
                                            <label className="block text-sm font-medium text-gray-700">Default Color Name(s) <span className="text-red-500">*</span></label>
                                            <input type="text" name="colors" required value={formData.colors} onChange={handleInputChange} placeholder="e.g. Black (This color maps to the images below)" className="mt-1 w-full sm:w-1/2 border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                        </div>

                                        <div className="mt-2 flex flex-wrap gap-4 mb-4">
                                            {formData.images.map((img, idx) => (
                                                <div key={idx} className="relative w-24 h-32 border border-gray-200 bg-white group">
                                                    <Image src={img} alt="" fill className="object-cover" />
                                                    <button type="button" onClick={() => removeImage(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity z-10">x</button>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center">
                                            <label className="cursor-pointer bg-white flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                                                <Upload size={16} className="mr-2" />
                                                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                                                <input type="file" className="sr-only" onChange={uploadFileHandler} disabled={uploading} />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Product Name</label>
                                        <input type="text" name="productName" required value={formData.productName} onChange={handleInputChange} className="mt-1 w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Category</label>
                                        <select name="category" value={formData.category} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm">
                                            <option value="shirts">Shirts</option>
                                            <option value="t-shirts">T-Shirts</option>
                                            <option value="pants">Pants</option>
                                            <option value="tracks">Tracks</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Price (₹)</label>
                                        <input type="number" name="price" required min="0" value={formData.price} onChange={handleInputChange} className="mt-1 w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Description</label>
                                        <textarea name="description" rows="3" required value={formData.description} onChange={handleInputChange} className="mt-1 w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                    </div>



                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Sizes (comma separated)</label>
                                        <input type="text" name="sizes" value={formData.sizes} onChange={handleInputChange} placeholder="e.g. S, M, L, XL" className="mt-1 w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                                        <input type="number" name="stock" required min="0" value={formData.stock} onChange={handleInputChange} className="mt-1 w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                    </div>

                                    {/* Color Variants Section */}
                                    <div className="sm:col-span-2 bg-gray-50 border border-gray-200 p-4 mt-4">
                                        <div className="flex justify-between items-center mb-4">
                                            <div>
                                                <label className="block text-base font-bold text-gray-900">Color Variants</label>
                                                <p className="text-xs text-gray-500">Optionally add specific colors with dedicated image galleries.</p>
                                            </div>
                                            <button type="button" onClick={addVariant} className="text-sm bg-black text-white px-3 py-1 hover:bg-gold-600 transition-colors">
                                                + Add Color Variant
                                            </button>
                                        </div>

                                        {formData.variants && formData.variants.map((variant, vIdx) => (
                                            <div key={vIdx} className="mb-6 p-4 border border-gray-300 bg-white relative">
                                                <button type="button" onClick={() => removeVariant(vIdx)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
                                                    <X size={16} />
                                                </button>
                                                <div className="mb-4 w-full sm:w-1/2">
                                                    <label className="block text-sm font-medium text-gray-700">Color Name <span className="text-red-500">*</span></label>
                                                    <input type="text" required value={variant.color} onChange={(e) => handleVariantColorChange(vIdx, e.target.value)} placeholder="e.g. Black" className="mt-1 w-full border border-gray-300 rounded-none px-3 py-2 shadow-sm focus:outline-none focus:ring-gold-500 focus:border-gold-500 sm:text-sm" />
                                                </div>

                                                <label className="block text-sm font-medium text-gray-700 mb-2">Variant Images</label>
                                                <div className="flex flex-wrap gap-4 mb-4">
                                                    {variant.images && variant.images.map((img, imgIdx) => (
                                                        <div key={imgIdx} className="relative w-20 h-24 border border-gray-200 bg-gray-50 group">
                                                            <Image src={img} alt="" fill className="object-cover" />
                                                            <button type="button" onClick={() => removeVariantImage(vIdx, imgIdx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity z-10">x</button>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="flex items-center">
                                                    <label className="cursor-pointer bg-gray-100 flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">
                                                        <Upload size={14} className="mr-2" />
                                                        <span>{uploadingVariant === vIdx ? 'Uploading...' : 'Upload Variant Image'}</span>
                                                        <input type="file" className="sr-only" onChange={(e) => uploadVariantImageHandler(vIdx, e)} disabled={uploadingVariant !== null} />
                                                    </label>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse border-t border-gray-100">
                                <button type="submit" className="w-full inline-flex justify-center rounded-none border border-transparent shadow-sm px-4 py-2 bg-black text-base font-medium text-white hover:bg-gold-600 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                                    Save Product
                                </button>
                                <button type="button" onClick={closeForm} className="mt-3 w-full inline-flex justify-center rounded-none border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
