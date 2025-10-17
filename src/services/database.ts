/**
 * Database services for CRUD operations
 * Schema: website_kag_tiles
 */
import { supabase } from '../lib/supabase'

export interface CRUDResult<T> {
  data: T | null
  error: string | null
}

export interface CRUDListResult<T> {
  data: T[]
  error: string | null
}

class CRUDService<T> {
  constructor(private tableName: string) {}

  async getAll(): Promise<CRUDListResult<T>> {
    const { data, error } = await supabase
      .from(`website_kag_tiles.${this.tableName}`)
      .select('*')
      .order('created_at', { ascending: false })

    return {
      data: data as T[] || [],
      error: error?.message || null
    }
  }

  async getById(id: string): Promise<CRUDResult<T>> {
    const { data, error } = await supabase
      .from(`website_kag_tiles.${this.tableName}`)
      .select('*')
      .eq('id', id)
      .maybeSingle()

    return {
      data: data as T || null,
      error: error?.message || null
    }
  }

  async create(item: Partial<T>): Promise<CRUDResult<T>> {
    const { data, error } = await supabase
      .from(`website_kag_tiles.${this.tableName}`)
      .insert([item])
      .select()
      .maybeSingle()

    return {
      data: data as T || null,
      error: error?.message || null
    }
  }

  async update(id: string, item: Partial<T>): Promise<CRUDResult<T>> {
    const { data, error } = await supabase
      .from(`website_kag_tiles.${this.tableName}`)
      .update({ ...item, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .maybeSingle()

    return {
      data: data as T || null,
      error: error?.message || null
    }
  }

  async delete(id: string): Promise<{ error: string | null }> {
    const { error } = await supabase
      .from(`website_kag_tiles.${this.tableName}`)
      .delete()
      .eq('id', id)

    return { error: error?.message || null }
  }
}

// Service instances
export const usersService = new CRUDService('users')
export const leadsService = new CRUDService('leads')
export const postsService = new CRUDService('posts')
export const pagesService = new CRUDService('pages')
