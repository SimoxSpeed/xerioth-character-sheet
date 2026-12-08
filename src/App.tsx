import { createRoutesFromElements, Outlet, Route } from 'react-router'
import { ConfirmProvider } from './components/ConfirmDialog'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/Toast'
import { UnsavedChangesProvider } from './components/UnsavedChangesProvider'
import { AuthProvider } from './features/auth/AuthProvider'
import { LoginPage } from './features/auth/LoginPage'
import { InvitePage } from './features/campaigns/InvitePage'
import { NewCampaignPage } from './features/campaigns/NewCampaignPage'
import { RequireAuth } from './features/auth/RequireAuth'
import { CatalogGate } from './features/catalog/CatalogGate'
import { HomePage } from './features/characters/HomePage'
import { NewCharacterPage } from './features/characters/create/NewCharacterPage'
import { CharacterSheetPage } from './features/characters/sheet/CharacterSheetPage'
import { PrivacyPage } from './features/legal/PrivacyPage'
import { MasterPanelPage } from './features/master/MasterPanelPage'
import { SettingsGate } from './features/settings/SettingsGate'
import { SettingsPage } from './features/settings/SettingsPage'

/** Radice di tutte le pagine: accesso, messaggi, conferme e modifiche non salvate. */
function Root() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ConfirmProvider>
          <UnsavedChangesProvider>
            <Outlet />
          </UnsavedChangesProvider>
        </ConfirmProvider>
      </ToastProvider>
    </AuthProvider>
  )
}

export const routes = createRoutesFromElements(
  <Route element={<Root />}>
    <Route path="/accesso" element={<LoginPage />} />
    <Route path="/privacy" element={<PrivacyPage />} />
    <Route
      element={
        <RequireAuth>
          <SettingsGate>
            <CatalogGate>
              <Layout />
            </CatalogGate>
          </SettingsGate>
        </RequireAuth>
      }
    >
      <Route index element={<HomePage />} />
      <Route path="campagne/nuova" element={<NewCampaignPage />} />
      <Route path="campagne/:campaignId/nuovo-personaggio" element={<NewCharacterPage />} />
      <Route path="invito/:inviteId" element={<InvitePage />} />
      <Route path="personaggi/:characterId" element={<CharacterSheetPage />} />
      <Route path="campagne/:campaignId/master" element={<MasterPanelPage />} />
      <Route path="impostazioni" element={<SettingsPage />} />
      <Route path="*" element={<p className="muted">Pagina non trovata.</p>} />
    </Route>
  </Route>,
)
