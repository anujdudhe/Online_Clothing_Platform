import { useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';

export default function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="container py-8">
      <div className="grid gap-8 md:grid-cols-4">
        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>
                Welcome back, {user?.name || 'User'}!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="profile" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="profile">Profile</TabsTrigger>
                  <TabsTrigger value="orders">Orders</TabsTrigger>
                </TabsList>
                <TabsContent value="profile">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium">Personal Information</h3>
                      <p className="text-sm text-muted-foreground">
                        Update your personal information
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="font-medium">Name:</span> {user?.name || 'N/A'}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Email:</span> {user?.email || 'N/A'}
                      </p>
                      {user?.phone && (
                        <p className="text-sm">
                          <span className="font-medium">Phone:</span> {user.phone}
                        </p>
                      )}
                    </div>
                    <Button variant="outline" className="w-full">
                      Edit Profile
                    </Button>
                  </div>
                </TabsContent>
                <TabsContent value="orders">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium">Order History</h3>
                      <p className="text-sm text-muted-foreground">
                        View your recent orders
                      </p>
                    </div>
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No orders found</p>
                      <Button variant="outline" className="mt-4" onClick={() => navigate('/products')}>
                        Start Shopping
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
