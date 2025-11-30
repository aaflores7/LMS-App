'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { searchBooks, Book } from '../../lib/api';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query) {
      toast.error('Please enter a search query');
      return;
    }

    setLoading(true);
    try {
      const results = await searchBooks(query);
      setBooks(results);
      if (results.length === 0) {
        toast.info('No books found');
      } else {
        toast.success(`Found ${results.length} book(s)`);
      }
    } catch (error) {
      toast.error('Failed to search books');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Catalog Search</h1>
      
      <div className="flex gap-4 mb-8">
        <Input 
          placeholder="Search by title or author..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <Button onClick={handleSearch} disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((book) => (
          <Card key={book.id}>
            <CardHeader>
              <CardTitle className="text-lg">{book.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500 mb-2">by {book.author}</p>
              <p className="text-xs text-gray-400 mb-4">ISBN: {book.isbn}</p>
              <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                book.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {book.isAvailable ? 'Available' : 'Out of Stock'}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
