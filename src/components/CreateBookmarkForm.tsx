'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { NewBookmark } from '@/types/bookmark';
import { Plus, Link as LinkIcon, Type, FileText, Tag, Folder, Loader2 } from 'lucide-react';

export default function CreateBookmarkForm({ onBookmarkAdded }: { onBookmarkAdded: () => void }) {
    const [formData, setFormData] = useState<NewBookmark>({
        url: '',
        title: '',
        description: '',
        category: '',
        tags: [],
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const supabase = createClient();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const tags = e.target.value.split(',').map((tag) => tag.trim()).filter(Boolean);
        setFormData((prev) => ({ ...prev, tags }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                setError('You must be logged in to add a bookmark.');
                return;
            }

            const { error } = await supabase
                .from('bookmarks')
                .insert([
                    {
                        ...formData,
                        user_id: session.user.id,
                    },
                ]);

            if (error) {
                throw error;
            }

            onBookmarkAdded();
            setFormData({
                url: '',
                title: '',
                description: '',
                category: '',
                tags: [],
            });
        } catch (err: any) {
            setError(err.message || 'Failed to add bookmark');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-md mx-auto">
            <h2 className="text-xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <Plus className="h-6 w-6 text-blue-600" />
                Add New Bookmark
            </h2>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-md mb-6">
                    {error}
                </div>
            )}

            <div className="space-y-4">
                <div>
                    <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
                        URL
                    </label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <LinkIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                        </div>
                        <input
                            type="url"
                            id="url"
                            name="url"
                            value={formData.url}
                            onChange={handleChange}
                            required
                            placeholder="https://example.com"
                            className="block w-full rounded-md border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border text-black"
                            disabled={loading}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                        Title
                    </label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Type className="h-4 w-4 text-gray-400" aria-hidden="true" />
                        </div>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            placeholder="My Awesome Bookmark"
                            className="block w-full rounded-md border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border text-black"
                            disabled={loading}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                    </label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="pointer-events-none absolute top-3 left-0 flex pl-3">
                            <FileText className="h-4 w-4 text-gray-400" aria-hidden="true" />
                        </div>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description || ''}
                            onChange={handleChange}
                            rows={3}
                            placeholder="What makes this bookmark special?"
                            className="block w-full rounded-md border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border text-black"
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                            Category
                        </label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Folder className="h-4 w-4 text-gray-400" aria-hidden="true" />
                            </div>
                            <input
                                type="text"
                                id="category"
                                name="category"
                                value={formData.category || ''}
                                onChange={handleChange}
                                placeholder="Work"
                                className="block w-full rounded-md border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border text-black"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                            Tags
                        </label>
                        <div className="relative rounded-md shadow-sm">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Tag className="h-4 w-4 text-gray-400" aria-hidden="true" />
                            </div>
                            <input
                                type="text"
                                id="tags"
                                name="tags"
                                value={formData.tags?.join(', ') || ''}
                                onChange={handleTagsChange}
                                placeholder="news, tech"
                                className="block w-full rounded-md border-gray-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border text-black"
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                {loading ? (
                    <>
                        <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                        Adding...
                    </>
                ) : (
                    'Add Bookmark'
                )}
            </button>
        </form>
    );
}
