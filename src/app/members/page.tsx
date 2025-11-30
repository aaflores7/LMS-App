'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { getMembers, createMember, updateMember, deleteMember, getMemberLoans, Member, Loan } from '../../lib/api';

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberLoans, setMemberLoans] = useState<Loan[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoansDialogOpen, setIsLoansDialogOpen] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [isEditing, setIsEditing] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadMembers();
  }, [page]);

  const loadMembers = async () => {
    try {
      const result = await getMembers(page, 10);
      setMembers(result.items);
      setTotalPages(result.totalPages);
    } catch (err: any) {
      toast.error('Failed to load members');
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      if (isEditing && selectedMember) {
        await updateMember(selectedMember.id, { ...selectedMember, ...formData });
        toast.success('Member updated successfully');
      } else {
        await createMember(formData);
        toast.success('Member added successfully');
      }
      setIsDialogOpen(false);
      setFormData({ name: '', email: '' });
      setIsEditing(false);
      setSelectedMember(null);
      loadMembers();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleEdit = (member: Member) => {
    setSelectedMember(member);
    setFormData({ name: member.name, email: member.email });
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this member?')) return;
    
    try {
      await deleteMember(id);
      toast.success('Member deleted successfully');
      loadMembers();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleViewLoans = async (member: Member) => {
    try {
      const loans = await getMemberLoans(member.id);
      setMemberLoans(loans);
      setSelectedMember(member);
      setIsLoansDialogOpen(true);
    } catch (err: any) {
      toast.error('Failed to load loan history');
    }
  };

  return (
    <div className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Member Management</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setFormData({ name: '', email: '' });
              setIsEditing(false);
              setSelectedMember(null);
            }}>Add Member</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isEditing ? 'Edit Member' : 'Add New Member'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter name"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter email"
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                {isEditing ? 'Update' : 'Create'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Members</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">No members found</TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>{member.id}</TableCell>
                    <TableCell>{member.name}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell className="space-x-2">
                      <Button size="sm" variant="outline" onClick={() => handleEdit(member)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleViewLoans(member)}>
                        Loans
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(member.id)}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination Controls */}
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

      <Dialog open={isLoansDialogOpen} onOpenChange={setIsLoansDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Loan History - {selectedMember?.name}</DialogTitle>
          </DialogHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book</TableHead>
                <TableHead>Loan Date</TableHead>
                <TableHead>Return Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {memberLoans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">No loan history</TableCell>
                </TableRow>
              ) : (
                memberLoans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell>{loan.book?.title}</TableCell>
                    <TableCell>{new Date(loan.loanDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {loan.returnDate ? new Date(loan.returnDate).toLocaleDateString() : 'Not returned'}
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${loan.returnDate ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {loan.returnDate ? 'Returned' : 'Active'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DialogContent>
      </Dialog>
    </div>
  );
}
