import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <span className="brand">ReactExpress</span>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/about">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
