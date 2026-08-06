import { AnimatePresence, motion } from "framer-motion";
import { Compass, LogIn, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "./Button";

export function Header({ view, onChangeView, onOpenAuth }) {
  const { user, profile, isAdmin, firebaseReady, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={() => onChangeView("customer")}>
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal text-white shadow-lg shadow-teal/20">
            <Compass className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-ink sm:text-lg">Tourism Management</h1>
            <p className="hidden text-xs text-sage sm:block">Browse, book, and manage memorable trips</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-2xl border border-line bg-white/70 p-1 sm:flex">
            <button
              type="button"
              onClick={() => onChangeView("customer")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                view === "customer" ? "bg-coral text-white shadow-sm" : "text-sage hover:text-ink"
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => onChangeView("admin")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                view === "admin" ? "bg-coral text-white shadow-sm" : "text-sage hover:text-ink"
              }`}
            >
              Admin
            </button>
          </div>

          {!firebaseReady ? (
            <span className="hidden rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 lg:inline-flex">
              Demo data
            </span>
          ) : null}

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((current) => !current)}
                className="flex items-center gap-2 rounded-2xl border border-line bg-white px-2 py-2 transition hover:border-teal/30"
                aria-expanded={menuOpen}
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="h-8 w-8 rounded-xl object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-soft text-teal">
                    <UserRound className="h-4 w-4" />
                  </span>
                )}
                <span className="hidden max-w-32 truncate pr-1 text-sm font-semibold text-ink md:block">
                  {profile?.displayName || user.displayName || user.email}
                </span>
              </button>

              <AnimatePresence>
                {menuOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-64 rounded-2xl border border-line bg-cream p-2 shadow-card"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-bold text-ink">{profile?.displayName || user.displayName || "Traveler"}</p>
                      <p className="truncate text-xs text-sage">{user.email}</p>
                    </div>
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeView("admin");
                          setMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-teal-soft"
                      >
                        <ShieldCheck className="h-4 w-4" /> Admin dashboard
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        setMenuOpen(false);
                        onChangeView("customer");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          ) : (
            <Button icon={LogIn} onClick={onOpenAuth} className="px-3 sm:px-4">
              <span className="hidden sm:inline">Sign in</span>
              <span className="sm:hidden">Login</span>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-line bg-white/60 p-1 sm:hidden">
        <button
          type="button"
          onClick={() => onChangeView("customer")}
          className={`rounded-xl py-2 text-sm font-semibold ${view === "customer" ? "bg-coral text-white" : "text-sage"}`}
        >
          Customer
        </button>
        <button
          type="button"
          onClick={() => onChangeView("admin")}
          className={`rounded-xl py-2 text-sm font-semibold ${view === "admin" ? "bg-coral text-white" : "text-sage"}`}
        >
          Admin
        </button>
      </div>
    </header>
  );
}
