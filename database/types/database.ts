export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = "super_admin" | "admin" | "editor" | "student";
export type ContentStatus = "draft" | "published" | "archived";
export type EventRegStatus = "open" | "closed" | "coming_soon";
export type JoinRequestStatus = "pending" | "reviewed" | "accepted" | "rejected";
export type SessionRegistrationStatus = "registered" | "cancelled" | "attended";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          avatar_url: string | null;
          role: AppRole;
          department: string | null;
          academic_year: number | null;
          areas_of_interest: string[];
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          avatar_url?: string | null;
          role?: AppRole;
          department?: string | null;
          academic_year?: number | null;
          areas_of_interest?: string[];
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          avatar_url?: string | null;
          role?: AppRole;
          department?: string | null;
          academic_year?: number | null;
          areas_of_interest?: string[];
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      domains: {
        Row: {
          id: string;
          slug: string;
          name: string;
          category?: "technical" | "non_technical";
          short_description: string;
          full_description: string | null;
          icon_name: string | null;
          color_accent: string;
          cover_image: string | null;
          tags?: string[];
          display_order: number;
          status: ContentStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          category?: "technical" | "non_technical";
          short_description: string;
          full_description?: string | null;
          icon_name?: string | null;
          color_accent?: string;
          cover_image?: string | null;
          tags?: string[];
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          category?: "technical" | "non_technical";
          short_description?: string;
          full_description?: string | null;
          icon_name?: string | null;
          color_accent?: string;
          cover_image?: string | null;
          tags?: string[];
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      events: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string;
          full_description: string | null;
          category: string;
          domain_id: string | null;
          event_date: string;
          start_time: string;
          end_time: string;
          venue: string;
          cover_image: string;
          registration_url: string | null;
          registration_status: EventRegStatus;
          status: ContentStatus;
          is_featured: boolean;
          speakers: Json;
          tags: string[];
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description: string;
          full_description?: string | null;
          category: string;
          domain_id?: string | null;
          event_date: string;
          start_time: string;
          end_time: string;
          venue: string;
          cover_image: string;
          registration_url?: string | null;
          registration_status?: EventRegStatus;
          status?: ContentStatus;
          is_featured?: boolean;
          speakers?: Json;
          tags?: string[];
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          description?: string;
          full_description?: string | null;
          category?: string;
          domain_id?: string | null;
          event_date?: string;
          start_time?: string;
          end_time?: string;
          venue?: string;
          cover_image?: string;
          registration_url?: string | null;
          registration_status?: EventRegStatus;
          status?: ContentStatus;
          is_featured?: boolean;
          speakers?: Json;
          tags?: string[];
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      sessions: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string;
          full_description: string | null;
          speaker_name: string;
          speaker_role: string | null;
          speaker_photo: string | null;
          speaker_bio: string | null;
          domain_id: string | null;
          session_date: string;
          start_time: string;
          end_time: string;
          timezone: string;
          platform: string;
          banner_image: string;
          learning_resources: Json;
          registration_required: boolean;
          max_participants: number | null;
          registration_deadline: string | null;
          status: ContentStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description: string;
          full_description?: string | null;
          speaker_name: string;
          speaker_role?: string | null;
          speaker_photo?: string | null;
          speaker_bio?: string | null;
          domain_id?: string | null;
          session_date: string;
          start_time: string;
          end_time: string;
          timezone?: string;
          platform?: string;
          banner_image: string;
          learning_resources?: Json;
          registration_required?: boolean;
          max_participants?: number | null;
          registration_deadline?: string | null;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string;
          full_description?: string | null;
          speaker_name?: string;
          speaker_role?: string | null;
          speaker_photo?: string | null;
          speaker_bio?: string | null;
          domain_id?: string | null;
          session_date?: string;
          start_time?: string;
          end_time?: string;
          timezone?: string;
          platform?: string;
          banner_image?: string;
          learning_resources?: Json;
          registration_required?: boolean;
          max_participants?: number | null;
          registration_deadline?: string | null;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sessions_domain_id_fkey";
            columns: ["domain_id"];
            isOneToOne: false;
            referencedRelation: "domains";
            referencedColumns: ["id"];
          },
        ];
      };
      session_credentials: {
        Row: {
          session_id: string;
          meeting_url: string;
          meeting_passcode: string | null;
          host_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          session_id: string;
          meeting_url: string;
          meeting_passcode?: string | null;
          host_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          session_id?: string;
          meeting_url?: string;
          meeting_passcode?: string | null;
          host_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "session_credentials_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: true;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
        ];
      };

      session_registrations: {
        Row: {
          id: string;
          session_id: string;
          student_id: string;
          status: SessionRegistrationStatus;
          registered_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          student_id: string;
          status?: SessionRegistrationStatus;
          registered_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          student_id?: string;
          status?: SessionRegistrationStatus;
          registered_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "session_registrations_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "sessions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "session_registrations_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };

      team_members: {
        Row: {
          id: string;
          name: string;
          role: string;
          domain_id: string | null;
          team_tier: string;
          avatar_url: string;
          bio: string | null;
          linkedin_url: string | null;
          github_url: string | null;
          x_url: string | null;
          display_order: number;
          status: ContentStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          role: string;
          domain_id?: string | null;
          team_tier?: string;
          avatar_url: string;
          bio?: string | null;
          linkedin_url?: string | null;
          github_url?: string | null;
          x_url?: string | null;
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: string;
          domain_id?: string | null;
          team_tier?: string;
          avatar_url?: string;
          bio?: string | null;
          linkedin_url?: string | null;
          github_url?: string | null;
          x_url?: string | null;
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      achievements: {
        Row: {
          id: string;
          title: string;
          description: string;
          recipient_name: string | null;
          event_or_hackathon: string | null;
          rank_or_award: string | null;
          date_awarded: string;
          image_url: string | null;
          badge_color: string;
          is_featured: boolean;
          display_order: number;
          status: ContentStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          recipient_name?: string | null;
          event_or_hackathon?: string | null;
          rank_or_award?: string | null;
          date_awarded: string;
          image_url?: string | null;
          badge_color?: string;
          is_featured?: boolean;
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          recipient_name?: string | null;
          event_or_hackathon?: string | null;
          rank_or_award?: string | null;
          date_awarded?: string;
          image_url?: string | null;
          badge_color?: string;
          is_featured?: boolean;
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      gallery: {
        Row: {
          id: string;
          title: string;
          caption: string | null;
          image_url: string;
          event_id: string | null;
          domain_id: string | null;
          taken_at: string | null;
          is_featured: boolean;
          display_order: number;
          status: ContentStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          caption?: string | null;
          image_url: string;
          event_id?: string | null;
          domain_id?: string | null;
          taken_at?: string | null;
          is_featured?: boolean;
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          caption?: string | null;
          image_url?: string;
          event_id?: string | null;
          domain_id?: string | null;
          taken_at?: string | null;
          is_featured?: boolean;
          display_order?: number;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      announcements: {
        Row: {
          id: string;
          title: string;
          message: string;
          link_url: string | null;
          link_label: string | null;
          type: "info" | "alert" | "event" | "success";
          starts_at: string;
          expires_at: string | null;
          is_dismissible: boolean;
          status: ContentStatus;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          message: string;
          link_url?: string | null;
          link_label?: string | null;
          type?: "info" | "alert" | "event" | "success";
          starts_at?: string;
          expires_at?: string | null;
          is_dismissible?: boolean;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          message?: string;
          link_url?: string | null;
          link_label?: string | null;
          type?: "info" | "alert" | "event" | "success";
          starts_at?: string;
          expires_at?: string | null;
          is_dismissible?: boolean;
          status?: ContentStatus;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      join_requests: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          department: string;
          year_of_study: number;
          register_number: string;
          domains_of_interest: string[];
          skills: string | null;
          portfolio_or_github: string | null;
          motivation: string;
          status: JoinRequestStatus;
          admin_notes: string | null;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone?: string | null;
          department: string;
          year_of_study: number;
          register_number: string;
          domains_of_interest?: string[];
          skills?: string | null;
          portfolio_or_github?: string | null;
          motivation: string;
          status?: JoinRequestStatus;
          admin_notes?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          phone?: string | null;
          department?: string;
          year_of_study?: number;
          register_number?: string;
          domains_of_interest?: string[];
          skills?: string | null;
          portfolio_or_github?: string | null;
          motivation?: string;
          status?: JoinRequestStatus;
          admin_notes?: string | null;
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };

      site_settings: {
        Row: {
          key: string;
          value: Json;
          description: string | null;
          is_public: boolean;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: Json;
          description?: string | null;
          is_public?: boolean;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          description?: string | null;
          is_public?: boolean;
          updated_by?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      has_role: {
        Args: { required_role: AppRole };
        Returns: boolean;
      };
      is_admin_or_editor: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_super_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      app_role: AppRole;
      content_status: ContentStatus;
      event_reg_status: EventRegStatus;
      join_request_status: JoinRequestStatus;
      session_registration_status: SessionRegistrationStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
