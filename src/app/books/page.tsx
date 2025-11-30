'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { getAllBooks, Book, getCategories, Category, createReservation } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filter, setFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [authorFilter, setAuthorFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadBooks();
  }, [filter, page, authorFilter, categoryFilter]);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err: any) {
      // Silently fail - categories are optional
    }
  };

  const loadBooks = async () => {
    setLoading(true);
    try {
      const isAvailable = filter === 'all' ? undefined : filter === 'available';
      const result = await getAllBooks(page, 10, authorFilter, isAvailable);
      
      // Filter by category on client side since backend doesn't have this yet
      let filtered = result.items;
      if (categoryFilter !== null) {
        filtered = filtered.filter(b => b.categoryId === categoryFilter);
      }
      
      setBooks(filtered);
      setTotalPages(result.totalPages);
    } catch (err: any) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleReserve = async (bookId: number) => {
    if (!user) {
      toast.error('Please login to reserve books');
      return;
    }
    
    try {
      // For demo, using memberId = 1. In production, get from user profile
      await createReservation(bookId, 1);
      toast.success('Book reserved successfully!');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Book Catalog</h1>
      
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex gap-2">
          <Button 
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => { setFilter('all'); setPage(1); }}
          >
            All
          </Button>
          <Button 
            variant={filter === 'available' ? 'default' : 'outline'}
            onClick={() => { setFilter('available'); setPage(1); }}
          >
            Available
          </Button>
          <Button 
            variant={filter === 'unavailable' ? 'default' : 'outline'}
            onClick={() => { setFilter('unavailable'); setPage(1); }}
          >
            Checked Out
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Filter by Author..."
            className="flex h-10 w-full md:w-64 rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={authorFilter}
            onChange={(e) => { setAuthorFilter(e.target.value); setPage(1); }}
          />
          
          {categories.length > 0 && (
            <select
              className="flex h-10 w-full md:w-64 rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={categoryFilter ?? ''}
              onChange={(e) => { 
                setCategoryFilter(e.target.value ? parseInt(e.target.value) : null); 
                setPage(1); 
              }}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <p>Loading books...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {books.map((book) => (
              <Card key={book.id} className="overflow-hidden">
                {book.imageUrl && (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                    <img 
                      src={book.imageUrl} 
                      alt={book.title}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/300x400?text=No+Cover';
                      }}
                    />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg">{book.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-500 mb-2">by {book.author}</p>
                  <p className="text-xs text-gray-400 mb-2">ISBN: {book.isbn}</p>
                  {book.category && (
                    <p className="text-xs text-blue-600 mb-4">📚 {book.category.name}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      book.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {book.isAvailable ? 'Available' : 'Checked Out'}
                    </div>
                    {!book.isAvailable && user && (
                      <Button size="sm" variant="outline" onClick={() => handleReserve(book.id)}>
                        Reserve
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <Button 
                variant="outline" 
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4">
                Page {page} of {totalPages}
              </span>
              <Button 
                variant="outline" 
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
