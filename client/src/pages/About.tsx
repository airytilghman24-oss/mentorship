import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  Target, 
  Users, 
  Star,
  Quote,
  ArrowLeft,
  Mail,
  Linkedin,
  Shield,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { Link } from "wouter";

const reviews = [
  {
    id: 1,
    name: "Marcus Thompson",
    role: "Program Participant",
    rating: 5,
    text: "This platform changed my life. I found my first job through the mentorship program and now I'm helping others do the same.",
    avatar: null,
  },
  {
    id: 2,
    name: "Jasmine Williams",
    role: "Youth Member",
    rating: 5,
    text: "The training programs helped me get certified in IT. Now I have a stable career and can support my family.",
    avatar: null,
  },
  {
    id: 3,
    name: "David Chen",
    role: "Community Partner",
    rating: 5,
    text: "Working with Resilient Youth has been incredible. Their dedication to empowering young people is truly inspiring.",
    avatar: null,
  },
  {
    id: 4,
    name: "Aaliyah Jackson",
    role: "Mentee",
    rating: 5,
    text: "My mentor helped me navigate college applications and scholarships. I'm now a first-generation college student!",
    avatar: null,
  },
];

export default function About() {
  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gradient-to-r from-primary to-chart-4 border-b">
        <div className="px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button size="icon" variant="ghost" className="text-white" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-white" data-testid="text-page-title">About Us</h1>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 space-y-8">
        {/* Founder Section */}
        <section data-testid="section-founder">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            Meet Our Founder
          </h2>
          <Card className="p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <Avatar className="w-24 h-24 mb-4 border-4 border-primary/20">
                <AvatarImage src={undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                  RY
                </AvatarFallback>
              </Avatar>
              <h3 className="text-xl font-bold" data-testid="text-founder-name">Resilient Youth Founder</h3>
              <p className="text-muted-foreground">Founder & Executive Director</p>
              <div className="flex gap-2 mt-3">
                <Badge variant="secondary">Youth Advocate</Badge>
                <Badge variant="secondary">Community Leader</Badge>
              </div>
            </div>
            
            <div className="space-y-4 text-sm leading-relaxed">
              <p>
                Resilient Youth of Tomorrow was founded with a powerful vision: to create pathways for young people 
                facing barriers to success. Our founder experienced firsthand the challenges that many youth encounter—
                limited access to opportunities, lack of mentorship, and systemic obstacles.
              </p>
              <p>
                Driven by a passion for change, they established this organization to bridge the gap between 
                potential and opportunity. Today, Resilient Youth of Tomorrow serves hundreds of young people 
                through job placement, training programs, mentorship, and community building.
              </p>
              <p>
                "Every young person deserves the chance to build a bright future. Our mission is to provide the 
                tools, connections, and support they need to succeed."
              </p>
            </div>

            <div className="flex gap-3 mt-6 justify-center">
              <Button size="sm" variant="outline" data-testid="button-contact">
                <Mail className="w-4 h-4 mr-2" />
                Contact
              </Button>
              <Button size="sm" variant="outline" data-testid="button-linkedin">
                <Linkedin className="w-4 h-4 mr-2" />
                Connect
              </Button>
            </div>
          </Card>
        </section>

        {/* Mission Section */}
        <section data-testid="section-mission">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-chart-2" />
            Our Mission
          </h2>
          <Card className="p-6">
            <p className="text-sm leading-relaxed mb-4">
              Resilient Youth of Tomorrow is dedicated to empowering youth and young adults by providing 
              comprehensive career development services, mentorship opportunities, and community connections 
              that foster personal and professional growth.
            </p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3">
                <div className="text-2xl font-bold text-primary" data-testid="stat-youth-served">500+</div>
                <div className="text-xs text-muted-foreground">Youth Served</div>
              </div>
              <div className="p-3">
                <div className="text-2xl font-bold text-chart-2" data-testid="stat-jobs-placed">150+</div>
                <div className="text-xs text-muted-foreground">Jobs Placed</div>
              </div>
              <div className="p-3">
                <div className="text-2xl font-bold text-chart-3" data-testid="stat-mentors">50+</div>
                <div className="text-xs text-muted-foreground">Active Mentors</div>
              </div>
            </div>
          </Card>
        </section>

        {/* Reviews Section */}
        <section data-testid="section-reviews">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            What People Say
          </h2>
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id} className="p-5" data-testid={`card-review-${review.id}`}>
                <div className="flex items-start gap-3">
                  <Quote className="w-6 h-6 text-primary/30 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed mb-3 italic">
                      "{review.text}"
                    </p>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={review.avatar || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {getInitials(review.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{review.name}</p>
                        <p className="text-xs text-muted-foreground">{review.role}</p>
                      </div>
                      <div className="ml-auto flex gap-0.5">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Values Section */}
        <section data-testid="section-values">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-chart-3" />
            Our Values
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <h4 className="font-semibold text-sm">Resilience</h4>
              <p className="text-xs text-muted-foreground mt-1">Building strength through challenges</p>
            </Card>
            <Card className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-chart-2/10 flex items-center justify-center mx-auto mb-2">
                <Users className="w-5 h-5 text-chart-2" />
              </div>
              <h4 className="font-semibold text-sm">Community</h4>
              <p className="text-xs text-muted-foreground mt-1">Growing together as one</p>
            </Card>
            <Card className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-chart-3/10 flex items-center justify-center mx-auto mb-2">
                <Target className="w-5 h-5 text-chart-3" />
              </div>
              <h4 className="font-semibold text-sm">Opportunity</h4>
              <p className="text-xs text-muted-foreground mt-1">Creating pathways to success</p>
            </Card>
            <Card className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-chart-4/10 flex items-center justify-center mx-auto mb-2">
                <Lightbulb className="w-5 h-5 text-chart-4" />
              </div>
              <h4 className="font-semibold text-sm">Empowerment</h4>
              <p className="text-xs text-muted-foreground mt-1">Unlocking potential in every youth</p>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
