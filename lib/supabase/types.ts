export type Database = {
  public: {
    Tables: {
      members: {
        Row: {
          id: string;
          name: string;
          phone: string;
          consent_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          consent_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          consent_at?: string;
          created_at?: string;
        };
      };
      requests: {
        Row: {
          id: string;
          member_id: string;
          topic: string;
          preferred_day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
          status: 'pending' | 'approved' | 'rejected';
          created_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          topic: string;
          preferred_day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
          status?: 'pending' | 'approved' | 'rejected';
          created_at?: string;
        };
        Update: {
          id?: string;
          member_id?: string;
          topic?: string;
          preferred_day?: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
          status?: 'pending' | 'approved' | 'rejected';
          created_at?: string;
        };
      };
      sessions: {
        Row: {
          id: string;
          date: string;
          status: 'draft' | 'published';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          status?: 'draft' | 'published';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          status?: 'draft' | 'published';
          created_at?: string;
          updated_at?: string;
        };
      };
      slots: {
        Row: {
          id: string;
          session_id: string;
          member_id: string;
          topic: string;
          minutes: number;
          position: number;
          access_token: string;
          notified_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          member_id: string;
          topic: string;
          minutes: number;
          position: number;
          access_token?: string;
          notified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          member_id?: string;
          topic?: string;
          minutes?: number;
          position?: number;
          access_token?: string;
          notified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      push_subscriptions: {
        Row: {
          id: string;
          member_id: string;
          endpoint: string;
          keys: {
            p256dh: string;
            auth: string;
          };
          created_at: string;
          expires_at: string | null;
        };
        Insert: {
          id?: string;
          member_id: string;
          endpoint: string;
          keys: {
            p256dh: string;
            auth: string;
          };
          created_at?: string;
          expires_at?: string | null;
        };
        Update: {
          id?: string;
          member_id?: string;
          endpoint?: string;
          keys?: {
            p256dh: string;
            auth: string;
          };
          created_at?: string;
          expires_at?: string | null;
        };
      };
    };
  };
};

export type Member = Database['public']['Tables']['members']['Row'];
export type Request = Database['public']['Tables']['requests']['Row'];
export type Session = Database['public']['Tables']['sessions']['Row'];
export type Slot = Database['public']['Tables']['slots']['Row'];
export type PushSubscription = Database['public']['Tables']['push_subscriptions']['Row'];
