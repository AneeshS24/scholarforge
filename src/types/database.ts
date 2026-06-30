// Supabase Database type definitions
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          study_streak: number
          last_active: string | null
          created_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          study_streak?: number
          last_active?: string | null
          created_at?: string
        }
        Update: {
          full_name?: string | null
          avatar_url?: string | null
          study_streak?: number
          last_active?: string | null
        }
        Relationships: []
      }
      subjects: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          color: string
          exam_date: string | null
          progress: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          color?: string
          exam_date?: string | null
          progress?: number
          created_at?: string
        }
        Update: {
          name?: string
          description?: string | null
          color?: string
          exam_date?: string | null
          progress?: number
        }
        Relationships: []
      }
      documents: {
        Row: {
          id: string
          subject_id: string
          user_id: string
          name: string
          type: string
          storage_path: string | null
          raw_text: string | null
          page_count: number | null
          size_bytes: number | null
          processed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          subject_id: string
          user_id: string
          name: string
          type: string
          storage_path?: string | null
          raw_text?: string | null
          page_count?: number | null
          size_bytes?: number | null
          processed?: boolean
          created_at?: string
        }
        Update: {
          raw_text?: string | null
          processed?: boolean
        }
        Relationships: []
      }
      document_chunks: {
        Row: {
          id: string
          document_id: string
          subject_id: string
          user_id: string
          content: string
          chunk_index: number
          embedding: number[] | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          subject_id: string
          user_id: string
          content: string
          chunk_index: number
          embedding?: number[] | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          embedding?: number[] | null
        }
        Relationships: []
      }
      study_plans: {
        Row: {
          id: string
          subject_id: string
          user_id: string
          plan_type: string
          content: Json
          created_at: string
        }
        Insert: {
          id?: string
          subject_id: string
          user_id: string
          plan_type: string
          content: Json
          created_at?: string
        }
        Update: {
          content?: Json
        }
        Relationships: []
      }
      generated_content: {
        Row: {
          id: string
          subject_id: string
          user_id: string
          content_type: string
          title: string
          content: Json
          created_at: string
        }
        Insert: {
          id?: string
          subject_id: string
          user_id: string
          content_type: string
          title: string
          content: Json
          created_at?: string
        }
        Update: {
          content?: Json
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          id: string
          subject_id: string
          user_id: string
          role: string
          content: string
          sources: Json
          created_at: string
        }
        Insert: {
          id?: string
          subject_id: string
          user_id: string
          role: string
          content: string
          sources?: Json
          created_at?: string
        }
        Update: {
          content?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      match_document_chunks: {
        Args: {
          query_embedding: number[]
          match_subject_id: string
          match_user_id: string
          match_count: number
          match_threshold: number
        }
        Returns: {
          id: string
          content: string
          metadata: Json
          similarity: number
        }[]
      }
    }
    Enums: Record<string, never>
  }
}
