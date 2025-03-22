
import React from 'react';
import Header from '@/components/Header';
import AdminLoginCard from '@/components/admin/AdminLoginCard';

const AdminLogin: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header />
      
      <div className="container mx-auto max-w-md py-12">
        <AdminLoginCard />
      </div>
    </div>
  );
};

export default AdminLogin;
