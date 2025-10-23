import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Camera, Cake, GraduationCap, MapPin, Calendar, LogOut } from "lucide-react";
import { format } from "date-fns";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    bio: "",
    school: "",
    age: "",
    birthday: "",
    location: "",
    interests: [] as string[],
  });
  const [newInterest, setNewInterest] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        bio: user.bio || "",
        school: user.school || "",
        age: user.age?.toString() || "",
        birthday: user.birthday || "",
        location: user.location || "",
        interests: user.interests || [],
      });
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await apiRequest("PATCH", "/api/profile", {
        ...data,
        age: data.age ? parseInt(data.age) : null,
      });
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully!",
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const addInterest = () => {
    if (newInterest.trim() && !formData.interests.includes(newInterest.trim())) {
      setFormData({
        ...formData,
        interests: [...formData.interests, newInterest.trim()],
      });
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setFormData({
      ...formData,
      interests: formData.interests.filter((i) => i !== interest),
    });
  };

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card border-b border-card-border">
        <div className="flex items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Profile</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Profile Picture Section */}
        <Card className="p-6" data-testid="card-profile-picture">
          <div className="flex flex-col items-center">
            <div className="relative">
              <Avatar className="w-32 h-32">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-4xl">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>
              <button
                className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover-elevate active-elevate-2 shadow-md"
                data-testid="button-edit-picture"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>
            <h2 className="text-2xl font-bold mt-4" data-testid="text-user-name">
              {user?.firstName && user?.lastName
                ? `${user.firstName} ${user.lastName}`
                : "User"}
            </h2>
            {user?.email && (
              <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                {user.email}
              </p>
            )}
          </div>
        </Card>

        {/* Profile Info */}
        <Card className="p-6" data-testid="card-profile-info">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Profile Information</h3>
            {!isEditing ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                data-testid="button-edit-profile"
              >
                Edit Profile
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsEditing(false);
                  if (user) {
                    setFormData({
                      bio: user.bio || "",
                      school: user.school || "",
                      age: user.age?.toString() || "",
                      birthday: user.birthday || "",
                      location: user.location || "",
                      interests: user.interests || [],
                    });
                  }
                }}
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Bio */}
            <div>
              <Label htmlFor="bio" className="text-sm font-medium mb-2 flex items-center gap-2">
                Bio
              </Label>
              {isEditing ? (
                <Textarea
                  id="bio"
                  placeholder="Tell us about yourself..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="min-h-[100px] rounded-xl"
                  data-testid="input-bio"
                />
              ) : (
                <p className="text-sm text-foreground leading-relaxed p-3 bg-muted rounded-xl" data-testid="text-bio">
                  {formData.bio || "No bio added yet"}
                </p>
              )}
            </div>

            {/* School */}
            <div>
              <Label htmlFor="school" className="text-sm font-medium mb-2 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                School
              </Label>
              {isEditing ? (
                <Input
                  id="school"
                  type="text"
                  placeholder="Your school or university..."
                  value={formData.school}
                  onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                  className="rounded-xl"
                  data-testid="input-school"
                />
              ) : (
                <p className="text-sm text-foreground p-3 bg-muted rounded-xl" data-testid="text-school">
                  {formData.school || "No school added"}
                </p>
              )}
            </div>

            {/* Age */}
            <div>
              <Label htmlFor="age" className="text-sm font-medium mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Age
              </Label>
              {isEditing ? (
                <Input
                  id="age"
                  type="number"
                  placeholder="Your age..."
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  min="13"
                  max="99"
                  className="rounded-xl"
                  data-testid="input-age"
                />
              ) : (
                <p className="text-sm text-foreground p-3 bg-muted rounded-xl" data-testid="text-age">
                  {formData.age || "Not specified"}
                </p>
              )}
            </div>

            {/* Birthday */}
            <div>
              <Label htmlFor="birthday" className="text-sm font-medium mb-2 flex items-center gap-2">
                <Cake className="w-4 h-4" />
                Birthday
              </Label>
              {isEditing ? (
                <Input
                  id="birthday"
                  type="date"
                  value={formData.birthday}
                  onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
                  className="rounded-xl"
                  data-testid="input-birthday"
                />
              ) : (
                <p className="text-sm text-foreground p-3 bg-muted rounded-xl" data-testid="text-birthday">
                  {formData.birthday ? format(new Date(formData.birthday), "MMMM d, yyyy") : "Not specified"}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="location" className="text-sm font-medium mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Location
              </Label>
              {isEditing ? (
                <Input
                  id="location"
                  type="text"
                  placeholder="Your city or area..."
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="rounded-xl"
                  data-testid="input-location"
                />
              ) : (
                <p className="text-sm text-foreground p-3 bg-muted rounded-xl" data-testid="text-location">
                  {formData.location || "Not specified"}
                </p>
              )}
            </div>

            {/* Interests */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Interests & Skills</Label>
              <div className="flex flex-wrap gap-2 mb-3">
                {formData.interests.map((interest, idx) => (
                  <Badge
                    key={idx}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => isEditing && removeInterest(interest)}
                    data-testid={`badge-interest-${idx}`}
                  >
                    {interest}
                    {isEditing && " ×"}
                  </Badge>
                ))}
                {formData.interests.length === 0 && !isEditing && (
                  <p className="text-sm text-muted-foreground">No interests added</p>
                )}
              </div>
              {isEditing && (
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Add an interest..."
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())}
                    className="rounded-xl"
                    data-testid="input-add-interest"
                  />
                  <Button
                    type="button"
                    onClick={addInterest}
                    variant="outline"
                    data-testid="button-add-interest"
                  >
                    Add
                  </Button>
                </div>
              )}
            </div>

            {isEditing && (
              <Button
                type="submit"
                className="w-full rounded-full"
                disabled={updateProfileMutation.isPending}
                data-testid="button-save-profile"
              >
                Save Changes
              </Button>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
