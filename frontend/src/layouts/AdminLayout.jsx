import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';

function AdminLayout() {
  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <AdminSidebar />
      <main className="ml-[105px] min-h-screen">
        <div className="mx-auto w-full max-w-[1600px] px-5 py-7 md:px-7 md:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
