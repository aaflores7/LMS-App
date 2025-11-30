'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getDashboardStatistics, DashboardStats } from '../lib/api';

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await getDashboardStatistics();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
        Mini-LMS Dashboard
      </h1>
      
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Books</CardDescription>
              <CardTitle className="text-3xl">{stats.totalBooks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Available</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.availableBooks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Members</CardDescription>
              <CardTitle className="text-3xl">{stats.totalMembers}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Loans</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{stats.activeLoans}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Overdue Loans</CardDescription>
              <CardTitle className="text-3xl text-red-600">{stats.overdueLoans}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Catalog Search</CardTitle>
            <CardDescription>Find books by title or author</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/search">
              <Button className="w-full">Go to Search</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>All Books</CardTitle>
            <CardDescription>Browse complete catalog</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/books">
              <Button className="w-full" variant="outline">View Catalog</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Circulation</CardTitle>
            <CardDescription>Check-out and returns</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/checkout">
              <Button className="w-full" variant="secondary">Go to Checkout</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <CardTitle>Members</CardTitle>
            <CardDescription>Manage library members</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/members">
              <Button className="w-full" variant="outline">Manage Members</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
