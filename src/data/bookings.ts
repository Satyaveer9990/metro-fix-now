export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  serviceType: string;
  serviceName: string;
  address: string;
  city: string;
  bookingDate: string;
  bookingTime: string;
  status: "Pending" | "Assigned" | "Completed";
  technicianName?: string;
  createdAt: string;
}

// Mock bookings for demo
export const mockBookings: Booking[] = [
  {
    id: "BK001",
    customerName: "Rahul Sharma",
    phone: "9876543210",
    serviceType: "AC Service",
    serviceName: "Split AC Service",
    address: "B-12, Sector 62",
    city: "Noida",
    bookingDate: "2026-03-15",
    bookingTime: "10:00 AM",
    status: "Assigned",
    technicianName: "Manoj Kumar",
    createdAt: "2026-03-13T08:00:00Z",
  },
  {
    id: "BK002",
    customerName: "Rahul Sharma",
    phone: "9876543210",
    serviceType: "Plumber",
    serviceName: "Tap Repair/Replace",
    address: "B-12, Sector 62",
    city: "Noida",
    bookingDate: "2026-03-10",
    bookingTime: "02:00 PM",
    status: "Completed",
    technicianName: "Suresh Yadav",
    createdAt: "2026-03-09T12:00:00Z",
  },
];
