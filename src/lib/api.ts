const API_BASE_URL = 'http://localhost:5141/api';

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  isAvailable: boolean;
  categoryId?: number;
  category?: Category;
  imageUrl?: string;
}

export interface Member {
  id: number;
  name: string;
  email: string;
}

export interface Loan {
  id: number;
  bookId: number;
  book?: Book;
  memberId: number;
  member?: Member;
  loanDate: string;
  returnDate?: string;
  finePaid: boolean;
}

export interface Category {
  id: number;
  name: string;
}

export interface Reservation {
  id: number;
  bookId: number;
  book?: Book;
  memberId: number;
  member?: Member;
  reservationDate: string;
  status: string;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface DashboardStats {
  totalBooks: number;
  availableBooks: number;
  totalMembers: number;
  activeLoans: number;
  overdueLoans: number;
}

// Books
export async function searchBooks(query: string): Promise<Book[]> {
  const res = await fetch(`${API_BASE_URL}/books/search?query=${encodeURIComponent(query)}`);
  if (!res.ok) {
    throw new Error('Failed to fetch books');
  }
  return res.json();
}

export async function getAllBooks(
  page: number = 1,
  pageSize: number = 10,
  author?: string,
  isAvailable?: boolean
): Promise<PaginatedResult<Book>> {
  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (author) params.append('author', author);
  if (isAvailable !== undefined) params.append('isAvailable', isAvailable.toString());

  const res = await fetch(`${API_BASE_URL}/books?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Failed to fetch books');
  }
  return res.json();
}

// Loans
export async function checkoutBook(bookId: number, memberId: number): Promise<Loan> {
  const res = await fetch(`${API_BASE_URL}/loans/checkout?bookId=${bookId}&memberId=${memberId}`, {
    method: 'POST',
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to checkout book');
  }
  return res.json();
}

export async function getOverdueFine(loanId: number): Promise<number> {
  const res = await fetch(`${API_BASE_URL}/loans/overdue/${loanId}`);
  if (!res.ok) {
    throw new Error('Failed to get overdue fine');
  }
  return res.json();
}

export async function returnBook(loanId: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/loans/return/${loanId}`, {
    method: 'POST',
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to return book');
  }
}

export async function getActiveLoans(): Promise<Loan[]> {
  const res = await fetch(`${API_BASE_URL}/loans/active`);
  if (!res.ok) {
    throw new Error('Failed to fetch active loans');
  }
  return res.json();
}

// Members
export async function getMembers(page: number = 1, pageSize: number = 10): Promise<PaginatedResult<Member>> {
  const res = await fetch(`${API_BASE_URL}/members?page=${page}&pageSize=${pageSize}`);
  if (!res.ok) {
    throw new Error('Failed to fetch members');
  }
  return res.json();
}

export async function getMember(id: number): Promise<Member> {
  const res = await fetch(`${API_BASE_URL}/members/${id}`);
  if (!res.ok) {
    throw new Error('Failed to fetch member');
  }
  return res.json();
}

export async function getMemberLoans(id: number): Promise<Loan[]> {
  const res = await fetch(`${API_BASE_URL}/members/${id}/loans`);
  if (!res.ok) {
    throw new Error('Failed to fetch member loans');
  }
  return res.json();
}

export async function createMember(member: Omit<Member, 'id'>): Promise<Member> {
  const res = await fetch(`${API_BASE_URL}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(member),
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to create member');
  }
  return res.json();
}

export async function updateMember(id: number, member: Member): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/members/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(member),
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to update member');
  }
}

export async function deleteMember(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/members/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to delete member');
  }
}

// Dashboard
export async function getDashboardStatistics(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE_URL}/dashboard/statistics`);
  if (!res.ok) {
    throw new Error('Failed to fetch statistics');
  }
  return res.json();
}

// Authentication
export async function register(username: string, email: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to register');
  }
}

export async function login(username: string, password: string): Promise<{ token: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to login');
  }
  return res.json();
}

// Categories
export async function getCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE_URL}/categories`);
  if (!res.ok) {
    throw new Error('Failed to fetch categories');
  }
  return res.json();
}

// Reservations
export async function createReservation(bookId: number, memberId: number): Promise<Reservation> {
  const res = await fetch(`${API_BASE_URL}/reservations?bookId=${bookId}&memberId=${memberId}`, {
    method: 'POST',
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || 'Failed to create reservation');
  }
  return res.json();
}

export async function getMemberReservations(memberId: number): Promise<Reservation[]> {
  const res = await fetch(`${API_BASE_URL}/reservations/member/${memberId}`);
  if (!res.ok) {
    throw new Error('Failed to fetch reservations');
  }
  return res.json();
}

export async function cancelReservation(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/reservations/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error('Failed to cancel reservation');
  }
}