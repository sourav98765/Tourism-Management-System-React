import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { AdminPage } from "./components/admin/AdminPage";
import { AuthModal } from "./components/auth/AuthModal";
import { Header } from "./components/common/Header";
import { CustomerPage } from "./components/customer/CustomerPage";

export default function App() {
  const [view, setView] = useState("customer");
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header view={view} onChangeView={setView} onOpenAuth={() => setAuthOpen(true)} />
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {view === "customer" ? (
            <CustomerPage onOpenAuth={() => setAuthOpen(true)} />
          ) : (
            <AdminPage onOpenAuth={() => setAuthOpen(true)} />
          )}
        </motion.div>
      </AnimatePresence>
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
