import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Briefcase, Users, GraduationCap, MessageSquare, TrendingUp, Award } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary via-primary to-chart-4 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative px-6 py-16 max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4" data-testid="text-hero-title">
            Resilient Youth of Tomorrow
          </h1>
          <p className="text-lg opacity-95 mb-8 leading-relaxed" data-testid="text-hero-subtitle">
            Empowering young adults to find jobs, build skills, connect with mentors, and create their future
          </p>
          <Button
            size="lg"
            variant="outline"
            className="bg-white/10 border-white/30 text-white backdrop-blur-sm hover:bg-white/20 rounded-full px-8"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="px-6 py-12 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-8" data-testid="text-features-title">
          Everything You Need to Succeed
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="p-6 hover-elevate" data-testid="card-feature-jobs">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Find Jobs</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Browse location-based job opportunities tailored for youth and young adults
            </p>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-feature-training">
            <div className="w-12 h-12 rounded-full bg-chart-2/10 flex items-center justify-center mb-4">
              <GraduationCap className="w-6 h-6 text-chart-2" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Build Skills</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Access training programs, workshops, and resume building tools
            </p>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-feature-mentors">
            <div className="w-12 h-12 rounded-full bg-chart-3/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-chart-3" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Find Mentors</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Connect with experienced professionals in your area who can guide your career
            </p>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-feature-community">
            <div className="w-12 h-12 rounded-full bg-chart-4/10 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-chart-4" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Join Communities</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Connect with peers, share experiences, and grow together
            </p>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-feature-growth">
            <div className="w-12 h-12 rounded-full bg-chart-5/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-chart-5" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Track Progress</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Monitor your applications, achievements, and career development journey
            </p>
          </Card>

          <Card className="p-6 hover-elevate" data-testid="card-feature-celebrate">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Award className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Celebrate Together</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Recognize birthdays, milestones, and achievements in our community
            </p>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="px-6 py-16 bg-muted/30">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4" data-testid="text-cta-title">
            Ready to Start Your Journey?
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Join Resilient Youth of Tomorrow and take the first step toward your future
          </p>
          <Button
            size="lg"
            className="rounded-full px-8"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-join-now"
          >
            Join Now
          </Button>
        </div>
      </div>
    </div>
  );
}
