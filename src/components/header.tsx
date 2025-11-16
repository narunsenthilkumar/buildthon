'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LifeBuoy, LogOut, Settings, User } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';

const pageTitles: { [key: string]: string } = {
  '/': 'Dashboard',
  '/search': 'Terminology Search',
  '/patients': 'Patient Management',
  '/upload': 'FHIR Bundle Uploader',
  '/docs': 'API Documentation',
  '/signin': 'Sign In',
  '/signup': 'Sign Up',
};

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { auth, user, isUserLoading } = useFirebase();
  const title = pageTitles[pathname] || 'AyusLink';

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/signin');
    }
  };

  const getInitials = (email: string | null | undefined) => {
    if (!email) return 'AU';
    return email.substring(0, 2).toUpperCase();
  };
  
  const showUserMenu = !isUserLoading && user && pathname !== '/signin' && pathname !== '/signup';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/90 px-4 backdrop-blur-sm md:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <h1 className="font-headline text-xl font-bold tracking-tight">{title}</h1>
      <div className="ml-auto flex items-center gap-2">
        {showUserMenu && (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`}
                      alt="User Avatar"
                      data-ai-hint="person face"
                    />
                    <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{user.email || 'Ayush User'}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('#')}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('#')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('#')}>
                  <LifeBuoy className="mr-2 h-4 w-4" />
                  <span>Support</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  );
}
