'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { checkoutBook, getOverdueFine, returnBook, getActiveLoans, Loan } from '../../lib/api';

export default function CheckoutPage() {
  const [bookId, setBookId] = useState('');
  const [memberId, setMemberId] = useState('');
  
  const [loanId, setLoanId] = useState('');
  const [fine, setFine] = useState<number | null>(null);

  const [activeLoans, setActiveLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadActiveLoans();
  }, []);

  const loadActiveLoans = async () => {
    try {
      const loans = await getActiveLoans();
      setActiveLoans(loans);
    } catch (err: any) {
      toast.error('Failed to load active loans');
    }
  };

  const handleCheckout = async () => {
    if (!bookId || !memberId) {
      toast.error('Please enter both Book ID and Member ID');
      return;
    }

    try {
      await checkoutBook(parseInt(bookId), parseInt(memberId));
      toast.success('Book checked out successfully!');
      setBookId('');
      setMemberId('');
      loadActiveLoans();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleReturn = async (id: number) => {
    setLoading(true);
    try {
      await returnBook(id);
      toast.success('Book returned successfully!');
      loadActiveLoans();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckFine = async () => {
    if (!loanId) {
      toast.error('Please enter a Loan ID');
      return;
    }

    try {
      const amount = await getOverdueFine(parseInt(loanId));
      setFine(amount);
      if (amount === 0) {
        toast.success('No overdue fine');
      } else {
        toast.info(`Overdue fine: $${amount.toFixed(2)}`);
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container mx-auto p-8 space-y-8">
      <h1 className="text-3xl font-bold mb-6">Circulation Desk</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Check-out Book</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Book ID</label>
              <Input 
                type="number"
                value={bookId} 
                onChange={(e) => setBookId(e.target.value)} 
                placeholder="Enter Book ID"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Member ID</label>
              <Input 
                type="number"
                value={memberId} 
                onChange={(e) => setMemberId(e.target.value)} 
                placeholder="Enter Member ID"
              />
            </div>
            <Button onClick={handleCheckout} className="w-full">Checkout</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overdue Calculator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Loan ID</label>
              <Input 
                type="number"
                value={loanId} 
                onChange={(e) => setLoanId(e.target.value)} 
                placeholder="Enter Loan ID"
              />
            </div>
            <Button onClick={handleCheckFine} variant="outline" className="w-full">Calculate Fine</Button>
            
            {fine !== null && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
                <p className="text-sm text-gray-500">Overdue Fine</p>
                <p className="text-2xl font-bold text-red-600">${fine.toFixed(2)}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Loans</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan ID</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Loan Date</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeLoans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">No active loans</TableCell>
                </TableRow>
              ) : (
                activeLoans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell>{loan.id}</TableCell>
                    <TableCell>{loan.book?.title}</TableCell>
                    <TableCell>{loan.member?.name}</TableCell>
                    <TableCell>{new Date(loan.loanDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button 
                        onClick={() => handleReturn(loan.id)} 
                        disabled={loading}
                        size="sm"
                      >
                        Return
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
