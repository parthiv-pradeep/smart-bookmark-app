'use client';

import { createClient } from '@/lib/supabase/client';
import { Bookmark } from '@/types/bookmark';
import { useEffect, useState, useMemo } from 'react';
import { ExternalLink, Trash2, Tag, Calendar, Folder } from 'lucide-react';

export default function BookmarkList({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Create client once per component mount to ensure stable websocket connection
    const supabase = useMemo(() => createClient(), []);

    const fetchBookmarks = async () => {
        setError(null);
        try {
            const { data, error } = await supabase
                .from('bookmarks')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            setBookmarks(data as Bookmark[]);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch bookmarks');
        } finally {
            setLoading(false);
        }
    };

    const deleteBookmark = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this bookmark?')) return;

        try {
            const { error } = await supabase.from('bookmarks').delete().eq('id', id);

            if (error) {
                throw error;
            }

            // Optimistic update
            setBookmarks((prev) => prev.filter((bookmark) => bookmark.id !== id));
        } catch (err: any) {
            console.error('Error deleting bookmark:', err);
            alert('Failed to delete bookmark');
        }
    };

    useEffect(() => {
        fetchBookmarks();
    }, [refreshTrigger]);

    useEffect(() => {
        // Subscribe to realtime changes
        // Use a consistent channel name to avoid multiple connections for the same logic
        const channel = supabase
            .channel('realtime_bookmarks_list')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bookmarks',
                },
                (payload) => {
                    // console.log('Realtime Event Received:', payload); 
                    if (payload.eventType === 'INSERT') {
                        setBookmarks((prev) => {
                            if (prev.some((b) => b.id === payload.new.id)) return prev;
                            return [payload.new as Bookmark, ...prev];
                        });
                    } else if (payload.eventType === 'DELETE') {
                        setBookmarks((prev) => prev.filter((bookmark) => bookmark.id !== payload.old.id));
                    } else if (payload.eventType === 'UPDATE') {
                        setBookmarks((prev) =>
                            prev.map((bookmark) => (bookmark.id === payload.new.id ? (payload.new as Bookmark) : bookmark))
                        );
                    }
                }
            )
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    console.log('Realtime subscription active!');
                } else if (status === 'CHANNEL_ERROR') {
                    console.error('Realtime subscription error. Verify table is in publication.');
                } else if (status === 'TIMED_OUT') {
                    console.error('Realtime subscription timed out.');
                }
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-pulse h-64">
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                        <div className="h-20 bg-gray-200 rounded w-full mb-4"></div>
                        <div className="flex gap-2">
                            <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                            <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
                <span className="block sm:inline">{error}</span>
            </div>
        );
    }

    if (bookmarks.length === 0) {
        return (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                    <Folder className="h-12 w-12" />
                </div>
                <h3 className="mt-2 text-sm font-semibold text-gray-900">No bookmarks yet</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new bookmark.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((bookmark) => (
                <div key={bookmark.id} className="group bg-white rounded-xl shadow-sm hover:shadow-md border border-gray-100 p-6 transition-all duration-200 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex-1 min-w-0 pr-4">
                            <a
                                href={bookmark.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                            >
                                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 truncate transition-colors">
                                    {bookmark.title}
                                </h3>
                                <div className="flex items-center text-xs text-gray-400 mt-1 space-x-2">
                                    <Calendar className="h-3 w-3" />
                                    <span>{new Date(bookmark.created_at).toLocaleDateString()}</span>
                                    {bookmark.category && (
                                        <>
                                            <span>•</span>
                                            <span className="font-medium text-gray-500">{bookmark.category}</span>
                                        </>
                                    )}
                                </div>
                            </a>
                        </div>
                        <button
                            onClick={() => deleteBookmark(bookmark.id)}
                            className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete Bookmark"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed flex-grow">
                        {bookmark.description || 'No description provided.'}
                    </p>

                    <div className="space-y-3 pt-2 mt-auto border-t border-gray-50">
                        <a
                            href={bookmark.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-xs text-blue-600 hover:text-blue-800 transition-colors w-full truncate"
                        >
                            <ExternalLink className="h-3 w-3 mr-1.5 flex-shrink-0" />
                            <span className="truncate">{bookmark.url}</span>
                        </a>

                        {bookmark.tags && bookmark.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {bookmark.tags.map((tag, index) => (
                                    <span key={index} className="inline-flex items-center px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded-md border border-gray-100">
                                        <Tag className="h-3 w-3 mr-1 text-gray-400" />
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
