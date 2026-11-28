import { useMutation, useQuery } from '@tanstack/react-query'
import { supabase, unwrap } from '../../lib/supabase'
import type { Tables } from '../../lib/database.types'
import type { Settings } from './preferences'

export const settingsKeys = {
  mine: (userId: string) => ['settings', userId] as const,
}

type SettingsRow = Pick<Tables<'user_settings'>, 'theme' | 'font' | 'quantity_control'>

const fromRow = (row: SettingsRow): Settings => ({ theme: row.theme, font: row.font, quantityControl: row.quantity_control })

/** Impostazioni salvate nell'account; null se l'utente non ha ancora salvato niente. */
export function useSettingsQuery(userId: string) {
  return useQuery({
    queryKey: settingsKeys.mine(userId),
    queryFn: async (): Promise<Settings | null> => {
      // maybeSingle: senza riga data è null (unwrap la tratterebbe come presente)
      const { data, error } = await supabase
        .from('user_settings')
        .select('theme, font, quantity_control')
        .eq('user_id', userId)
        .maybeSingle()
      if (error) throw new Error(error.message)
      return data ? fromRow(data) : null
    },
    // Le cambia solo questo utente, da qui: non serve rileggerle
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
}

/** Salva tutte le impostazioni (la riga si crea al primo salvataggio). */
export function useSaveSettings(userId: string) {
  return useMutation({
    mutationFn: async (settings: Settings) =>
      unwrap(
        await supabase.from('user_settings').upsert({
          user_id: userId,
          theme: settings.theme,
          font: settings.font,
          quantity_control: settings.quantityControl,
        }),
      ),
  })
}
