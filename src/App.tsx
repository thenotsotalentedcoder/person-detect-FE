import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scan, 
  UserPlus, 
  Users, 
  ShieldCheck, 
  GearSix,
  CaretLeft,
  CaretRight
} from '@phosphor-icons/react';

// Pages
import Dashboard from './pages/Dashboard';
import Enrollment from './pages/Enrollment';
import RecordArchive from './pages/RecordArchive';

const SidebarItem = ({ to, icon: Icon, label, collapsed }: { to: string, icon: any, label: string, collapsed: boolean }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `
      flex items-center gap-4 px-4 py-3 transition-all duration-200 group
      ${isActive 
        ? 'border-l-4 border-primary bg-primary/5 text-primary' 
        : 'border-l-4 border-transparent text-text-muted hover:text-text-primary hover:bg-surface/50'}
    `}
  >
    <Icon size={24} weight="duotone" className="min-w-[24px]" />
    {!collapsed && (
      <span className="font-medium text-sm whitespace-nowrap overflow-hidden transition-all duration-300">
        {label}
      </span>
    )}
  </NavLink>
);

const PageLayout = ({ children }: { children: React.ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Identity Verification';
      case '/enroll': return 'Student Enrollment';
      case '/students': return 'Student Records';
      default: return 'UniVision Dashboard';
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: collapsed ? 64 : 240 }}
        className="fixed left-0 top-0 h-full bg-surface border-r border-border z-50 flex flex-col"
      >
        <div className="h-16 flex items-center px-5 border-b border-border mb-4">
          <ShieldCheck size={32} weight="bold" className="text-primary min-w-[32px]" />
          {!collapsed && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="ml-3 font-bold text-lg tracking-tight"
            >
              UniVision
            </motion.span>
          )}
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarItem to="/" icon={Scan} label="Verify Identity" collapsed={collapsed} />
          <SidebarItem to="/enroll" icon={UserPlus} label="Enroll Student" collapsed={collapsed} />
          <SidebarItem to="/students" icon={Users} label="Student Records" collapsed={collapsed} />
        </nav>

        <div className="p-4 border-t border-border">
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full h-10 flex items-center justify-center rounded-button hover:bg-background transition-colors text-text-muted"
          >
            {collapsed ? <CaretRight weight="bold" /> : <CaretLeft weight="bold" />}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main 
        className="flex-1 transition-all duration-300"
        style={{ marginLeft: collapsed ? 64 : 240 }}
      >
        {/* Top Bar */}
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-40 px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold tracking-tight uppercase text-sm text-text-muted font-bold">
              {getPageTitle()}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-success/10 border border-success/20 text-success text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              CV Engine Online
            </div>
            <GearSix size={20} weight="bold" className="text-text-muted cursor-pointer hover:text-text-primary transition-colors" />
          </div>
        </header>

        {/* Dynamic Page Routing */}
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="p-8"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <PageLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/enroll" element={<Enrollment />} />
          <Route path="/students" element={<RecordArchive />} />
        </Routes>
      </PageLayout>
    </Router>
  );
}
