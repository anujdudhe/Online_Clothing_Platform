import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, ArrowUpDown, MoreHorizontal, Truck, Check, X, Clock } from 'lucide-react';
import { format } from 'date-fns';

type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

type Order = {
  id: string;
  orderNumber: string;
  customer: string;
  date: string;
  status: OrderStatus;
  total: number;
  paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded';
  items: number;
};

export default function Orders() {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Mock data - in a real app, this would come from an API
  const orders: Order[] = [
    {
      id: '1',
      orderNumber: 'ORD-2023-1001',
      customer: 'John Doe',
      date: '2023-06-15T10:30:00',
      status: 'delivered',
      total: 12999,
      paymentStatus: 'paid',
      items: 2,
    },
    {
      id: '2',
      orderNumber: 'ORD-2023-1002',
      customer: 'Jane Smith',
      date: '2023-06-16T14:45:00',
      status: 'shipped',
      total: 7599,
      paymentStatus: 'paid',
      items: 1,
    },
    {
      id: '3',
      orderNumber: 'ORD-2023-1003',
      customer: 'Robert Johnson',
      date: '2023-06-17T09:15:00',
      status: 'processing',
      total: 21999,
      paymentStatus: 'paid',
      items: 3,
    },
    {
      id: '4',
      orderNumber: 'ORD-2023-1004',
      customer: 'Emily Davis',
      date: '2023-06-18T16:20:00',
      status: 'pending',
      total: 8999,
      paymentStatus: 'pending',
      items: 1,
    },
    {
      id: '5',
      orderNumber: 'ORD-2023-1005',
      customer: 'Michael Brown',
      date: '2023-06-19T11:10:00',
      status: 'cancelled',
      total: 14999,
      paymentStatus: 'refunded',
      items: 2,
    },
  ];

  const getStatusBadge = (status: OrderStatus) => {
    const statusConfig = {
      pending: {
        bg: 'bg-yellow-50',
        text: 'text-yellow-800',
        icon: <Clock className="h-3.5 w-3.5 mr-1.5" />,
        label: 'Pending',
      },
      processing: {
        bg: 'bg-blue-50',
        text: 'text-blue-800',
        icon: <MoreHorizontal className="h-3.5 w-3.5 mr-1.5" />,
        label: 'Processing',
      },
      shipped: {
        bg: 'bg-indigo-50',
        text: 'text-indigo-800',
        icon: <Truck className="h-3.5 w-3.5 mr-1.5" />,
        label: 'Shipped',
      },
      delivered: {
        bg: 'bg-green-50',
        text: 'text-green-800',
        icon: <Check className="h-3.5 w-3.5 mr-1.5" />,
        label: 'Delivered',
      },
      cancelled: {
        bg: 'bg-red-50',
        text: 'text-red-800',
        icon: <X className="h-3.5 w-3.5 mr-1.5" />,
        label: 'Cancelled',
      },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <Badge className={`${config.bg} ${config.text} font-medium`}>
        {config.icon}
        {config.label}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusConfig = {
      paid: {
        bg: 'bg-green-50',
        text: 'text-green-800',
        label: 'Paid',
      },
      pending: {
        bg: 'bg-yellow-50',
        text: 'text-yellow-800',
        label: 'Pending',
      },
      failed: {
        bg: 'bg-red-50',
        text: 'text-red-800',
        label: 'Failed',
      },
      refunded: {
        bg: 'bg-gray-50',
        text: 'text-gray-800',
        label: 'Refunded',
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

    return (
      <Badge variant="outline" className={`${config.bg} ${config.text} border-0`}>
        {config.label}
      </Badge>
    );
  };

  const filteredOrders = orders.filter(order => 
    order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            Manage and track customer orders
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search orders..."
            className="pl-8 sm:w-[200px] md:w-[300px]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" className="h-8">
                <ArrowUpDown className="mr-2 h-3.5 w-3.5" />
                Sort By
              </Button>
              <Button variant="outline" size="sm" className="h-8">
                Filter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      <div className="font-medium">{order.orderNumber}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(order.date)}
                      </div>
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(order.date)}
                    </TableCell>
                    <TableCell>{order.items} {order.items === 1 ? 'item' : 'items'}</TableCell>
                    <TableCell>₹{order.total.toLocaleString('en-IN')}</TableCell>
                    <TableCell>{getPaymentStatusBadge(order.paymentStatus)}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredOrders.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No orders found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your search or filter to find what you're looking for.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
