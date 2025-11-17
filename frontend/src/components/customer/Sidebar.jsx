export default function Sidebar({ currentPath = '/' }) {
    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        window.location.href = '/customer/login';
    };
    const links = [
        { href: '/customer', label: 'Dashboard' },
        { href: '/customer/my-orders', label: 'My Orders' },
        { href: '/customer/my-profile', label: 'My Profile' },
    ];
    return (
        <>
            <aside className="w-64 bg-white shadow h-screen p-6 hidden md:block relative">
                <div className="text-2xl font-bold mb-8">Customer</div>
                <nav className="flex flex-col space-y-4">
                    {links.map(link => (
                        <a
                            key={link.href}
                            href={link.href}
                            className={`hover:text-primarycolor${currentPath === link.href ? ' active text-primarycolor font-semibold' : ''}`}
                        >
                            {link.label}
                        </a>
                    ))}
                    <button
                        onClick={handleLogout}
                        className="text-center absolute bottom-3 left-3 right-3 border border-gray-200 rounded-full px-4 py-2 bg-white hover:bg-gray-100"
                    >
                        Logout
                    </button>
                </nav>
            </aside>
        </>
    );
}