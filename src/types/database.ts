export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      trips: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          start_date: string | null;
          end_date: string | null;
          created_by: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          created_by: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_members: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string;
          role: "owner" | "member";
          joined_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id: string;
          role?: "owner" | "member";
          joined_at?: string;
        };
        Update: {
          role?: "owner" | "member";
        };
        Relationships: [];
      };
      itinerary_items: {
        Row: {
          id: string;
          trip_id: string;
          scheduled_date: string | null;
          start_time: string | null;
          end_time: string | null;
          title: string;
          location_name: string | null;
          latitude: number | null;
          longitude: number | null;
          address: string | null;
          memo: string | null;
          category: ItineraryCategory;
          status: "confirmed" | "tentative";
          sort_order: number;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          scheduled_date?: string | null;
          start_time?: string | null;
          end_time?: string | null;
          title: string;
          location_name?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          address?: string | null;
          memo?: string | null;
          category?: ItineraryCategory;
          status?: "confirmed" | "tentative";
          sort_order?: number;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          scheduled_date?: string | null;
          start_time?: string | null;
          end_time?: string | null;
          title?: string;
          location_name?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          address?: string | null;
          memo?: string | null;
          category?: ItineraryCategory;
          status?: "confirmed" | "tentative";
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      todo_items: {
        Row: {
          id: string;
          trip_id: string;
          title: string;
          description: string | null;
          priority: "must_go" | "if_time_allows" | "optional";
          status: "pending" | "done";
          area: HokkaidoArea | null;
          category: TodoCategory;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          title: string;
          description?: string | null;
          priority?: "must_go" | "if_time_allows" | "optional";
          status?: "pending" | "done";
          area?: HokkaidoArea | null;
          category?: TodoCategory;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          description?: string | null;
          priority?: "must_go" | "if_time_allows" | "optional";
          status?: "pending" | "done";
          area?: HokkaidoArea | null;
          category?: TodoCategory;
          updated_at?: string;
        };
        Relationships: [];
      };
      flights: {
        Row: {
          id: string;
          trip_id: string;
          direction: "outbound" | "return";
          airline: string | null;
          flight_number: string | null;
          departure_airport: string;
          arrival_airport: string;
          departure_time: string;
          arrival_time: string;
          booking_reference: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          direction: "outbound" | "return";
          airline?: string | null;
          flight_number?: string | null;
          departure_airport: string;
          arrival_airport: string;
          departure_time: string;
          arrival_time: string;
          booking_reference?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          direction?: "outbound" | "return";
          airline?: string | null;
          flight_number?: string | null;
          departure_airport?: string;
          arrival_airport?: string;
          departure_time?: string;
          arrival_time?: string;
          booking_reference?: string | null;
          notes?: string | null;
        };
        Relationships: [];
      };
      hotels: {
        Row: {
          id: string;
          trip_id: string;
          area: HokkaidoArea;
          name: string;
          address: string | null;
          check_in_date: string;
          check_out_date: string;
          booking_reference: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          area: HokkaidoArea;
          name: string;
          address?: string | null;
          check_in_date: string;
          check_out_date: string;
          booking_reference?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          area?: HokkaidoArea;
          name?: string;
          address?: string | null;
          check_in_date?: string;
          check_out_date?: string;
          booking_reference?: string | null;
          notes?: string | null;
        };
        Relationships: [];
      };
      packing_items: {
        Row: {
          id: string;
          trip_id: string;
          name: string;
          category: PackingCategory;
          is_checked: boolean;
          added_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          name: string;
          category?: PackingCategory;
          is_checked?: boolean;
          added_by: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          category?: PackingCategory;
          is_checked?: boolean;
        };
        Relationships: [];
      };
      expenses: {
        Row: {
          id: string;
          trip_id: string;
          paid_by: string;
          payer_name: string | null;
          amount: number;
          description: string;
          category: ExpenseCategory;
          expense_date: string;
          split_names: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          paid_by: string;
          payer_name?: string | null;
          amount: number;
          description: string;
          category?: ExpenseCategory;
          expense_date: string;
          split_names?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          paid_by?: string;
          payer_name?: string | null;
          amount?: number;
          description?: string;
          category?: ExpenseCategory;
          expense_date?: string;
          split_names?: Json | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      expense_splits: {
        Row: {
          id: string;
          expense_id: string;
          user_id: string;
          amount: number;
          is_settled: boolean;
        };
        Insert: {
          id?: string;
          expense_id: string;
          user_id: string;
          amount: number;
          is_settled?: boolean;
        };
        Update: {
          amount?: number;
          is_settled?: boolean;
        };
        Relationships: [];
      };
      timeline_posts: {
        Row: {
          id: string;
          trip_id: string;
          author_id: string;
          content: string | null;
          post_type: "text" | "photo" | "url" | "location";
          media_urls: string[] | null;
          url: string | null;
          latitude: number | null;
          longitude: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          author_id: string;
          content?: string | null;
          post_type?: "text" | "photo" | "url" | "location";
          media_urls?: string[] | null;
          url?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string | null;
          media_urls?: string[] | null;
          url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      post_reactions: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          emoji: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id: string;
          emoji: string;
          created_at?: string;
        };
        Update: {
          emoji?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type ItineraryCategory =
  | "sightseeing"
  | "food"
  | "hot_spring"
  | "shopping"
  | "transport"
  | "accommodation"
  | "activity"
  | "other";

export type HokkaidoArea =
  | "sapporo"
  | "otaru"
  | "hakodate"
  | "niseko"
  | "furano"
  | "asahikawa"
  | "abashiri"
  | "kushiro"
  | "shiretoko"
  | "other";

export type TodoCategory = "sightseeing" | "food" | "shopping" | "activity" | "other";

export type PackingCategory =
  | "clothing"
  | "electronics"
  | "documents"
  | "toiletries"
  | "medicine"
  | "other";

export type ExpenseCategory =
  | "food"
  | "transport"
  | "accommodation"
  | "activity"
  | "shopping"
  | "other";
