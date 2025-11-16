'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, Search, Upload, BookOpen, Users } from 'lucide-react';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/search', label: 'Terminology Search', icon: Search },
  { href: '/patients', label: 'Patients', icon: Users },
  { href: '/upload', label: 'Bundle Uploader', icon: Upload },
  { href: '/docs', label: 'API Docs', icon: BookOpen },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref>
            <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.label}>
              <span>
                <item.icon />
                <span>{item.label}</span>
              </span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
