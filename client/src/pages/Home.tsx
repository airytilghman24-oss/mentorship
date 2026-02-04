import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Briefcase,
  GraduationCap,
  Users,
  MessageSquare,
  Cake,
  TrendingUp,
  Award,
  ChevronRight,
  Handshake,
  UserPlus,
  Info,
} from "lucide-react";
import type { User } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();

  // Fetch users with upcoming birthdays
  const { data: upcomingBirthdays = [] } = useQuery<User[]>({
    queryKey: ["/api/birthdays/upcoming"],
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const formatBirthday = (birthday: string | null) => {
    if (!birthday) return null;
    const date = new Date(birthday);
    const today = new Date();
    const thisYear = today.getFullYear();
    const birthdayThisYear = new Date(thisYear, date.getMonth(), date.getDate());
    
    if (birthdayThisYear.toDateString() === today.toDateString()) {
      return "Today!";
    }
    
    const daysUntil = Math.ceil((birthdayThisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntil > 0 && daysUntil <= 7) {
      return `in ${daysUntil} day${daysUntil > 1 ? 's' : ''}`;
    }
    
    return null;
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card border-b border-card-border">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-welcome">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
            </h1>
            <p className="text-sm text-muted-foreground">Let's build your future together</p>
          </div>
          <Link href="/profile">
            <button data-testid="button-profile">
              <Avatar className="w-10 h-10 hover-elevate">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>
            </button>
          </Link>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Birthday Celebrations */}
        {upcomingBirthdays.length > 0 && (
          <Card
            className="p-5 bg-gradient-to-br from-primary via-primary to-chart-4 text-white border-0 overflow-hidden relative"
            data-testid="card-birthday-celebration"
          >
            <div className="absolute right-0 top-0 text-6xl opacity-20">🎉</div>
            <div className="absolute left-0 bottom-0 text-6xl opacity-20">🎂</div>
            <div className="relative">
              <div className="flex items-center gap-2 mb-3">
                <Cake className="w-5 h-5" />
                <h3 className="font-semibold text-lg">Upcoming Birthdays</h3>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar">
                {upcomingBirthdays.slice(0, 5).map((birthdayUser) => {
                  const countdown = formatBirthday(birthdayUser.birthday);
                  return (
                    <div
                      key={birthdayUser.id}
                      className="flex flex-col items-center gap-2 min-w-[80px]"
                      data-testid={`birthday-user-${birthdayUser.id}`}
                    >
                      <Avatar className="w-12 h-12 border-2 border-white/50">
                        <AvatarImage src={birthdayUser.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-white/20 text-white font-semibold text-xs">
                          {getInitials(birthdayUser.firstName, birthdayUser.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-center">
                        <p className="text-xs font-medium leading-tight">
                          {birthdayUser.firstName || "User"}
                        </p>
                        {countdown && (
                          <p className="text-[10px] opacity-90 leading-tight">{countdown}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        )}

        {/* Quick Access Cards */}
        <div>
          <h2 className="text-lg font-semibold mb-4" data-testid="text-quick-access">Quick Access</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/jobs">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-jobs">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Find Jobs</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Browse opportunities
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>

            <Link href="/training">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-training">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-chart-2/10 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-chart-2" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Training</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Build new skills
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>

            <Link href="/mentors">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-mentors">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-chart-3/10 flex items-center justify-center">
                    <Users className="w-6 h-6 text-chart-3" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Find Mentors</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Get guidance
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>

            <Link href="/friends">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-friends">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-pink-500/10 flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-pink-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Friends</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Connect with others
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>

            <Link href="/messages">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-messages">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Messages</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Chat with friends
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>

            <Link href="/partners">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-partners">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-chart-4/10 flex items-center justify-center">
                    <Handshake className="w-6 h-6 text-chart-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Our Partners</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Partner organizations
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>

            <Link href="/about">
              <Card className="p-5 hover-elevate active-elevate-2 transition-transform" data-testid="card-quick-about">
                <div className="flex flex-col gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                    <Info className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">About Us</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Our story & reviews
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              </Card>
            </Link>
          </div>
        </div>

        {/* Progress Section */}
        <Card className="p-5" data-testid="card-progress">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-chart-5/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-chart-5" />
            </div>
            <div>
              <h3 className="font-semibold">Your Progress</h3>
              <p className="text-xs text-muted-foreground">Keep building your future</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-3 border-t border-border">
              <div className="flex items-center gap-3">
                <Award className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">Profile Completeness</span>
              </div>
              <span className="text-sm font-medium text-primary">
                {user?.bio && user?.school && user?.age ? "100%" : "50%"}
              </span>
            </div>
            {(!user?.bio || !user?.school || !user?.age) && (
              <Link href="/profile">
                <Button variant="outline" size="sm" className="w-full rounded-full" data-testid="button-complete-profile">
                  Complete Your Profile
                </Button>
              </Link>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
