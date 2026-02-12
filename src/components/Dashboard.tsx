'use client';

import { useState } from 'react';
import CreateBookmarkForm from '@/components/CreateBookmarkForm';
import BookmarkList from '@/components/BookmarkList';

export default function Dashboard() {
    const [showForm, setShowForm] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    return (
        <div className="w-full max-w-6xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800">My Bookmarks</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded shadow-md transition-colors flex items-center gap-2"
                >
                    {showForm ? 'Close Form' : 'Add New Bookmark'}
                </button>
            </div>

            {showForm && (
                <div className="mb-8 transition-all ease-in-out duration-300">
                    <CreateBookmarkForm onBookmarkAdded={() => {
                        setShowForm(false);
                        setRefreshTrigger(prev => prev + 1);
                    }} />
                </div>
            )}

            <BookmarkList refreshTrigger={refreshTrigger} />
        </div>
    );
}
