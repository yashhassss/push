"use client";

import Link from 'next/link';
import { Home, Dumbbell, CalendarRange, LineChart, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

export default function Sidebar() {
    const pathname = usePathname();

    const links = [
        { href: '/', label: 'Dashboard', icon: Home },
        { href: '/workouts', label: 'Workouts', icon: Dumbbell },
        { href: '/routines', label: 'Routines', icon: CalendarRange },
        { href: '/progress', label: 'Progress', icon: LineChart },
        { href: '/settings', label: 'Settings', icon: Settings },
    ];

    if (pathname === '/sign-in') return null;

    return (
        <aside className="hidden sm:flex flex-col w-64 bg-card border-r border-border min-h-screen p-4 sticky top-0">
            <div className="flex items-center px-4 py-6 mb-4">
                <div className="relative group flex items-center gap-3">
                    <img src="/push_logo.png" alt="Push Logo" className="w-20 object-contain drop-shadow-[0_0_15px_rgba(124,92,252,0.6)] mix-blend-screen filter contrast-125" />
                </div>
            </div>

            <nav className="flex-1 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={clsx(
                                "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors font-medium",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                            )}
                        >
                            <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                            <span>{link.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}
