'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { getMemberReservations, cancelReservation, Reservation } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import { useRouter } from 'next/navigation';

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadReservations();
  }, [user]);

  const loadReservations = async () => {
    setLoading(true);
    try {
      // For demo, using memberId = 1. In production, get from user profile
      const data = await getMemberReservations(1);
      setReservations(data);
    } catch (err: any) {
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await cancelReservation(id);
      toast.success('Reservation cancelled');
      loadReservations();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (!user) {
    return <div className="container mx-auto p-8">Please log in to view reservations</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">My Reservations</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Pending Holds</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : reservations.length === 0 ? (
            <p className="text-gray-500">No active reservations</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book</TableHead>
                  <TableHead>Reserved On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservations.map((reservation) => (
                  <TableRow key={reservation.id}>
                    <TableCell>{reservation.book?.title || 'Unknown'}</TableCell>
                    <TableCell>{new Date(reservation.reservationDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-800">
                        {reservation.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        onClick={() => handleCancel(reservation.id)}
                      >
                        Cancel
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
