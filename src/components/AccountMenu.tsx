import { Link } from 'react-router-dom';
import { LogOut, User, Settings, Zap } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export function AccountMenu() {
  const { isAuthenticated, profile, login, logout, hasNostrExtension, isLoading } = useAuth();

  // Logged out state
  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        {!hasNostrExtension && (
          <a
            href="https://getalby.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:block text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            Get Extension
          </a>
        )}
        <Button
          onClick={login}
          disabled={isLoading || !hasNostrExtension}
          variant="default"
          size="sm"
          className="gap-2"
          title={hasNostrExtension ? 'Login with Nostr' : 'Install a Nostr extension first'}
        >
          <Zap className="h-4 w-4" />
          <span className="hidden sm:inline">
            {isLoading ? 'Connecting...' : 'Connect Nostr'}
          </span>
          <span className="sm:hidden">
            {isLoading ? '...' : 'Connect'}
          </span>
        </Button>
      </div>
    );
  }

  // Get display name and initials
  const displayName = profile?.displayName || profile?.name || 'User';
  const initials = displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Shorten pubkey for display
  const shortPubkey = profile?.pubkey
    ? `${profile.pubkey.slice(0, 8)}...${profile.pubkey.slice(-8)}`
    : '';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "relative h-10 gap-2 px-2 hover:bg-accent/10",
            "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          )}
        >
          {/* Avatar */}
          <Avatar className="h-8 w-8 border-2 border-primary/20">
            <AvatarImage src={profile?.picture} alt={displayName} />
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>

          {/* Name (hidden on mobile) */}
          <span className="hidden md:inline text-sm font-medium max-w-[120px] truncate">
            {displayName}
          </span>

          {/* Verified badge if has nip05 */}
          {profile?.nip05 && (
            <Badge variant="secondary" className="hidden lg:flex h-5 px-1.5 text-[10px]">
              <Zap className="h-3 w-3 mr-0.5" />
              Verified
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        {/* User Info Header */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border-2 border-primary/20">
                <AvatarImage src={profile?.picture} alt={displayName} />
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <p className="text-sm font-semibold leading-none">{displayName}</p>
                {profile?.nip05 && (
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <Zap className="h-3 w-3 text-primary" />
                    {profile.nip05}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 px-2 py-1.5 bg-muted/50 rounded text-xs font-mono text-muted-foreground">
              <span className="truncate">{shortPubkey}</span>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Menu Items */}
        <DropdownMenuItem asChild>
          <Link to="/about" className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            <span>My Profile</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link to="/creative-lab" className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            <span>Creator Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem
          onClick={logout}
          className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
