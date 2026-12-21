export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      activities: {
        Row: {
          academic_hours: number | null
          additional_info: string | null
          address: string | null
          allows_student_registration: boolean
          banner_path: string | null
          capacity: number | null
          category_id: string | null
          certificate_general_price: number
          certificate_member_price: number
          certificate_mode: "none" | "included" | "optional_paid"
          contact_email: string | null
          contact_id: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string
          duration_text: string | null
          general_price: number
          id: string
          is_free: boolean
          is_listed: boolean
          location_name: string | null
          maps_embed_url: string | null
          member_free_passes_per_company: number
          member_price: number
          members_only: boolean
          modality: Database["public"]["Enums"]["activity_modality"]
          objective: string | null
          payment_note: string | null
          presale_ends_at: string | null
          presale_general_price: number | null
          presale_member_price: number | null
          program: string | null
          program_image_paths: string[]
          published_at: string | null
          registration_close_at: string | null
          registration_open_at: string | null
          registrations_closed_manually: boolean
          short_description: string | null
          slug: string
          status: Database["public"]["Enums"]["activity_status"]
          syllabus: string | null
          target_audience: string | null
          title: string
          type: Database["public"]["Enums"]["activity_type"]
          updated_at: string
          updated_by: string | null
          venue_id: string | null
          virtual_url: string | null
        }
        ComputedFields: never
        Insert: {
          academic_hours?: number | null
          additional_info?: string | null
          address?: string | null
          allows_student_registration?: boolean
          banner_path?: string | null
          capacity?: number | null
          category_id?: string | null
          certificate_general_price?: number
          certificate_member_price?: number
          certificate_mode?: string
          contact_email?: string | null
          contact_id?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description: string
          duration_text?: string | null
          general_price?: number
          id?: string
          is_free?: boolean
          is_listed?: boolean
          location_name?: string | null
          maps_embed_url?: string | null
          member_free_passes_per_company?: number
          member_price?: number
          members_only?: boolean
          modality: Database["public"]["Enums"]["activity_modality"]
          objective?: string | null
          payment_note?: string | null
          presale_ends_at?: string | null
          presale_general_price?: number | null
          presale_member_price?: number | null
          program?: string | null
          program_image_paths?: string[]
          published_at?: string | null
          registration_close_at?: string | null
          registration_open_at?: string | null
          registrations_closed_manually?: boolean
          short_description?: string | null
          slug: string
          status?: Database["public"]["Enums"]["activity_status"]
          syllabus?: string | null
          target_audience?: string | null
          title: string
          type: Database["public"]["Enums"]["activity_type"]
          updated_at?: string
          updated_by?: string | null
          venue_id?: string | null
          virtual_url?: string | null
        }
        Update: {
          academic_hours?: number | null
          additional_info?: string | null
          address?: string | null
          allows_student_registration?: boolean
          banner_path?: string | null
          capacity?: number | null
          category_id?: string | null
          certificate_general_price?: number
          certificate_member_price?: number
          certificate_mode?: string
          contact_email?: string | null
          contact_id?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string
          duration_text?: string | null
          general_price?: number
          id?: string
          is_free?: boolean
          is_listed?: boolean
          location_name?: string | null
          maps_embed_url?: string | null
          member_free_passes_per_company?: number
          member_price?: number
          members_only?: boolean
          modality?: Database["public"]["Enums"]["activity_modality"]
          objective?: string | null
          payment_note?: string | null
          presale_ends_at?: string | null
          presale_general_price?: number | null
          presale_member_price?: number | null
          program?: string | null
          program_image_paths?: string[]
          published_at?: string | null
          registration_close_at?: string | null
          registration_open_at?: string | null
          registrations_closed_manually?: boolean
          short_description?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["activity_status"]
          syllabus?: string | null
          target_audience?: string | null
          title?: string
          type?: Database["public"]["Enums"]["activity_type"]
          updated_at?: string
          updated_by?: string | null
          venue_id?: string | null
          virtual_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "activity_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_contacts: {
        Row: {
          contact_name: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          email: string | null
          id: string
          is_active: boolean
          is_default: boolean
          label: string
          updated_at: string
          whatsapp_phone: string
        }
        ComputedFields: never
        Insert: {
          contact_name: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label: string
          updated_at?: string
          whatsapp_phone: string
        }
        Update: {
          contact_name?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string
          updated_at?: string
          whatsapp_phone?: string
        }
        Relationships: []
      }
      activity_dates: {
        Row: {
          activity_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          ends_at: string | null
          id: string
          label: string | null
          sort_order: number
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          ends_at?: string | null
          id?: string
          label?: string | null
          sort_order?: number
          starts_at: string
          updated_at?: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          ends_at?: string | null
          id?: string
          label?: string | null
          sort_order?: number
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_dates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_dates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_dates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_dates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
        ]
      }
      activity_speakers: {
        Row: {
          activity_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          role_label: string | null
          sort_order: number
          speaker_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          role_label?: string | null
          sort_order?: number
          speaker_id: string
          updated_at?: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          role_label?: string | null
          sort_order?: number
          speaker_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_speakers_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_speakers_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_speakers_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_speakers_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_speakers_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: false
            referencedRelation: "speakers"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_virtual_access: {
        Row: {
          activity_id: string
          created_at: string
          updated_at: string
          updated_by: string | null
          virtual_url: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          updated_at?: string
          updated_by?: string | null
          virtual_url: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          updated_at?: string
          updated_by?: string | null
          virtual_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_virtual_access_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: true
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_virtual_access_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: true
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_virtual_access_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: true
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "activity_virtual_access_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: true
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
        ]
      }
      activity_virtual_reminders: {
        Row: {
          activity_date_id: string
          created_at: string
          deleted_at: string | null
          id: string
          registration_id: string
          session_starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_date_id: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          registration_id: string
          session_starts_at: string
          updated_at?: string
        }
        Update: {
          activity_date_id?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          registration_id?: string
          session_starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_virtual_reminders_activity_date_id_fkey"
            columns: ["activity_date_id"]
            isOneToOne: false
            referencedRelation: "activity_dates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_virtual_reminders_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_virtual_reminders_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_virtual_reminders_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          marked_at: string | null
          marked_by: string | null
          notes: string | null
          registration_id: string
          status: Database["public"]["Enums"]["attendance_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          marked_at?: string | null
          marked_by?: string | null
          notes?: string | null
          registration_id: string
          status?: Database["public"]["Enums"]["attendance_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          marked_at?: string | null
          marked_by?: string | null
          notes?: string | null
          registration_id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          metadata: Json | null
          new_data: Json | null
          old_data: Json | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          user_agent?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      certificate_issue_batch_items: {
        Row: {
          attempts: number
          batch_id: string
          id: string
          last_error: string | null
          lease_token: string | null
          lease_until: string | null
          registration_id: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          batch_id: string
          id?: string
          last_error?: string | null
          lease_token?: string | null
          lease_until?: string | null
          registration_id: string
          state?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          batch_id?: string
          id?: string
          last_error?: string | null
          lease_token?: string | null
          lease_until?: string | null
          registration_id?: string
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificate_issue_batch_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "certificate_issue_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificate_issue_batch_items_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificate_issue_batch_items_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificate_issue_batch_items_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_issue_batches: {
        Row: {
          activity_id: string
          condition: string
          created_at: string
          created_by: string
          id: string
          template_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          condition: string
          created_at?: string
          created_by: string
          id?: string
          template_id: string
        }
        Update: {
          activity_id?: string
          condition?: string
          created_at?: string
          created_by?: string
          id?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificate_issue_batches_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificate_issue_batches_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "certificate_issue_batches_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "certificate_issue_batches_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "certificate_issue_batches_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "certificate_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_template_signers: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          signature_path: string | null
          signer_name: string
          signer_title: string | null
          sort_order: number
          template_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          signature_path?: string | null
          signer_name: string
          signer_title?: string | null
          sort_order?: number
          template_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          signature_path?: string | null
          signer_name?: string
          signer_title?: string | null
          sort_order?: number
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificate_template_signers_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "certificate_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_templates: {
        Row: {
          audience:
            | Database["public"]["Enums"]["certificate_recipient_type"]
            | null
          background_path: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          is_active: boolean
          is_default: boolean
          legacy_snapshot: Json | null
          name: string
          scope: Database["public"]["Enums"]["certificate_type"]
          template_config: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?:
            | Database["public"]["Enums"]["certificate_recipient_type"]
            | null
          background_path?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          legacy_snapshot?: Json | null
          name: string
          scope: Database["public"]["Enums"]["certificate_type"]
          template_config?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          audience?:
            | Database["public"]["Enums"]["certificate_recipient_type"]
            | null
          background_path?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          legacy_snapshot?: Json | null
          name?: string
          scope?: Database["public"]["Enums"]["certificate_type"]
          template_config?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          academic_hours_snapshot: number | null
          access_token: string
          activity_id: string | null
          certificate_code: string
          certificate_type: Database["public"]["Enums"]["certificate_type"]
          condition_snapshot: string | null
          course_enrollment_id: string | null
          created_at: string
          date_text_snapshot: string | null
          deleted_at: string | null
          deleted_by: string | null
          file_path: string | null
          generation_lease_token: string | null
          generation_lease_until: string | null
          id: string
          issued_at: string
          issued_by: string | null
          participant_name_snapshot: string
          person_id: string | null
          recipient_type: Database["public"]["Enums"]["certificate_recipient_type"]
          registration_id: string | null
          revocation_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          speaker_id: string | null
          status: Database["public"]["Enums"]["certificate_status"]
          template_id: string
          template_snapshot: Json | null
          title_snapshot: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_hours_snapshot?: number | null
          access_token?: string
          activity_id?: string | null
          certificate_code: string
          certificate_type: Database["public"]["Enums"]["certificate_type"]
          condition_snapshot?: string | null
          course_enrollment_id?: string | null
          created_at?: string
          date_text_snapshot?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          file_path?: string | null
          generation_lease_token?: string | null
          generation_lease_until?: string | null
          id?: string
          issued_at?: string
          issued_by?: string | null
          participant_name_snapshot: string
          person_id?: string | null
          recipient_type?: Database["public"]["Enums"]["certificate_recipient_type"]
          registration_id?: string | null
          revocation_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          speaker_id?: string | null
          status?: Database["public"]["Enums"]["certificate_status"]
          template_id: string
          template_snapshot?: Json | null
          title_snapshot: string
          updated_at?: string
        }
        Update: {
          academic_hours_snapshot?: number | null
          access_token?: string
          activity_id?: string | null
          certificate_code?: string
          certificate_type?: Database["public"]["Enums"]["certificate_type"]
          condition_snapshot?: string | null
          course_enrollment_id?: string | null
          created_at?: string
          date_text_snapshot?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          file_path?: string | null
          generation_lease_token?: string | null
          generation_lease_until?: string | null
          id?: string
          issued_at?: string
          issued_by?: string | null
          participant_name_snapshot?: string
          person_id?: string | null
          recipient_type?: Database["public"]["Enums"]["certificate_recipient_type"]
          registration_id?: string | null
          revocation_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          speaker_id?: string | null
          status?: Database["public"]["Enums"]["certificate_status"]
          template_id?: string
          template_snapshot?: Json | null
          title_snapshot?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "certificates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "certificates_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "certificates_course_enrollment_id_fkey"
            columns: ["course_enrollment_id"]
            isOneToOne: false
            referencedRelation: "course_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "certificates_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: false
            referencedRelation: "speakers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "certificates_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "certificate_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      course_enrollments: {
        Row: {
          access_granted_at: string
          access_granted_by: string | null
          completed_at: string | null
          course_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          person_id: string
          price_snapshot: number
          progress_percent: number
          registration_type: Database["public"]["Enums"]["registration_type"]
          revocation_reason: string | null
          revoked_at: string | null
          revoked_by: string | null
          status: Database["public"]["Enums"]["course_enrollment_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_granted_at?: string
          access_granted_by?: string | null
          completed_at?: string | null
          course_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          person_id: string
          price_snapshot?: number
          progress_percent?: number
          registration_type?: Database["public"]["Enums"]["registration_type"]
          revocation_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          status?: Database["public"]["Enums"]["course_enrollment_status"]
          updated_at?: string
        }
        Update: {
          access_granted_at?: string
          access_granted_by?: string | null
          completed_at?: string | null
          course_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          person_id?: string
          price_snapshot?: number
          progress_percent?: number
          registration_type?: Database["public"]["Enums"]["registration_type"]
          revocation_reason?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          status?: Database["public"]["Enums"]["course_enrollment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_enrollments_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "course_enrollments_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      course_instructors: {
        Row: {
          course_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          is_primary: boolean
          role_label: string | null
          sort_order: number
          speaker_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_primary?: boolean
          role_label?: string | null
          sort_order?: number
          speaker_id: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_primary?: boolean
          role_label?: string | null
          sort_order?: number
          speaker_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_instructors_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_instructors_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: false
            referencedRelation: "speakers"
            referencedColumns: ["id"]
          },
        ]
      }
      course_materials: {
        Row: {
          course_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          external_url: string | null
          file_size_bytes: number | null
          id: string
          material_type: Database["public"]["Enums"]["material_type"]
          mime_type: string | null
          sort_order: number
          storage_path: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          external_url?: string | null
          file_size_bytes?: number | null
          id?: string
          material_type: Database["public"]["Enums"]["material_type"]
          mime_type?: string | null
          sort_order?: number
          storage_path?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          external_url?: string | null
          file_size_bytes?: number | null
          id?: string
          material_type?: Database["public"]["Enums"]["material_type"]
          mime_type?: string | null
          sort_order?: number
          storage_path?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_materials_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          id: string
          is_published: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          is_published?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          is_published?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_ratings: {
        Row: {
          comment: string | null
          course_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          enrollment_id: string
          id: string
          person_id: string
          rating: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          course_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          enrollment_id: string
          id?: string
          person_id: string
          rating: number
          updated_at?: string
        }
        Update: {
          comment?: string | null
          course_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          enrollment_id?: string
          id?: string
          person_id?: string
          rating?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "course_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_ratings_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "course_ratings_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          academic_hours: number | null
          banner_path: string | null
          contents_overview: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string
          duration_text: string | null
          general_price: number
          id: string
          is_free: boolean
          member_price: number
          objectives: string | null
          published_at: string | null
          short_description: string | null
          slug: string
          status: Database["public"]["Enums"]["course_status"]
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          academic_hours?: number | null
          banner_path?: string | null
          contents_overview?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description: string
          duration_text?: string | null
          general_price?: number
          id?: string
          is_free?: boolean
          member_price?: number
          objectives?: string | null
          published_at?: string | null
          short_description?: string | null
          slug: string
          status?: Database["public"]["Enums"]["course_status"]
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          academic_hours?: number | null
          banner_path?: string | null
          contents_overview?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string
          duration_text?: string | null
          general_price?: number
          id?: string
          is_free?: boolean
          member_price?: number
          objectives?: string | null
          published_at?: string | null
          short_description?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["course_status"]
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      individual_registration_payments: {
        Row: {
          amount: number
          id: string
          idempotency_key: string
          note: string | null
          payment_reference: string
          registration_id: string
          request_hash: string
          verified_at: string
          verified_by: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          id?: string
          idempotency_key: string
          note?: string | null
          payment_reference: string
          registration_id: string
          request_hash: string
          verified_at?: string
          verified_by: string
        }
        Update: {
          amount?: number
          id?: string
          idempotency_key?: string
          note?: string | null
          payment_reference?: string
          registration_id?: string
          request_hash?: string
          verified_at?: string
          verified_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "individual_registration_payments_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "individual_registration_payments_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "individual_registration_payments_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_contact_accounts: {
        Row: {
          contact_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_contact_accounts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: true
            referencedRelation: "activity_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_contact_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_accounts"
            referencedColumns: ["user_id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          duration_seconds_snapshot: number | null
          enrollment_id: string
          id: string
          is_completed: boolean
          last_position_seconds: number
          last_watched_at: string | null
          lesson_id: string
          progress_percent: number
          updated_at: string
          watched_seconds: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          duration_seconds_snapshot?: number | null
          enrollment_id: string
          id?: string
          is_completed?: boolean
          last_position_seconds?: number
          last_watched_at?: string | null
          lesson_id: string
          progress_percent?: number
          updated_at?: string
          watched_seconds?: number
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          duration_seconds_snapshot?: number | null
          enrollment_id?: string
          id?: string
          is_completed?: boolean
          last_position_seconds?: number
          last_watched_at?: string | null
          lesson_id?: string
          progress_percent?: number
          updated_at?: string
          watched_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "course_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          duration_seconds: number | null
          id: string
          is_published: boolean
          is_required: boolean
          module_id: string
          sort_order: number
          title: string
          updated_at: string
          video_asset_id: string | null
          video_provider: string | null
          video_storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_published?: boolean
          is_required?: boolean
          module_id: string
          sort_order?: number
          title: string
          updated_at?: string
          video_asset_id?: string | null
          video_provider?: string | null
          video_storage_path?: string | null
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_published?: boolean
          is_required?: boolean
          module_id?: string
          sort_order?: number
          title?: string
          updated_at?: string
          video_asset_id?: string | null
          video_provider?: string | null
          video_storage_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      member_companies: {
        Row: {
          created_at: string
          import_id: string | null
          is_active: boolean
          legal_name: string
          ruc: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          import_id?: string | null
          is_active?: boolean
          legal_name: string
          ruc: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          import_id?: string | null
          is_active?: boolean
          legal_name?: string
          ruc?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_companies_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "member_roster_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      member_complimentary_passes: {
        Row: {
          activity_id: string
          company_ruc: string
          created_at: string
          id: string
          registration_id: string
          slot_number: number
          transferred_at: string | null
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          company_ruc: string
          created_at?: string
          id?: string
          registration_id: string
          slot_number: number
          transferred_at?: string | null
        }
        Update: {
          activity_id?: string
          company_ruc?: string
          created_at?: string
          id?: string
          registration_id?: string
          slot_number?: number
          transferred_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_complimentary_passes_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_complimentary_passes_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "member_complimentary_passes_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "member_complimentary_passes_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "member_complimentary_passes_company_ruc_fkey"
            columns: ["company_ruc"]
            isOneToOne: false
            referencedRelation: "member_companies"
            referencedColumns: ["ruc"]
          },
          {
            foreignKeyName: "member_complimentary_passes_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_complimentary_passes_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_complimentary_passes_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      member_group_payment_allocations: {
        Row: {
          amount: number
          payment_id: string
          registration_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          payment_id: string
          registration_id: string
        }
        Update: {
          amount?: number
          payment_id?: string
          registration_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_group_payment_allocations_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "member_group_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_group_payment_allocations_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_group_payment_allocations_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_group_payment_allocations_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      member_group_payments: {
        Row: {
          amount: number
          id: string
          idempotency_key: string
          note: string | null
          payment_reference: string
          request_hash: string
          request_id: string
          verified_at: string
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          id?: string
          idempotency_key: string
          note?: string | null
          payment_reference: string
          request_hash: string
          request_id: string
          verified_at?: string
          verified_by?: string | null
        }
        Update: {
          amount?: number
          id?: string
          idempotency_key?: string
          note?: string | null
          payment_reference?: string
          request_hash?: string
          request_id?: string
          verified_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_group_payments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "member_group_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      member_group_requests: {
        Row: {
          access_token: string
          activity_id: string
          billing_address: string | null
          billing_document: string | null
          billing_name: string | null
          billing_type: string | null
          company_name_snapshot: string
          company_ruc: string
          coordinator_email: string | null
          coordinator_person_id: string | null
          created_at: string
          future_topics_suggestion: string | null
          id: string
          idempotency_key: string
          is_free_snapshot: boolean
          request_code: string
          request_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          activity_id: string
          billing_address?: string | null
          billing_document?: string | null
          billing_name?: string | null
          billing_type?: string | null
          company_name_snapshot: string
          company_ruc: string
          coordinator_email?: string | null
          coordinator_person_id?: string | null
          created_at?: string
          future_topics_suggestion?: string | null
          id?: string
          idempotency_key: string
          is_free_snapshot: boolean
          request_code: string
          request_hash: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          activity_id?: string
          billing_address?: string | null
          billing_document?: string | null
          billing_name?: string | null
          billing_type?: string | null
          company_name_snapshot?: string
          company_ruc?: string
          coordinator_email?: string | null
          coordinator_person_id?: string | null
          created_at?: string
          future_topics_suggestion?: string | null
          id?: string
          idempotency_key?: string
          is_free_snapshot?: boolean
          request_code?: string
          request_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_group_requests_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_group_requests_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "member_group_requests_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "member_group_requests_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "member_group_requests_company_ruc_fkey"
            columns: ["company_ruc"]
            isOneToOne: false
            referencedRelation: "member_companies"
            referencedColumns: ["ruc"]
          },
          {
            foreignKeyName: "member_group_requests_coordinator_person_id_fkey"
            columns: ["coordinator_person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "member_group_requests_coordinator_person_id_fkey"
            columns: ["coordinator_person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      member_group_submission_limits: {
        Row: {
          attempts: number
          company_ruc: string
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          company_ruc: string
          window_started_at?: string
        }
        Update: {
          attempts?: number
          company_ruc?: string
          window_started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_group_submission_limits_company_ruc_fkey"
            columns: ["company_ruc"]
            isOneToOne: true
            referencedRelation: "member_companies"
            referencedColumns: ["ruc"]
          },
        ]
      }
      member_roster_imports: {
        Row: {
          added_count: number
          applied_at: string | null
          base_version: number
          changed_count: number
          created_at: string
          created_by: string | null
          file_hash: string
          file_name: string
          id: string
          removed_count: number
          row_count: number
          rows_json: NonNullable<Json>
          status: string
        }
        ComputedFields: never
        Insert: {
          added_count: number
          applied_at?: string | null
          base_version: number
          changed_count: number
          created_at?: string
          created_by?: string | null
          file_hash: string
          file_name: string
          id?: string
          removed_count: number
          row_count: number
          rows_json: NonNullable<Json>
          status?: string
        }
        Update: {
          added_count?: number
          applied_at?: string | null
          base_version?: number
          changed_count?: number
          created_at?: string
          created_by?: string | null
          file_hash?: string
          file_name?: string
          id?: string
          removed_count?: number
          row_count?: number
          rows_json?: NonNullable<Json>
          status?: string
        }
        Relationships: []
      }
      member_roster_lookup_limits: {
        Row: {
          attempts: number
          bucket_hash: string
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          bucket_hash: string
          window_started_at?: string
        }
        Update: {
          attempts?: number
          bucket_hash?: string
          window_started_at?: string
        }
        Relationships: []
      }
      member_roster_state: {
        Row: {
          singleton: boolean
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          singleton?: boolean
          updated_at?: string
          version?: number
        }
        Update: {
          singleton?: boolean
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      notification_outbox: {
        Row: {
          attempts: number
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          dispatch_after_commit: boolean
          event_type: string
          id: string
          last_error: string | null
          next_attempt_at: string | null
          payload: NonNullable<Json>
          person_id: string | null
          recipient_email: string
          related_entity_id: string | null
          related_entity_type: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          dispatch_after_commit?: boolean
          event_type: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string | null
          payload?: NonNullable<Json>
          person_id?: string | null
          recipient_email: string
          related_entity_id?: string | null
          related_entity_type?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          dispatch_after_commit?: boolean
          event_type?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string | null
          payload?: NonNullable<Json>
          person_id?: string | null
          recipient_email?: string
          related_entity_id?: string | null
          related_entity_type?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["notification_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_outbox_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "notification_outbox_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      people: {
        Row: {
          academic_institution: string | null
          address: string | null
          admin_search_text: string | null
          career: string | null
          company: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          document_number: string
          document_type: Database["public"]["Enums"]["document_type"]
          email: string
          first_names: string
          id: string
          job_title: string | null
          last_names: string
          participant_profile: Database["public"]["Enums"]["participant_profile"]
          phone: string
          ruc: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_institution?: string | null
          address?: string | null
          admin_search_text?: never
          career?: string | null
          company?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          document_number: string
          document_type?: Database["public"]["Enums"]["document_type"]
          email: string
          first_names: string
          id?: string
          job_title?: string | null
          last_names: string
          participant_profile?: Database["public"]["Enums"]["participant_profile"]
          phone: string
          ruc?: string | null
          updated_at?: string
        }
        Update: {
          academic_institution?: string | null
          address?: string | null
          admin_search_text?: never
          career?: string | null
          company?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          document_number?: string
          document_type?: Database["public"]["Enums"]["document_type"]
          email?: string
          first_names?: string
          id?: string
          job_title?: string | null
          last_names?: string
          participant_profile?: Database["public"]["Enums"]["participant_profile"]
          phone?: string
          ruc?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      privacy_consent_records: {
        Row: {
          action: string
          actor_type: string
          channels: string[]
          group_request_id: string | null
          id: string
          person_id: string
          policy_version: string
          purpose: string
          reason: string | null
          recorded_at: string
          recorded_by: string | null
          registration_id: string | null
          sequence: number
          source: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_type: string
          channels?: string[]
          group_request_id?: string | null
          id?: string
          person_id: string
          policy_version: string
          purpose: string
          reason?: string | null
          recorded_at?: string
          recorded_by?: string | null
          registration_id?: string | null
          sequence?: never
          source: string
          user_id?: string | null
        }
        Update: {
          action?: string
          actor_type?: string
          channels?: string[]
          group_request_id?: string | null
          id?: string
          person_id?: string
          policy_version?: string
          purpose?: string
          reason?: string | null
          recorded_at?: string
          recorded_by?: string | null
          registration_id?: string | null
          sequence?: never
          source?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "privacy_consent_records_group_request_id_fkey"
            columns: ["group_request_id"]
            isOneToOne: false
            referencedRelation: "member_group_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacy_consent_records_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "privacy_consent_records_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacy_consent_records_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "privacy_policy_versions"
            referencedColumns: ["version"]
          },
          {
            foreignKeyName: "privacy_consent_records_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacy_consent_records_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "privacy_consent_records_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      privacy_policy_versions: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          version: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          version?: string
        }
        Relationships: []
      }
      quiz_attempt_answers: {
        Row: {
          attempt_id: string
          correct_option_text_snapshot: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          explanation_snapshot: string | null
          id: string
          is_correct: boolean
          question_id: string
          question_text_snapshot: string
          selected_option_id: string
          selected_option_text_snapshot: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          correct_option_text_snapshot: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          explanation_snapshot?: string | null
          id?: string
          is_correct: boolean
          question_id: string
          question_text_snapshot: string
          selected_option_id: string
          selected_option_text_snapshot: string
        }
        Update: {
          attempt_id?: string
          correct_option_text_snapshot?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          explanation_snapshot?: string | null
          id?: string
          is_correct?: boolean
          question_id?: string
          question_text_snapshot?: string
          selected_option_id?: string
          selected_option_text_snapshot?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempt_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "quiz_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempt_answers_selected_option_id_fkey"
            columns: ["selected_option_id"]
            isOneToOne: false
            referencedRelation: "quiz_options"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          attempt_number: number
          correct_answers: number
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          enrollment_id: string
          id: string
          is_passed: boolean
          quiz_id: string
          score_percent: number
          started_at: string
          submitted_at: string
          total_questions: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_number: number
          correct_answers: number
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          enrollment_id: string
          id?: string
          is_passed: boolean
          quiz_id: string
          score_percent: number
          started_at?: string
          submitted_at?: string
          total_questions: number
          updated_at?: string
        }
        Update: {
          attempt_number?: number
          correct_answers?: number
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          enrollment_id?: string
          id?: string
          is_passed?: boolean
          quiz_id?: string
          score_percent?: number
          started_at?: string
          submitted_at?: string
          total_questions?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "course_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_options: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          is_correct: boolean
          option_text: string
          question_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_correct?: boolean
          option_text: string
          question_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_correct?: boolean
          option_text?: string
          question_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_options_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          explanation: string | null
          id: string
          is_active: boolean
          prompt: string
          quiz_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          explanation?: string | null
          id?: string
          is_active?: boolean
          prompt: string
          quiz_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          explanation?: string | null
          id?: string
          is_active?: boolean
          prompt?: string
          quiz_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          id: string
          is_published: boolean
          module_id: string
          passing_score: number
          title: string
          unlimited_attempts: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          is_published?: boolean
          module_id: string
          passing_score?: number
          title: string
          unlimited_attempts?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          is_published?: boolean
          module_id?: string
          passing_score?: number
          title?: string
          unlimited_attempts?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      registration_billing_details: {
        Row: {
          billing_address: string | null
          billing_document: string
          billing_name: string
          billing_type: string
          created_at: string
          registration_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_address?: string | null
          billing_document: string
          billing_name: string
          billing_type: string
          created_at?: string
          registration_id: string
          updated_at?: string
        }
        Update: {
          billing_address?: string | null
          billing_document?: string
          billing_name?: string
          billing_type?: string
          created_at?: string
          registration_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registration_billing_details_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "admin_registration_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registration_billing_details_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "certificate_payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registration_billing_details_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          academic_institution_snapshot: string | null
          activity_id: string
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          career_snapshot: string | null
          certificate_followed_up_at: string | null
          certificate_followed_up_by: string | null
          certificate_mode_snapshot: "none" | "included" | "optional_paid"
          certificate_payment_verified_at: string | null
          certificate_payment_verified_by: string | null
          certificate_price_snapshot: number | null
          certificate_request_token: string
          certificate_requested_at: string | null
          certificate_requested_by: string | null
          company_snapshot: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          first_names_snapshot: string | null
          future_topics_suggestion: string | null
          id: string
          is_complimentary: boolean
          job_title_snapshot: string | null
          last_names_snapshot: string | null
          member_group_request_id: string | null
          participant_profile: Database["public"]["Enums"]["participant_profile"]
          person_id: string
          price_snapshot: number
          province_snapshot: string | null
          registration_code: string
          registration_type: Database["public"]["Enums"]["registration_type"]
          ruc_snapshot: string | null
          status: Database["public"]["Enums"]["registration_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_institution_snapshot?: string | null
          activity_id: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          career_snapshot?: string | null
          certificate_followed_up_at?: string | null
          certificate_followed_up_by?: string | null
          certificate_mode_snapshot?: string
          certificate_payment_verified_at?: string | null
          certificate_payment_verified_by?: string | null
          certificate_price_snapshot?: number | null
          certificate_request_token?: string
          certificate_requested_at?: string | null
          certificate_requested_by?: string | null
          company_snapshot?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          first_names_snapshot?: string | null
          future_topics_suggestion?: string | null
          id?: string
          is_complimentary?: boolean
          job_title_snapshot?: string | null
          last_names_snapshot?: string | null
          member_group_request_id?: string | null
          participant_profile?: Database["public"]["Enums"]["participant_profile"]
          person_id: string
          price_snapshot?: number
          province_snapshot?: string | null
          registration_code: string
          registration_type?: Database["public"]["Enums"]["registration_type"]
          ruc_snapshot?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          updated_at?: string
        }
        Update: {
          academic_institution_snapshot?: string | null
          activity_id?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          career_snapshot?: string | null
          certificate_followed_up_at?: string | null
          certificate_followed_up_by?: string | null
          certificate_mode_snapshot?: string
          certificate_payment_verified_at?: string | null
          certificate_payment_verified_by?: string | null
          certificate_price_snapshot?: number | null
          certificate_request_token?: string
          certificate_requested_at?: string | null
          certificate_requested_by?: string | null
          company_snapshot?: string | null
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          first_names_snapshot?: string | null
          future_topics_suggestion?: string | null
          id?: string
          is_complimentary?: boolean
          job_title_snapshot?: string | null
          last_names_snapshot?: string | null
          member_group_request_id?: string | null
          participant_profile?: Database["public"]["Enums"]["participant_profile"]
          person_id?: string
          price_snapshot?: number
          province_snapshot?: string | null
          registration_code?: string
          registration_type?: Database["public"]["Enums"]["registration_type"]
          ruc_snapshot?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_member_group_request_id_fkey"
            columns: ["member_group_request_id"]
            isOneToOne: false
            referencedRelation: "member_group_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "registrations_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      speaker_identity_documents: {
        Row: {
          created_at: string
          document_number: string
          speaker_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_number: string
          speaker_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          document_number?: string
          speaker_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "speaker_identity_documents_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: true
            referencedRelation: "speakers"
            referencedColumns: ["id"]
          },
        ]
      }
      speaker_private_details: {
        Row: {
          created_at: string
          email: string | null
          notes: string | null
          phone: string | null
          speaker_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          notes?: string | null
          phone?: string | null
          speaker_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          notes?: string | null
          phone?: string | null
          speaker_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "speaker_private_details_speaker_id_fkey"
            columns: ["speaker_id"]
            isOneToOne: true
            referencedRelation: "speakers"
            referencedColumns: ["id"]
          },
        ]
      }
      speakers: {
        Row: {
          bio: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          first_names: string
          id: string
          is_active: boolean
          last_names: string
          linkedin_url: string | null
          organization: string | null
          photo_path: string | null
          professional_title: string | null
          specialties: string[]
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          first_names: string
          id?: string
          is_active?: boolean
          last_names: string
          linkedin_url?: string | null
          organization?: string | null
          photo_path?: string | null
          professional_title?: string | null
          specialties?: string[]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          first_names?: string
          id?: string
          is_active?: boolean
          last_names?: string
          linkedin_url?: string | null
          organization?: string | null
          photo_path?: string | null
          professional_title?: string | null
          specialties?: string[]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      user_accounts: {
        Row: {
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          is_active: boolean
          person_id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          is_active?: boolean
          person_id: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          is_active?: boolean
          person_id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_accounts_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "user_accounts_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          is_active: boolean
          maps_embed_url: string
          name: string
          reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_active?: boolean
          maps_embed_url: string
          name: string
          reference?: string | null
          updated_at?: string
        }
        Update: {
          address?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          is_active?: boolean
          maps_embed_url?: string
          name?: string
          reference?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      activity_participation_base: {
        Row: {
          absent_count: number | null
          active_count: number | null
          activity_id: string | null
          attendance_pending_count: number | null
          attended_count: number | null
          cancelled_count: number | null
          capacity: number | null
          confirmed_count: number | null
          is_free: boolean | null
          last_date: string | null
          next_date: string | null
          pending_count: number | null
          slug: string | null
          status: Database["public"]["Enums"]["activity_status"] | null
          title: string | null
          total_count: number | null
          type: Database["public"]["Enums"]["activity_type"] | null
        }
        ComputedFields: never
        Relationships: []
      }
      activity_participation_summary: {
        Row: {
          absent_count: number | null
          active_count: number | null
          activity_id: string | null
          attendance_pending_count: number | null
          attended_count: number | null
          cancelled_count: number | null
          capacity: number | null
          certificate_pending_amount: number | null
          certificate_pending_count: number | null
          confirmed_count: number | null
          is_free: boolean | null
          is_operational_upcoming: boolean | null
          last_date: string | null
          next_date: string | null
          operational_ends_at: string | null
          payment_pending_requests: number | null
          payment_pending_seats: number | null
          pending_count: number | null
          slug: string | null
          status: Database["public"]["Enums"]["activity_status"] | null
          title: string | null
          total_count: number | null
          type: Database["public"]["Enums"]["activity_type"] | null
        }
        ComputedFields: never
        Relationships: []
      }
      activity_payment_totals: {
        Row: {
          activity_id: string | null
          certificate_pending_amount: number | null
          certificate_pending_requests: number | null
          legacy_amount: number | null
          pending_amount: number | null
          pending_requests: number | null
          validated_amount: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_registration_records: {
        Row: {
          academic_institution_snapshot: string | null
          activity_id: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          career_snapshot: string | null
          certificate_followed_up_at: string | null
          certificate_followed_up_by: string | null
          certificate_mode_snapshot: "none" | "included" | "optional_paid" | null
          certificate_payment_verified_at: string | null
          certificate_payment_verified_by: string | null
          certificate_price_snapshot: number | null
          certificate_request_token: string | null
          certificate_requested_at: string | null
          certificate_requested_by: string | null
          company_snapshot: string | null
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string | null
          deleted_at: string | null
          deleted_by: string | null
          first_names_snapshot: string | null
          future_topics_suggestion: string | null
          id: string | null
          is_complimentary: boolean | null
          job_title_snapshot: string | null
          last_names_snapshot: string | null
          member_group_request_id: string | null
          participant_profile:
            | Database["public"]["Enums"]["participant_profile"]
            | null
          person_id: string | null
          price_snapshot: number | null
          province_snapshot: string | null
          registration_code: string | null
          registration_type:
            | Database["public"]["Enums"]["registration_type"]
            | null
          ruc_snapshot: string | null
          search_text: string | null
          status: Database["public"]["Enums"]["registration_status"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_member_group_request_id_fkey"
            columns: ["member_group_request_id"]
            isOneToOne: false
            referencedRelation: "member_group_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "authorized_marketing_contacts"
            referencedColumns: ["person_id"]
          },
          {
            foreignKeyName: "registrations_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "people"
            referencedColumns: ["id"]
          },
        ]
      }
      authorized_marketing_contacts: {
        Row: {
          authorized_at: string | null
          email: string | null
          first_names: string | null
          last_names: string | null
          person_id: string | null
          phone: string | null
          policy_version: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "privacy_consent_records_policy_version_fkey"
            columns: ["policy_version"]
            isOneToOne: false
            referencedRelation: "privacy_policy_versions"
            referencedColumns: ["version"]
          },
        ]
      }
      certificate_payment_requests: {
        Row: {
          activity_id: string | null
          code: string | null
          created_at: string | null
          email: string | null
          id: string | null
          issued: boolean | null
          name: string | null
          pending_amount: number | null
          phone: string | null
          price: number | null
          registration_status:
            | Database["public"]["Enums"]["registration_status"]
            | null
          search_text: string | null
          status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
        ]
      }
      participation_billing_requests: {
        Row: {
          activity_id: string | null
          billing_address: string | null
          billing_document: string | null
          billing_name: string | null
          billing_state: string | null
          billing_type: string | null
          code: string | null
          company_key: string | null
          company_name: string | null
          company_ruc: string | null
          complimentary_count: number | null
          created_at: string | null
          id: string | null
          kind: string | null
          legacy_amount: number | null
          name: string | null
          participation_amount: number | null
          pending_amount: number | null
          pending_count: number | null
          search_text: string | null
          seat_count: number | null
          status: string | null
          validated_amount: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
        ]
      }
      participation_global_metrics: {
        Row: {
          active: number | null
          attended: number | null
          confirmed: number | null
          pending: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      participation_payment_requests: {
        Row: {
          activity_id: string | null
          code: string | null
          company_ruc: string | null
          complimentary_count: number | null
          created_at: string | null
          id: string | null
          kind: string | null
          legacy_amount: number | null
          name: string | null
          pending_amount: number | null
          pending_count: number | null
          search_text: string | null
          seat_count: number | null
          status: string | null
          validated_amount: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_base"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_participation_summary"
            referencedColumns: ["activity_id"]
          },
          {
            foreignKeyName: "registrations_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activity_payment_totals"
            referencedColumns: ["activity_id"]
          },
        ]
      }
    }
    Functions: {
      abandon_unfinalized_certificate: {
        Args: { p_certificate_id: string }
        Returns: boolean
      }
      activity_certificate_batch_eligible: {
        Args: { p_registration_id: string }
        Returns: boolean
      }
      activity_participation_price: {
        Args: {
          p_activity: Omit<
            Database["public"]["Tables"]["activities"]["Row"],
            Database["public"]["Tables"]["activities"]["ComputedFields"]
          >
          p_at: string
          p_audience: string
        }
        Returns: number
      }
      admin_literal_pattern: { Args: { p_query: string }; Returns: string }
      apply_member_roster_import: {
        Args: { p_import_id: string }
        Returns: Json
      }
      assert_activity_expected_price: {
        Args: { p_has_presale: boolean; p_input: Json; p_price: number }
        Returns: undefined
      }
      assert_privacy_input: { Args: { p_input: Json }; Returns: undefined }
      assert_speaker_certificate_email: {
        Args: { p_speaker_id: string }
        Returns: string
      }
      assert_speaker_document: {
        Args: { p_speaker_id: string }
        Returns: undefined
      }
      authorize_course_certificate_generation: {
        Args: { p_certificate_id: string }
        Returns: boolean
      }
      bind_internal_contact: {
        Args: { p_contact_id: string; p_user_id: string }
        Returns: undefined
      }
      build_activity_virtual_notification_payload: {
        Args: { p_registration_id: string; p_session_starts_at?: string }
        Returns: Json
      }
      can_manage_activity: { Args: { p_activity_id: string }; Returns: boolean }
      can_manage_issued_storage_path: {
        Args: { p_path: string }
        Returns: boolean
      }
      can_manage_owned_storage_path: {
        Args: { p_path: string }
        Returns: boolean
      }
      can_save_internal_activity: { Args: { p_input: Json }; Returns: boolean }
      cancel_expired_virtual_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cancel_registration: {
        Args: { p_reason?: string; p_registration_id: string }
        Returns: Json
      }
      cancel_registration_without_pass_notice: {
        Args: { p_reason?: string; p_registration_id: string }
        Returns: Json
      }
      certificate_identity_ids: {
        Args: { p_dni: string; p_person_id: string }
        Returns: {
          id: string
        }[]
      }
      change_internal_account: {
        Args: {
          p_active: boolean
          p_role: Database["public"]["Enums"]["user_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      check_course_completion: {
        Args: { p_enrollment_id: string }
        Returns: boolean
      }
      claim_activity_certificate_batch_item: {
        Args: { p_batch_id: string }
        Returns: Json
      }
      claim_due_virtual_reminders: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_type: string
          id: string
          last_error: string | null
          next_attempt_at: string | null
          payload: NonNullable<Json>
          person_id: string | null
          recipient_email: string
          related_entity_id: string | null
          related_entity_type: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "notification_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_notification_batch: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_type: string
          id: string
          last_error: string | null
          next_attempt_at: string | null
          payload: NonNullable<Json>
          person_id: string | null
          recipient_email: string
          related_entity_id: string | null
          related_entity_type: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["notification_status"]
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "notification_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_speaker_certificate: {
        Args: { p_certificate_id: string }
        Returns: string | null
      }
      complete_notification_delivery: {
        Args: {
          p_error?: string
          p_notification_id: string
          p_success: boolean
        }
        Returns: string
      }
      confirm_registration: {
        Args: { p_registration_id: string }
        Returns: Json
      }
      confirm_registration_individual: {
        Args: { p_registration_id: string }
        Returns: Json
      }
      correct_member_group_billing: {
        Args: { p_billing: Json; p_reason: string; p_request_id: string }
        Returns: Json
      }
      correct_member_group_billing_before_guard: {
        Args: { p_billing: Json; p_reason: string; p_request_id: string }
        Returns: Json
      }
      correct_participation_billing: {
        Args: {
          p_billing: Json
          p_kind: string
          p_reason: string
          p_request_id: string
        }
        Returns: undefined
      }
      count_recoverable_activity_certificates: {
        Args: { p_activity_id: string }
        Returns: number
      }
      create_contact_for_internal_account: {
        Args: { p_contact: Json; p_user_id: string }
        Returns: string
      }
      create_internal_catalog_speaker: {
        Args: { p_document?: string; p_profile: Json }
        Returns: string
      }
      create_speaker_with_document: {
        Args: { p_document_number?: string; p_profile: Json }
        Returns: string
      }
      current_course_enrollment: {
        Args: { p_course_id: string }
        Returns: string
      }
      current_person_id: { Args: Record<PropertyKey, never>; Returns: string }
      current_privacy_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      delete_course_rating: { Args: { p_course_id: string }; Returns: boolean }
      enroll_free_course: { Args: { p_course_id: string }; Returns: string }
      enroll_free_course_before_privacy: {
        Args: { p_course_id: string }
        Returns: string
      }
      enroll_free_course_with_privacy: {
        Args: { p_course_id: string; p_privacy: Json }
        Returns: string
      }
      finalize_activity_certificate: {
        Args: {
          p_certificate_id: string
          p_file_path: string
          p_public_base_url: string
        }
        Returns: Json
      }
      finalize_activity_certificate_batch_item: {
        Args: {
          p_certificate_id: string
          p_file_path: string
          p_item_id: string
          p_lease_token: string
          p_public_base_url: string
        }
        Returns: boolean
      }
      finalize_course_certificate: {
        Args: {
          p_certificate_id: string
          p_file_path: string
          p_public_base_url: string
        }
        Returns: Json
      }
      finalize_speaker_certificate: {
        Args: {
          p_certificate_id: string
          p_file_path: string
          p_lease_token: string
          p_public_base_url: string
        }
        Returns: Json
      }
      find_internal_identity: {
        Args: {
          p_document_number: string
          p_document_type: Database["public"]["Enums"]["document_type"]
        }
        Returns: Json
      }
      finish_activity_certificate_batch_item: {
        Args: {
          p_error?: string
          p_item_id: string
          p_lease_token: string
          p_state: string
        }
        Returns: boolean
      }
      finish_internal_password_change: {
        Args: { p_operation: string; p_success: boolean }
        Returns: undefined
      }
      get_activity_certificate_batch: {
        Args: { p_activity_id: string }
        Returns: Json
      }
      get_activity_certificate_candidates: {
        Args: {
          p_activity_id: string
          p_limit?: number
          p_offset?: number
          p_query?: string
        }
        Returns: {
          attendance_status: Database["public"]["Enums"]["attendance_status"]
          certificate_code: string
          certificate_id: string
          certificate_mode_snapshot: "none" | "included" | "optional_paid"
          certificate_payment_verified_at: string
          certificate_payment_verified_by: string
          certificate_price_snapshot: number
          certificate_requested_at: string
          certificate_requested_by: string
          certificate_status: Database["public"]["Enums"]["certificate_status"]
          company_snapshot: string
          document_number: string
          email: string
          file_path: string
          first_names: string
          last_names: string
          person_id: string
          registration_code: string
          registration_id: string
          registration_status: Database["public"]["Enums"]["registration_status"]
          total_count: number
        }[]
      }
      get_activity_certificate_candidates_filtered: {
        Args: {
          p_activity_id: string
          p_emission_state?: string
          p_limit?: number
          p_offset?: number
          p_query?: string
        }
        Returns: {
          attendance_status: Database["public"]["Enums"]["attendance_status"]
          certificate_code: string
          certificate_id: string
          certificate_mode_snapshot: "none" | "included" | "optional_paid"
          certificate_payment_verified_at: string
          certificate_payment_verified_by: string
          certificate_price_snapshot: number
          certificate_requested_at: string
          certificate_requested_by: string
          certificate_status: Database["public"]["Enums"]["certificate_status"]
          company_snapshot: string
          document_number: string
          email: string
          file_path: string
          first_names: string
          last_names: string
          person_id: string
          registration_code: string
          registration_id: string
          registration_status: Database["public"]["Enums"]["registration_status"]
          total_count: number
        }[]
      }
      get_activity_registration_availability: {
        Args: { p_activity_id: string }
        Returns: Json
      }
      get_admin_quiz: { Args: { p_module_id: string }; Returns: Json }
      get_certificate_activity_summaries: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_query?: string
          p_type?: Database["public"]["Enums"]["activity_type"]
        }
        Returns: {
          eligible_count: number
          id: string
          issued_count: number
          title: string
          total_count: number
          type: Database["public"]["Enums"]["activity_type"]
        }[]
      }
      get_internal_account: { Args: { p_user_id: string }; Returns: Json }
      get_member_group_result: {
        Args: { p_access_token: string; p_request_code: string }
        Returns: Json
      }
      get_member_pass_availability: {
        Args: { p_activity_id: string; p_ruc: string }
        Returns: Json
      }
      get_my_certificates: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_course_certificate: {
        Args: { p_course_id: string }
        Returns: Json
      }
      get_my_course_rating: { Args: { p_course_id: string }; Returns: Json }
      get_participation_billing_companies: {
        Args: {
          p_activity_id: string
          p_billing_type?: string
          p_limit?: number
          p_offset?: number
          p_query?: string
          p_state?: string
        }
        Returns: {
          company_key: string
          company_name: string
          company_ruc: string
          participation_amount: number
          pending_amount: number
          request_count: number
          total_count: number
          validated_amount: number
        }[]
      }
      get_pending_activity_certificate_design: {
        Args: { p_activity_id: string; p_after_id?: string; p_limit?: number }
        Returns: Json
      }
      get_public_certificate: {
        Args: { p_access_token: string }
        Returns: Json
      }
      get_public_certificate_file: {
        Args: { p_access_token: string }
        Returns: string
      }
      get_public_course_curriculum: {
        Args: { p_course_id: string }
        Returns: Json
      }
      reserve_course_pdf: { Args: { p_certificate_id: string }; Returns: Json }
      get_public_training_page: {
        Args: {
          p_category_id?: string
          p_date?: string
          p_is_free?: boolean
          p_modality?: Database["public"]["Enums"]["activity_modality"]
          p_page?: number
          p_page_size?: number
          p_query?: string
        }
        Returns: Json
      }
      get_public_event_page: {
        Args: {
          p_category_id?: string
          p_date?: string
          p_is_free?: boolean
          p_modality?: Database["public"]["Enums"]["activity_modality"]
          p_page?: number
          p_page_size?: number
          p_query?: string
          p_view?: string
        }
        Returns: Json
      }
      get_public_registration_result: {
        Args: { p_registration_code: string }
        Returns: Json
      }
      get_public_registration_result_secure: {
        Args: { p_registration_code: string; p_request_token: string }
        Returns: Json
      }
      get_quiz_attempt_result: { Args: { p_attempt_id: string }; Returns: Json }
      get_quiz_attempts: {
        Args: { p_enrollment_id: string; p_quiz_id: string }
        Returns: Json
      }
      get_speaker_certificate_activity_summaries: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_query?: string
          p_type?: Database["public"]["Enums"]["activity_type"]
        }
        Returns: {
          id: string
          issued_count: number
          pending_count: number
          speaker_count: number
          title: string
          total_count: number
          type: Database["public"]["Enums"]["activity_type"]
        }[]
      }
      get_speaker_certificate_candidates: {
        Args: { p_activity_id: string }
        Returns: {
          access_token: string
          certificate_code: string
          certificate_id: string
          certificate_status: Database["public"]["Enums"]["certificate_status"]
          email: string
          file_path: string
          first_names: string
          last_names: string
          organization: string
          photo_path: string
          role_label: string
          speaker_id: string
        }[]
      }
      get_speaker_document_context: {
        Args: { p_speaker_ids: string[] }
        Returns: {
          can_correct: boolean
          document_number: string | null
          has_certificates: boolean
          speaker_id: string
        }[]
      }
      get_student_course_quiz_summaries: {
        Args: { p_course_id: string }
        Returns: Json
      }
      get_student_quiz: {
        Args: { p_course_id: string; p_module_id: string }
        Returns: Json
      }
      grant_course_access: {
        Args: {
          p_course_id: string
          p_person_id: string
          p_price_snapshot?: number
          p_registration_type: Database["public"]["Enums"]["registration_type"]
        }
        Returns: string
      }
      has_active_course_enrollment: {
        Args: { p_course_id: string }
        Returns: boolean
      }
      has_current_campus_privacy: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      get_work_queue: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_catalog_usage: {
        Args: { p_kind: string; p_id: string }
        Returns: Json
      }
      list_unreferenced_images: {
        Args: { p_page?: number }
        Returns: Json
      }
      get_operation_health: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      record_operational_signal: {
        Args: { p_signal: string }
        Returns: undefined
      }
      has_internal_session: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      internal_activity_contacts: {
        Args: Record<PropertyKey, never>
        Returns: {
          contact_name: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          email: string | null
          id: string
          is_active: boolean
          is_default: boolean
          label: string
          updated_at: string
          whatsapp_phone: string
        }[]
        SetofOptions: {
          from: "*"
          to: "activity_contacts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      is_active_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_activity_certificate_visible: {
        Args: { p_certificate_id: string }
        Returns: boolean
      }
      is_administrator: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_category_used_by_public_activity: {
        Args: { p_category_id: string }
        Returns: boolean
      }
      is_contact_used_by_public_activity: {
        Args: { p_contact_id: string }
        Returns: boolean
      }
      is_current_internal_activity: {
        Args: { p_activity_id: string }
        Returns: boolean
      }
      is_internal_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_pending_institutional_participant_pdf: {
        Args: {
          p_certificate: Omit<
            Database["public"]["Tables"]["certificates"]["Row"],
            Database["public"]["Tables"]["certificates"]["ComputedFields"]
          >
          p_template: Omit<
            Database["public"]["Tables"]["certificate_templates"]["Row"],
            Database["public"]["Tables"]["certificate_templates"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      is_venue_used_by_public_activity: {
        Args: { p_venue_id: string }
        Returns: boolean
      }
      link_new_internal_account: {
        Args: { p_actor_id: string; p_profile: Json; p_user_id: string }
        Returns: string
      }
      list_internal_accounts: {
        Args: {
          p_offset?: number
          p_role?: string
          p_search?: string
          p_state?: string
        }
        Returns: Json
      }
      list_member_group_requests: {
        Args: {
          p_activity_id?: string
          p_page?: number
          p_page_size?: number
          p_query?: string
          p_status?: string
        }
        Returns: Json
      }
      list_member_group_requests_without_passes: {
        Args: {
          p_activity_id?: string
          p_page?: number
          p_page_size?: number
          p_query?: string
          p_status?: string
        }
        Returns: Json
      }
      lock_internal_activity_scope: {
        Args: { p_activity_id: string }
        Returns: boolean
      }
      lookup_active_member_company: { Args: { p_ruc: string }; Returns: Json }
      lookup_active_member_company_limited: {
        Args: { p_bucket_hash: string; p_ruc: string }
        Returns: Json
      }
      mark_certificate_request_followed_up: {
        Args: { p_registration_id: string }
        Returns: Json
      }
      match_internal_contacts: {
        Args: { p_actor_id?: string; p_user_id?: string }
        Returns: undefined
      }
      normalize_participation_billing: {
        Args: { p_billing: Json }
        Returns: Json
      }
      prepare_activity_certificates: {
        Args: {
          p_condition?: string
          p_registration_ids: string[]
          p_template_id: string
        }
        Returns: Json
      }
      prepare_speaker_certificates: {
        Args: {
          p_activity_id: string
          p_recipients: Json
          p_template_id: string | null
        }
        Returns: Json
      }
      preview_member_roster_import: {
        Args: { p_file_hash: string; p_file_name: string; p_rows: Json }
        Returns: Json
      }
      privacy_consent_enforced: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      reactivate_registration: {
        Args: { p_reason?: string; p_registration_id: string }
        Returns: Json
      }
      recalculate_course_progress: {
        Args: { p_enrollment_id: string }
        Returns: number
      }
      record_privacy_consent: {
        Args: {
          p_group_id?: string
          p_input: Json
          p_person_id: string
          p_purpose: string
          p_registration_id?: string
          p_source: string
          p_user_id?: string
        }
        Returns: undefined
      }
      register_activity: {
        Args: { p_activity_id: string; p_registration: Json }
        Returns: Json
      }
      register_activity_before_privacy: {
        Args: { p_activity_id: string; p_registration: Json }
        Returns: Json
      }
      register_activity_certificate_request_admin: {
        Args: { p_registration_id: string }
        Returns: Json
      }
      register_activity_individual: {
        Args: { p_activity_id: string; p_registration: Json }
        Returns: Json
      }
      register_activity_internal: {
        Args: { p_activity_id: string; p_registration: Json }
        Returns: Json
      }
      register_activity_internal_before_billing: {
        Args: { p_activity_id: string; p_registration: Json }
        Returns: Json
      }
      register_activity_priced: {
        Args: {
          p_activity_id: string
          p_registration: Json
          p_unit_price: number
        }
        Returns: Json
      }
      register_member_group: {
        Args: {
          p_activity_id: string
          p_idempotency_key: string
          p_request: Json
        }
        Returns: Json
      }
      register_member_group_before_privacy: {
        Args: {
          p_activity_id: string
          p_idempotency_key: string
          p_request: Json
        }
        Returns: Json
      }
      register_member_group_priced: {
        Args: {
          p_activity_id: string
          p_idempotency_key: string
          p_request: Json
          p_unit_price: number
        }
        Returns: Json
      }
      register_member_group_without_passes: {
        Args: {
          p_activity_id: string
          p_idempotency_key: string
          p_request: Json
        }
        Returns: Json
      }
      registration_billing_enforced: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      replace_activity_certificate_design: {
        Args: {
          p_activity_id: string
          p_certificate_id: string
          p_expected_file_path: string
          p_new_file_path: string
        }
        Returns: boolean
      }
      replace_activity_certificate_details: {
        Args: {
          p_activity_id: string
          p_certificate_id: string
          p_expected_file_path: string
          p_new_file_path: string
          p_new_hours: number
          p_new_title: string
        }
        Returns: Json
      }
      replace_activity_certificate_hours: {
        Args: {
          p_activity_id: string
          p_certificate_id: string
          p_expected_file_path: string
          p_new_file_path: string
          p_new_hours: number
        }
        Returns: Json
      }
      replace_certificate_document: {
        Args: {
          p_certificate_id: string
          p_expected_file_path: string
          p_expected_participant_name: string
          p_expected_person_id: string
          p_new_file_path: string
        }
        Returns: Json
      }
      replace_speaker_certificate_file: {
        Args: {
          p_certificate_id: string
          p_expected_file_path: string
          p_new_file_path: string
        }
        Returns: boolean
      }
      replace_speaker_certificate_role: {
        Args: {
          p_activity_id: string
          p_certificate_id: string
          p_expected_file_path: string
          p_new_file_path: string
          p_new_role: string
        }
        Returns: boolean
      }
      request_activity_certificate: {
        Args: { p_registration_code: string; p_request_token: string }
        Returns: Json
      }
      request_internal_password_change: {
        Args: { p_user_id: string }
        Returns: string
      }
      retire_certificate_template: {
        Args: { p_template_id: string }
        Returns: string
      }
      retry_notification: {
        Args: { p_notification_id: string }
        Returns: string
      }
      revert_activity_certificate_payment: {
        Args: { p_reason: string; p_registration_id: string }
        Returns: Json
      }
      revoke_certificate: {
        Args: { p_certificate_id: string; p_reason: string }
        Returns: Json
      }
      revoke_course_access: {
        Args: { p_enrollment_id: string; p_reason: string }
        Returns: undefined
      }
      save_activity: {
        Args: { p_activity: Json; p_dates: Json; p_speakers: Json }
        Returns: string
      }
      save_activity_with_legacy_virtual_url: {
        Args: { p_activity: Json; p_dates: Json; p_speakers: Json }
        Returns: string
      }
      save_activity_without_listing: {
        Args: { p_activity: Json; p_dates: Json; p_speakers: Json }
        Returns: string
      }
      save_activity_without_passes: {
        Args: { p_activity: Json; p_dates: Json; p_speakers: Json }
        Returns: string
      }
      save_activity_without_presale: {
        Args: { p_activity: Json; p_dates: Json; p_speakers: Json }
        Returns: string
      }
      save_activity_without_student_policy: {
        Args: { p_activity: Json; p_dates: Json; p_speakers: Json }
        Returns: string
      }
      save_certificate_template: {
        Args: { p_signers: Json; p_template: Json }
        Returns: string
      }
      save_course: {
        Args: { p_course: Json; p_instructors: Json }
        Returns: string
      }
      save_course_rating: {
        Args: { p_comment?: string; p_course_id: string; p_rating: number }
        Returns: string
      }
      save_quiz: { Args: { p_questions: Json; p_quiz: Json }; Returns: string }
      search_public_certificates_by_dni: {
        Args: {
          p_actor_user_id?: string
          p_document_number: string
          p_ip_address?: unknown
          p_user_agent?: string
        }
        Returns: Json
      }
      set_activity_status: {
        Args: {
          p_activity_id: string
          p_status: Database["public"]["Enums"]["activity_status"]
        }
        Returns: string
      }
      set_activity_status_without_virtual_validation: {
        Args: {
          p_activity_id: string
          p_status: Database["public"]["Enums"]["activity_status"]
        }
        Returns: string
      }
      set_attendance_status: {
        Args: {
          p_attendance_ids: string[]
          p_notes?: string
          p_status: Database["public"]["Enums"]["attendance_status"]
        }
        Returns: Json
      }
      set_course_status: {
        Args: {
          p_course_id: string
          p_status: Database["public"]["Enums"]["course_status"]
        }
        Returns: undefined
      }
      set_speaker_document: {
        Args: {
          p_confirm_history?: boolean
          p_document_number: string
          p_expected_document?: string
          p_reason?: string
          p_speaker_id: string
        }
        Returns: boolean
      }
      snapshot_certificate_template: { Args: { p_id: string }; Returns: Json }
      soft_delete_activity: { Args: { p_activity_id: string }; Returns: string }
      soft_delete_certificate_template: {
        Args: { p_template_id: string }
        Returns: string
      }
      speaker_certificate_email_is_valid: {
        Args: { p_email: string }
        Returns: boolean
      }
      start_activity_certificate_batch: {
        Args: {
          p_activity_id: string
          p_condition: string
          p_template_id: string
        }
        Returns: string
      }
      submit_quiz_attempt: {
        Args: { p_answers: Json; p_enrollment_id: string; p_quiz_id: string }
        Returns: Json
      }
      sync_activity_virtual_reminders: {
        Args: { p_activity_id: string }
        Returns: number
      }
      transfer_member_complimentary_pass: {
        Args: {
          p_pass_id: string
          p_reason: string
          p_target_registration_id: string
        }
        Returns: Json
      }
      update_internal_activity_media: {
        Args: { p_activity_id: string; p_banner: string | null; p_program: string[] }
        Returns: undefined
      }
      update_lesson_progress: {
        Args: {
          p_enrollment_id: string
          p_last_position_seconds: number
          p_lesson_id: string
          p_watched_seconds: number
        }
        Returns: Json
      }
      update_own_profile: { Args: { p_profile: Json }; Returns: string }
      update_participant: {
        Args: { p_person: Json; p_person_id: string }
        Returns: string
      }
      verify_activity_certificate_payment: {
        Args: { p_registration_id: string }
        Returns: Json
      }
      verify_individual_registration_payment: {
        Args: {
          p_idempotency_key: string
          p_note: string
          p_payment_reference: string
          p_received_amount: number
          p_registration_id: string
        }
        Returns: Json
      }
      verify_member_group_payment: {
        Args: {
          p_idempotency_key: string
          p_note: string
          p_payment_reference: string
          p_received_amount: number
          p_registration_ids: string[]
          p_request_id: string
        }
        Returns: Json
      }
      withdraw_marketing_consent: {
        Args: { p_person_id: string; p_reason: string }
        Returns: undefined
      }
    }
    Enums: {
      activity_modality: "in_person" | "virtual" | "hybrid"
      activity_status:
        | "draft"
        | "published"
        | "finished"
        | "archived"
        | "cancelled"
      activity_type: "event" | "training"
      attendance_status: "pending" | "attended" | "absent"
      certificate_recipient_type: "participant" | "student" | "speaker"
      certificate_status: "issued" | "revoked"
      certificate_type: "activity" | "course"
      course_enrollment_status: "active" | "completed" | "revoked"
      course_status: "draft" | "published" | "archived"
      document_type: "dni" | "ce"
      material_type: "file" | "external_link"
      notification_status:
        | "pending"
        | "processing"
        | "sent"
        | "failed"
        | "cancelled"
      participant_profile: "professional" | "student"
      registration_status: "pending" | "confirmed" | "cancelled"
      registration_type: "general" | "member"
      user_role: "student" | "operator" | "administrator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      activity_modality: ["in_person", "virtual", "hybrid"],
      activity_status: [
        "draft",
        "published",
        "finished",
        "archived",
        "cancelled",
      ],
      activity_type: ["event", "training"],
      attendance_status: ["pending", "attended", "absent"],
      certificate_recipient_type: ["participant", "student", "speaker"],
      certificate_status: ["issued", "revoked"],
      certificate_type: ["activity", "course"],
      course_enrollment_status: ["active", "completed", "revoked"],
      course_status: ["draft", "published", "archived"],
      document_type: ["dni", "ce"],
      material_type: ["file", "external_link"],
      notification_status: [
        "pending",
        "processing",
        "sent",
        "failed",
        "cancelled",
      ],
      participant_profile: ["professional", "student"],
      registration_status: ["pending", "confirmed", "cancelled"],
      registration_type: ["general", "member"],
      user_role: ["student", "operator", "administrator"],
    },
  },
} as const
