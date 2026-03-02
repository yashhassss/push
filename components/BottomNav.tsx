"use client";

import Link from 'next/link';
import { Home, Dumbbell, CalendarRange, LineChart, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

export default function BottomNav() {
    const pathname = usePathname();

    const links = [
        { href: '/', label: 'Home', icon: Home },
        { href: '/workouts', label: 'Workout', icon: Dumbbell },
        { href: '/routines', label: 'Routines', icon: CalendarRange },
        { href: '/progress', label: 'Progress', icon: LineChart },
    ];

    if (pathname === '/sign-in') return null;

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border pb-safe sm:hidden">
            <div className="flex justify-around items-center h-16">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={clsx(
                                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] font-medium">{link.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
