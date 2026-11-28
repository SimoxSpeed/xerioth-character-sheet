import { Link, Outlet, useMatch } from 'react-router'
import { useAuth } from '../features/auth/AuthProvider'
import { SettingsIcon } from './icons'
import styles from './Layout.module.less'

export function Layout() {
  const { user, signOut } = useAuth()
  // La scheda personaggio occupa tutta la pagina; Impostazioni ha il pulsante Salva fisso in fondo.
  const isSheet = useMatch('/personaggi/:characterId') !== null
  const isSettings = useMatch('/impostazioni') !== null
  const meta = user?.user_metadata as { display_name?: string; full_name?: string } | undefined
  const name = meta?.display_name || meta?.full_name || user?.email

  return (
    <div className={isSheet || isSettings ? styles.shellFixed : styles.shell}>
      <header className={isSheet ? styles.topbarStatic : styles.topbar}>
        <Link to="/" className={styles.brand}>
          Xerioth
        </Link>
        <nav className={styles.nav}>
          <Link to="/impostazioni" className="btn btn--ghost btn--icon" aria-label="Impostazioni" title="Impostazioni">
            <SettingsIcon aria-hidden />
          </Link>
          <span className={styles.user}>{name}</span>
          <button className="btn btn--ghost btn--small" onClick={signOut}>
            Esci
          </button>
        </nav>
      </header>
      <main className={isSheet ? styles.contentWide : isSettings ? styles.contentFixed : styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
