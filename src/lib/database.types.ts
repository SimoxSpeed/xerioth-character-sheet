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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      alignments: {
        Row: {
          archetype: string
          code: string
          description: string
          example: string
          key: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          archetype?: string
          code: string
          description?: string
          example?: string
          key: string
          name: string
          sort_order?: number
        }
        Update: {
          archetype?: string
          code?: string
          description?: string
          example?: string
          key?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      armors: {
        Row: {
          armor_type: string
          description: string
          key: string
          name: string
          note: string
          requirement: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          armor_type?: string
          description?: string
          key: string
          name: string
          note?: string
          requirement?: string
          sort_order?: number
        }
        Update: {
          armor_type?: string
          description?: string
          key?: string
          name?: string
          note?: string
          requirement?: string
          sort_order?: number
        }
        Relationships: []
      }
      campaign_invites: {
        Row: {
          campaign_id: string
          created_at: string
          created_by: string
          expires_at: string
          id: string
          revoked_at: string | null
          role: Database["public"]["Enums"]["member_role"]
          single_use: boolean
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          single_use?: boolean
        }
        Update: {
          campaign_id?: string
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          single_use?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "campaign_invites_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_invites_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_join_requests: {
        Row: {
          campaign_id: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          invite_id: string
          role: Database["public"]["Enums"]["member_role"]
          status: Database["public"]["Enums"]["join_request_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          invite_id: string
          role: Database["public"]["Enums"]["member_role"]
          status?: Database["public"]["Enums"]["join_request_status"]
          user_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          invite_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          status?: Database["public"]["Enums"]["join_request_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_join_requests_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_join_requests_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_join_requests_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "campaign_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_join_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_members: {
        Row: {
          campaign_id: string
          created_at: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_members_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      character_attributes: {
        Row: {
          advancement: number
          attribute: Database["public"]["Enums"]["attribute_key"]
          character_id: string
          created_at: string
          skill_sort_by: Database["public"]["Enums"]["skill_sort"]
          skill_sort_direction: Database["public"]["Enums"]["sort_direction"]
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          advancement?: number
          attribute: Database["public"]["Enums"]["attribute_key"]
          character_id: string
          created_at?: string
          skill_sort_by?: Database["public"]["Enums"]["skill_sort"]
          skill_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          updated_at?: string
          value?: number
        }
        Update: {
          advancement?: number
          attribute?: Database["public"]["Enums"]["attribute_key"]
          character_id?: string
          created_at?: string
          skill_sort_by?: Database["public"]["Enums"]["skill_sort"]
          skill_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_attributes_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_classes: {
        Row: {
          character_id: string
          class_key: string
          created_at: string
          deity_key: string | null
          element_key: string | null
          id: string
          patron: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          class_key: string
          created_at?: string
          deity_key?: string | null
          element_key?: string | null
          id?: string
          patron?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          character_id?: string
          class_key?: string
          created_at?: string
          deity_key?: string | null
          element_key?: string | null
          id?: string
          patron?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_classes_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_classes_class_key_fkey"
            columns: ["class_key"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "character_classes_deity_key_fkey"
            columns: ["deity_key"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "character_classes_element_key_fkey"
            columns: ["element_key"]
            isOneToOne: false
            referencedRelation: "elements"
            referencedColumns: ["key"]
          },
        ]
      }
      character_item_categories: {
        Row: {
          character_id: string
          created_at: string
          equipped_first: boolean
          icon: string
          id: string
          item_sort_by: Database["public"]["Enums"]["item_sort"]
          item_sort_direction: Database["public"]["Enums"]["sort_direction"]
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          equipped_first?: boolean
          icon: string
          id?: string
          item_sort_by?: Database["public"]["Enums"]["item_sort"]
          item_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          character_id?: string
          created_at?: string
          equipped_first?: boolean
          icon?: string
          id?: string
          item_sort_by?: Database["public"]["Enums"]["item_sort"]
          item_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_item_categories_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_item_sorts: {
        Row: {
          character_id: string
          created_at: string
          equipped_first: boolean
          item_sort_by: Database["public"]["Enums"]["item_sort"]
          item_sort_direction: Database["public"]["Enums"]["sort_direction"]
          section: Database["public"]["Enums"]["item_section"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          equipped_first?: boolean
          item_sort_by?: Database["public"]["Enums"]["item_sort"]
          item_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          section: Database["public"]["Enums"]["item_section"]
          updated_at?: string
        }
        Update: {
          character_id?: string
          created_at?: string
          equipped_first?: boolean
          item_sort_by?: Database["public"]["Enums"]["item_sort"]
          item_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          section?: Database["public"]["Enums"]["item_section"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_item_sorts_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_items: {
        Row: {
          at_hand: boolean
          category_id: string | null
          character_id: string
          charges_remaining: number | null
          charges_total: number | null
          created_at: string
          description: string
          equippable: boolean
          equipped: boolean
          icon: string | null
          id: string
          item_type: string
          name: string
          notes: string
          quantity: number
          roll_attribute: Database["public"]["Enums"]["attribute_key"] | null
          section: Database["public"]["Enums"]["item_section"] | null
          skill_id: string | null
          sort_order: number
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          at_hand?: boolean
          category_id?: string | null
          character_id: string
          charges_remaining?: number | null
          charges_total?: number | null
          created_at?: string
          description?: string
          equippable: boolean
          equipped?: boolean
          icon?: string | null
          id?: string
          item_type: string
          name: string
          notes?: string
          quantity?: number
          roll_attribute?: Database["public"]["Enums"]["attribute_key"] | null
          section?: Database["public"]["Enums"]["item_section"] | null
          skill_id?: string | null
          sort_order?: number
          updated_at?: string
          value?: string | null
        }
        Update: {
          at_hand?: boolean
          category_id?: string | null
          character_id?: string
          charges_remaining?: number | null
          charges_total?: number | null
          created_at?: string
          description?: string
          equippable?: boolean
          equipped?: boolean
          icon?: string | null
          id?: string
          item_type?: string
          name?: string
          notes?: string
          quantity?: number
          roll_attribute?: Database["public"]["Enums"]["attribute_key"] | null
          section?: Database["public"]["Enums"]["item_section"] | null
          skill_id?: string | null
          sort_order?: number
          updated_at?: string
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "character_items_category_fkey"
            columns: ["character_id", "category_id"]
            isOneToOne: false
            referencedRelation: "character_item_categories"
            referencedColumns: ["character_id", "id"]
          },
          {
            foreignKeyName: "character_items_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_items_skill_fkey"
            columns: ["character_id", "skill_id"]
            isOneToOne: false
            referencedRelation: "character_skills"
            referencedColumns: ["character_id", "id"]
          },
        ]
      }
      character_power_sorts: {
        Row: {
          character_id: string
          created_at: string
          kind: Database["public"]["Enums"]["power_kind"]
          power_sort_by: Database["public"]["Enums"]["power_sort"]
          power_sort_direction: Database["public"]["Enums"]["sort_direction"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          kind: Database["public"]["Enums"]["power_kind"]
          power_sort_by?: Database["public"]["Enums"]["power_sort"]
          power_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          updated_at?: string
        }
        Update: {
          character_id?: string
          created_at?: string
          kind?: Database["public"]["Enums"]["power_kind"]
          power_sort_by?: Database["public"]["Enums"]["power_sort"]
          power_sort_direction?: Database["public"]["Enums"]["sort_direction"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_power_sorts_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_powers: {
        Row: {
          acquisition_level: number | null
          advancement: number
          area: string
          cast_time: string
          character_id: string
          cost: string
          created_at: string
          description: string
          duration: string
          granted_by: string | null
          id: string
          is_maxed: boolean
          is_special: boolean
          kind: Database["public"]["Enums"]["power_kind"]
          level: number | null
          name: string
          range: string
          sort_order: number
          success_die: number | null
          success_target: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acquisition_level?: number | null
          advancement?: number
          area?: string
          cast_time?: string
          character_id: string
          cost?: string
          created_at?: string
          description?: string
          duration?: string
          granted_by?: string | null
          id?: string
          is_maxed?: boolean
          is_special?: boolean
          kind: Database["public"]["Enums"]["power_kind"]
          level?: number | null
          name: string
          range?: string
          sort_order?: number
          success_die?: number | null
          success_target?: number | null
          updated_at?: string
        }
        Update: {
          acquisition_level?: number | null
          advancement?: number
          area?: string
          cast_time?: string
          character_id?: string
          cost?: string
          created_at?: string
          description?: string
          duration?: string
          granted_by?: string | null
          id?: string
          is_maxed?: boolean
          is_special?: boolean
          kind?: Database["public"]["Enums"]["power_kind"]
          level?: number | null
          name?: string
          range?: string
          sort_order?: number
          success_die?: number | null
          success_target?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_powers_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_resources: {
        Row: {
          character_id: string
          created_at: string
          current: number
          max: number | null
          resource_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          current?: number
          max?: number | null
          resource_key: string
          updated_at?: string
        }
        Update: {
          character_id?: string
          created_at?: string
          current?: number
          max?: number | null
          resource_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_resources_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      character_skills: {
        Row: {
          advancement: number
          attribute: Database["public"]["Enums"]["attribute_key"]
          character_id: string
          created_at: string
          custom_name: string | null
          description: string | null
          id: string
          is_maxed: boolean
          level: number | null
          skill_key: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advancement?: number
          attribute: Database["public"]["Enums"]["attribute_key"]
          character_id: string
          created_at?: string
          custom_name?: string | null
          description?: string | null
          id?: string
          is_maxed?: boolean
          level?: number | null
          skill_key?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          advancement?: number
          attribute?: Database["public"]["Enums"]["attribute_key"]
          character_id?: string
          created_at?: string
          custom_name?: string | null
          description?: string | null
          id?: string
          is_maxed?: boolean
          level?: number | null
          skill_key?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_skills_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_skills_skill_key_fkey"
            columns: ["skill_key"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["key"]
          },
        ]
      }
      character_xp_entries: {
        Row: {
          amount: number
          character_id: string
          created_at: string
          created_by: string | null
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          character_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
        }
        Update: {
          amount?: number
          character_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_xp_entries_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_xp_entries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      characters: {
        Row: {
          age: number | null
          alignment_key: string | null
          background: string
          campaign_id: string
          created_at: string
          damage_taken: number
          eyes: string
          fate_points: number
          gold: number
          hair: string
          height_cm: number | null
          hp_bonus: number
          id: string
          level: number
          madness_points: number
          name: string
          owner_id: string
          portrait_url: string | null
          race_key: string | null
          skin: string
          temp_hp: number
          updated_at: string
          weight_kg: number | null
          xp_total: number
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          alignment_key?: string | null
          background?: string
          campaign_id: string
          created_at?: string
          damage_taken?: number
          eyes?: string
          fate_points?: number
          gold?: number
          hair?: string
          height_cm?: number | null
          hp_bonus?: number
          id?: string
          level?: number
          madness_points?: number
          name: string
          owner_id: string
          portrait_url?: string | null
          race_key?: string | null
          skin?: string
          temp_hp?: number
          updated_at?: string
          weight_kg?: number | null
          xp_total?: number
        }
        Update: {
          age?: number | null
          alignment_key?: string | null
          background?: string
          campaign_id?: string
          created_at?: string
          damage_taken?: number
          eyes?: string
          fate_points?: number
          gold?: number
          hair?: string
          height_cm?: number | null
          hp_bonus?: number
          id?: string
          level?: number
          madness_points?: number
          name?: string
          owner_id?: string
          portrait_url?: string | null
          race_key?: string | null
          skin?: string
          temp_hp?: number
          updated_at?: string
          weight_kg?: number | null
          xp_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "characters_alignment_key_fkey"
            columns: ["alignment_key"]
            isOneToOne: false
            referencedRelation: "alignments"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "characters_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "characters_race_key_fkey"
            columns: ["race_key"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["key"]
          },
        ]
      }
      classes: {
        Row: {
          key: string
          kind: Database["public"]["Enums"]["class_kind"]
          motto: string
          name: string
          power_attribute: Database["public"]["Enums"]["attribute_key"] | null
          power_kind: Database["public"]["Enums"]["power_kind"] | null
          power_label: string | null
          power_singular: string | null
          requires_deity: boolean
          requires_element: boolean
          resource_key: string | null
          sections: NonNullable<Json>
          sort_order: number
          summary: string
        }
        ComputedFields: never
        Insert: {
          key: string
          kind: Database["public"]["Enums"]["class_kind"]
          motto?: string
          name: string
          power_attribute?: Database["public"]["Enums"]["attribute_key"] | null
          power_kind?: Database["public"]["Enums"]["power_kind"] | null
          power_label?: string | null
          power_singular?: string | null
          requires_deity?: boolean
          requires_element?: boolean
          resource_key?: string | null
          sections?: NonNullable<Json>
          sort_order?: number
          summary?: string
        }
        Update: {
          key?: string
          kind?: Database["public"]["Enums"]["class_kind"]
          motto?: string
          name?: string
          power_attribute?: Database["public"]["Enums"]["attribute_key"] | null
          power_kind?: Database["public"]["Enums"]["power_kind"] | null
          power_label?: string | null
          power_singular?: string | null
          requires_deity?: boolean
          requires_element?: boolean
          resource_key?: string | null
          sections?: NonNullable<Json>
          sort_order?: number
          summary?: string
        }
        Relationships: []
      }
      deities: {
        Row: {
          divine_weapon: string
          domain: string
          key: string
          lore: string
          miracle_examples: string
          motto: string
          name: string
          outsiders: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          divine_weapon?: string
          domain?: string
          key: string
          lore?: string
          miracle_examples?: string
          motto?: string
          name: string
          outsiders?: string
          sort_order?: number
        }
        Update: {
          divine_weapon?: string
          domain?: string
          key?: string
          lore?: string
          miracle_examples?: string
          motto?: string
          name?: string
          outsiders?: string
          sort_order?: number
        }
        Relationships: []
      }
      dice_roll_feed: {
        Row: {
          campaign_id: string
          character_id: string
          character_name: string
          created_at: string
          die: Database["public"]["Enums"]["die_kind"]
          hidden: boolean
          outcome: Database["public"]["Enums"]["roll_outcome"] | null
          roll_id: string
          total: number | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          character_id: string
          character_name: string
          created_at: string
          die: Database["public"]["Enums"]["die_kind"]
          hidden?: boolean
          outcome?: Database["public"]["Enums"]["roll_outcome"] | null
          roll_id: string
          total?: number | null
        }
        Update: {
          campaign_id?: string
          character_id?: string
          character_name?: string
          created_at?: string
          die?: Database["public"]["Enums"]["die_kind"]
          hidden?: boolean
          outcome?: Database["public"]["Enums"]["roll_outcome"] | null
          roll_id?: string
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "dice_roll_feed_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dice_roll_feed_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dice_roll_feed_roll_id_fkey"
            columns: ["roll_id"]
            isOneToOne: true
            referencedRelation: "dice_rolls"
            referencedColumns: ["id"]
          },
        ]
      }
      dice_rolls: {
        Row: {
          campaign_id: string
          character_id: string
          created_at: string
          details: NonNullable<Json>
          die: Database["public"]["Enums"]["die_kind"]
          hidden: boolean
          id: string
          label: string
          outcome: Database["public"]["Enums"]["roll_outcome"] | null
          results: number[]
          roller_id: string
          total: number | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          character_id: string
          created_at?: string
          details?: NonNullable<Json>
          die?: Database["public"]["Enums"]["die_kind"]
          hidden?: boolean
          id?: string
          label?: string
          outcome?: Database["public"]["Enums"]["roll_outcome"] | null
          results: number[]
          roller_id?: string
          total?: number | null
        }
        Update: {
          campaign_id?: string
          character_id?: string
          created_at?: string
          details?: NonNullable<Json>
          die?: Database["public"]["Enums"]["die_kind"]
          hidden?: boolean
          id?: string
          label?: string
          outcome?: Database["public"]["Enums"]["roll_outcome"] | null
          results?: number[]
          roller_id?: string
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "dice_rolls_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dice_rolls_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dice_rolls_roller_id_fkey"
            columns: ["roller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      elements: {
        Row: {
          creatures: string
          deity_key: string | null
          key: string
          name: string
          nature: string
          opposite_key: string | null
          sort_order: number
          spell_examples: string
        }
        ComputedFields: never
        Insert: {
          creatures?: string
          deity_key?: string | null
          key: string
          name: string
          nature?: string
          opposite_key?: string | null
          sort_order?: number
          spell_examples?: string
        }
        Update: {
          creatures?: string
          deity_key?: string | null
          key?: string
          name?: string
          nature?: string
          opposite_key?: string | null
          sort_order?: number
          spell_examples?: string
        }
        Relationships: [
          {
            foreignKeyName: "elements_deity_key_fkey"
            columns: ["deity_key"]
            isOneToOne: false
            referencedRelation: "deities"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "elements_opposite_key_fkey"
            columns: ["opposite_key"]
            isOneToOne: false
            referencedRelation: "elements"
            referencedColumns: ["key"]
          },
        ]
      }
      journal_entries: {
        Row: {
          addressed_to: string | null
          body: string
          chapter: string | null
          character_id: string
          created_at: string
          done: boolean
          id: string
          kind: Database["public"]["Enums"]["journal_kind"]
          search: unknown
          sort_order: number
          tags: string[]
          title: string | null
          updated_at: string
          visibility: Database["public"]["Enums"]["journal_visibility"]
        }
        ComputedFields: never
        Insert: {
          addressed_to?: string | null
          body?: string
          chapter?: string | null
          character_id: string
          created_at?: string
          done?: boolean
          id?: string
          kind?: Database["public"]["Enums"]["journal_kind"]
          search?: never
          sort_order?: number
          tags?: string[]
          title?: string | null
          updated_at?: string
          visibility?: Database["public"]["Enums"]["journal_visibility"]
        }
        Update: {
          addressed_to?: string | null
          body?: string
          chapter?: string | null
          character_id?: string
          created_at?: string
          done?: boolean
          id?: string
          kind?: Database["public"]["Enums"]["journal_kind"]
          search?: never
          sort_order?: number
          tags?: string[]
          title?: string | null
          updated_at?: string
          visibility?: Database["public"]["Enums"]["journal_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      master_edits: {
        Row: {
          action: Database["public"]["Enums"]["edit_action"]
          character_id: string
          created_at: string
          dismissed_at: string | null
          edited_by: string | null
          field: string | null
          id: string
          new_value: Json | null
          old_value: Json | null
          reason: string | null
          target_id: string | null
          target_label: string
          target_type: Database["public"]["Enums"]["edit_target"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: Database["public"]["Enums"]["edit_action"]
          character_id: string
          created_at?: string
          dismissed_at?: string | null
          edited_by?: string | null
          field?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          reason?: string | null
          target_id?: string | null
          target_label?: string
          target_type: Database["public"]["Enums"]["edit_target"]
          updated_at?: string
        }
        Update: {
          action?: Database["public"]["Enums"]["edit_action"]
          character_id?: string
          created_at?: string
          dismissed_at?: string | null
          edited_by?: string | null
          field?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          reason?: string | null
          target_id?: string | null
          target_label?: string
          target_type?: Database["public"]["Enums"]["edit_target"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "master_edits_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "master_edits_edited_by_fkey"
            columns: ["edited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      master_threads: {
        Row: {
          character_id: string
          created_at: string
          created_by: string
          id: string
          last_message_at: string
          status: Database["public"]["Enums"]["thread_status"]
          target_id: string | null
          target_type: Database["public"]["Enums"]["thread_target"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          created_by?: string
          id?: string
          last_message_at?: string
          status?: Database["public"]["Enums"]["thread_status"]
          target_id?: string | null
          target_type?: Database["public"]["Enums"]["thread_target"]
          title: string
          updated_at?: string
        }
        Update: {
          character_id?: string
          created_at?: string
          created_by?: string
          id?: string
          last_message_at?: string
          status?: Database["public"]["Enums"]["thread_status"]
          target_id?: string | null
          target_type?: Database["public"]["Enums"]["thread_target"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "master_threads_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "master_threads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      race_families: {
        Row: {
          intro: string
          key: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          intro?: string
          key: string
          name: string
          sort_order?: number
        }
        Update: {
          intro?: string
          key?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      races: {
        Row: {
          appearance: string
          family_key: string
          hp_coefficient: number | null
          key: string
          name: string
          size_lifespan: string
          society: string
          sort_order: number
          traits: string
          typical_alignment: string
        }
        ComputedFields: never
        Insert: {
          appearance?: string
          family_key: string
          hp_coefficient?: number | null
          key: string
          name: string
          size_lifespan?: string
          society?: string
          sort_order?: number
          traits?: string
          typical_alignment?: string
        }
        Update: {
          appearance?: string
          family_key?: string
          hp_coefficient?: number | null
          key?: string
          name?: string
          size_lifespan?: string
          society?: string
          sort_order?: number
          traits?: string
          typical_alignment?: string
        }
        Relationships: [
          {
            foreignKeyName: "races_family_key_fkey"
            columns: ["family_key"]
            isOneToOne: false
            referencedRelation: "race_families"
            referencedColumns: ["key"]
          },
        ]
      }
      skills: {
        Row: {
          attribute: Database["public"]["Enums"]["attribute_key"]
          description: string
          key: string
          max_level: number
          name: string
          requirements: NonNullable<Json>
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          attribute: Database["public"]["Enums"]["attribute_key"]
          description?: string
          key: string
          max_level: number
          name: string
          requirements?: NonNullable<Json>
          sort_order?: number
        }
        Update: {
          attribute?: Database["public"]["Enums"]["attribute_key"]
          description?: string
          key?: string
          max_level?: number
          name?: string
          requirements?: NonNullable<Json>
          sort_order?: number
        }
        Relationships: []
      }
      thread_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          thread_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "thread_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "thread_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "master_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          font: string
          quantity_control: Database["public"]["Enums"]["quantity_control"]
          theme: Database["public"]["Enums"]["ui_theme"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          font?: string
          quantity_control?: Database["public"]["Enums"]["quantity_control"]
          theme?: Database["public"]["Enums"]["ui_theme"]
          updated_at?: string
          user_id: string
        }
        Update: {
          font?: string
          quantity_control?: Database["public"]["Enums"]["quantity_control"]
          theme?: Database["public"]["Enums"]["ui_theme"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      weapons: {
        Row: {
          category: string
          key: string
          name: string
          note: string
          requirement: string
          skill_key: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          key: string
          name: string
          note?: string
          requirement?: string
          skill_key?: string | null
          sort_order?: number
        }
        Update: {
          category?: string
          key?: string
          name?: string
          note?: string
          requirement?: string
          skill_key?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "weapons_skill_key_fkey"
            columns: ["skill_key"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["key"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_campaign: {
        Args: { p_description?: string; p_name: string }
        Returns: string
      }
      decide_join_request: {
        Args: { p_accept: boolean; p_request_id: string }
        Returns: undefined
      }
      dismiss_master_edits: { Args: { p_ids: string[] }; Returns: undefined }
      invite_info: {
        Args: { p_invite_id: string }
        Returns: {
          campaign_id: string
          campaign_name: string
          is_member: boolean
          request_status: Database["public"]["Enums"]["join_request_status"]
          role: Database["public"]["Enums"]["member_role"]
          status: string
        }[]
      }
      request_to_join: { Args: { p_invite_id: string }; Returns: undefined }
    }
    Enums: {
      attribute_key:
        | "abilita"
        | "costituzione"
        | "intelligenza"
        | "riflessi"
        | "freddezza"
        | "fascino"
      class_kind: "class" | "career"
      die_kind: "d20" | "d4" | "coin" | "d6" | "d8" | "d10" | "d12" | "d100"
      edit_action: "insert" | "update" | "delete"
      edit_target:
        | "character"
        | "class"
        | "attribute"
        | "resource"
        | "skill"
        | "power"
        | "item"
        | "item_category"
        | "xp"
      item_section: "equipment" | "consumable" | "misc"
      item_sort: "custom" | "name" | "type" | "quantity" | "charges"
      join_request_status: "pending" | "accepted" | "rejected"
      journal_kind:
        | "prayer"
        | "note"
        | "todo"
        | "purchase"
        | "communication"
        | "conversation"
        | "story"
        | "lore"
        | "npc"
      journal_visibility: "private" | "master"
      member_role: "player" | "master"
      power_kind: "miracle" | "spell" | "mental"
      power_sort: "custom" | "name" | "level" | "cost" | "cast_time"
      quantity_control: "pill" | "hover" | "spin" | "scrub"
      roll_outcome: "success" | "failure" | "critical_failure"
      skill_sort: "custom" | "name" | "level"
      sort_direction: "asc" | "desc"
      thread_status: "open" | "answered" | "closed"
      thread_target:
        | "character"
        | "attribute"
        | "skill"
        | "power"
        | "item"
        | "journal"
      ui_theme: "light" | "dark"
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
  public: {
    Enums: {
      attribute_key: [
        "abilita",
        "costituzione",
        "intelligenza",
        "riflessi",
        "freddezza",
        "fascino",
      ],
      class_kind: ["class", "career"],
      die_kind: ["d20", "d4", "coin", "d6", "d8", "d10", "d12", "d100"],
      edit_action: ["insert", "update", "delete"],
      edit_target: [
        "character",
        "class",
        "attribute",
        "resource",
        "skill",
        "power",
        "item",
        "item_category",
        "xp",
      ],
      item_section: ["equipment", "consumable", "misc"],
      item_sort: ["custom", "name", "type", "quantity", "charges"],
      join_request_status: ["pending", "accepted", "rejected"],
      journal_kind: [
        "prayer",
        "note",
        "todo",
        "purchase",
        "communication",
        "conversation",
        "story",
        "lore",
        "npc",
      ],
      journal_visibility: ["private", "master"],
      member_role: ["player", "master"],
      power_kind: ["miracle", "spell", "mental"],
      power_sort: ["custom", "name", "level", "cost", "cast_time"],
      quantity_control: ["pill", "hover", "spin", "scrub"],
      roll_outcome: ["success", "failure", "critical_failure"],
      skill_sort: ["custom", "name", "level"],
      sort_direction: ["asc", "desc"],
      thread_status: ["open", "answered", "closed"],
      thread_target: [
        "character",
        "attribute",
        "skill",
        "power",
        "item",
        "journal",
      ],
      ui_theme: ["light", "dark"],
    },
  },
} as const
