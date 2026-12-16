import type { ReactNode } from 'react'
import Nav from '@/components/Nav'

function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass-card space-y-3 p-6">
      <h2 className="text-3xl">{title}</h2>
      <div className="space-y-2 text-sm text-[var(--ink)]">{children}</div>
    </section>
  )
}

export default function GuidaPage() {
  return (
    <div className="app-shell">
      <Nav />
      <main className="page-wrap space-y-6">
        <section className="glass-card p-6">
          <h1 className="page-title">Guida Rapida</h1>
          <p className="page-subtitle mt-2">Come usare Pizzoni senza confusione, passo dopo passo.</p>
        </section>

        <GuideSection title="Dalla Votazione Alla Pizza">
          <p><strong>1. Crea la votazione:</strong> in <strong>Eventi</strong> tocca <strong>Aggiungi</strong> e cerca la pizzeria. Se i turni sono attivi, la crea chi è di turno quel mese.</p>
          <p><strong>2. Avvisa il gruppo:</strong> appena creata, puoi mandarla su WhatsApp. Più tardi c&apos;è sempre <strong>Condividi votazione</strong>.</p>
          <p><strong>3. Segna le tue date:</strong> sul calendario scegli i giorni in cui sei libero. Vedi anche chi non ha ancora votato.</p>
          <p><strong>4. Conferma la data:</strong> lo fa chi ha creato la votazione o un admin. L&apos;evento nasce da solo, con i partecipanti già inseriti.</p>
          <p><strong>5. Orario:</strong> nel dettaglio dell&apos;evento, chi ha confermato la data o un admin imposta l&apos;ora della prenotazione.</p>
          <p><strong>6. Dopo la pizza:</strong> apri l&apos;evento e aggiungi il tuo voto, note e foto.</p>
        </GuideSection>

        <GuideSection title="Cosa Trovi In Ogni Pagina">
          <p><strong>Classifica:</strong> il prossimo evento e le pizzerie ordinate per voto medio.</p>
          <p><strong>Eventi:</strong> a chi tocca scegliere, la votazione aperta, il prossimo evento e tutte le serate passate.</p>
          <p><strong>Dettaglio evento:</strong> partecipa, vota, aggiungi note e foto, <strong>condividi</strong> l&apos;evento e <strong>aggiungilo al calendario</strong>.</p>
          <p><strong>Pizzerie:</strong> tutti i locali, visitati e da visitare. Puoi aggiungerne uno e aprirlo in Google Maps.</p>
          <p><strong>Statistiche:</strong> i Pizzoni a confronto e i record del gruppo.</p>
          <p><strong>Feedback:</strong> scrivi un&apos;idea o un problema. Quelli già realizzati sono sotto <strong>Fatti</strong>.</p>
          <p><strong>Profilo:</strong> cambia il tuo nome e la tua foto.</p>
        </GuideSection>

        <GuideSection title="Come Funziona Il Voto">
          <p>Si dà <strong>un solo voto</strong> per serata, da 0 a 10, anche con i mezzi punti.</p>
          <p>Può votare <strong>solo chi ha partecipato</strong>. Se c&apos;eri ma non puoi votare, tocca <strong>Partecipo</strong> nell&apos;evento.</p>
          <p>Finché non tocchi <strong>Salva voto</strong> non viene salvato nulla. Chi non vota non cambia la media.</p>
          <p>Puoi cambiare il tuo voto quando vuoi. I vecchi voti per categorie valgono con la loro media.</p>
        </GuideSection>

        <GuideSection title="Come Funzionano I Turni">
          <p>Quando sono attivi, ogni mese tocca a una persona: solo lei può creare la votazione, oltre agli admin.</p>
          <p>In alto nella pagina <strong>Eventi</strong> vedi a chi tocca ora e chi viene dopo.</p>
          <p>Se qualcuno salta il suo mese, il turno passa al successivo. Finito il giro, si ricomincia.</p>
        </GuideSection>

        <GuideSection title="Nome E Foto Delle Pizzerie">
          <p>Nome e indirizzo arrivano da Google. Se per un indirizzo non c&apos;è un nome, <strong>scrivilo tu</strong>.</p>
          <p>Il nome si può correggere dopo, con la matita in <strong>Pizzerie</strong> o con <strong>Modifica pizzeria</strong> nell&apos;evento. Può farlo un admin, chi ha aggiunto la pizzeria o chi ha creato l&apos;evento.</p>
          <p>Scegliendo una <strong>foto della serata</strong>, quella diventa la copertina dell&apos;evento. Ce n&apos;è una sola per evento.</p>
        </GuideSection>

        <GuideSection title="Installare Pizzoni Sul Telefono">
          <p>Non è un file da scaricare né un&apos;app da cercare nello store: si aggiunge direttamente dal browser.</p>
          <p><strong>Android (Chrome):</strong> apri Pizzoni, tocca il menu ⋮ in alto a destra e scegli <strong>&quot;Aggiungi a schermata Home&quot;</strong> (a volte compare anche un banner automatico).</p>
          <p><strong>iPhone/iPad:</strong> apri Pizzoni in <strong>Safari</strong>, tocca l&apos;icona di condivisione (il quadrato con la freccia verso l&apos;alto) e scegli <strong>&quot;Aggiungi a Home&quot;</strong>.</p>
          <p><strong>Aggiornamenti:</strong> arrivano da soli. Se compare <strong>Nuova versione disponibile</strong>, tocca <strong>Aggiorna</strong>.</p>
        </GuideSection>

        <GuideSection title="Domande Comuni">
          <p><strong>Non ho votato le date, posso venire lo stesso?</strong> Sì: apri l&apos;evento e tocca <strong>Partecipo</strong>. Può aggiungerti anche un admin.</p>
          <p><strong>Perché non vedo il pulsante Aggiungi in Eventi?</strong> C&apos;è già una votazione aperta, oppure questo mese tocca a un&apos;altra persona.</p>
          <p><strong>Ho sbagliato pizzeria?</strong> Chi ha creato la votazione o l&apos;evento, o un admin, può cambiarla con <strong>Modifica pizzeria</strong>.</p>
          <p><strong>Come entra una persona nuova?</strong> Un admin la invita con la sua email Google, poi accede con Google.</p>
        </GuideSection>

        <GuideSection title="Per Gli Admin">
          <p>Tutto si trova in <strong>Profilo</strong>:</p>
          <p><strong>Membri:</strong> rimuovi chi non partecipa più. Perde l&apos;accesso, ma i suoi voti, foto e presenze restano. Per farlo tornare, invitalo di nuovo.</p>
          <p><strong>Turni:</strong> metti le persone in ordine trascinandole o con le frecce, poi salva. Puoi cambiare l&apos;ordine quando vuoi.</p>
          <p><strong>Inviti in attesa:</strong> invita con l&apos;email Google.</p>
          <p>In <strong>Feedback</strong> puoi dare una priorità a ogni voce e segnarla come fatta.</p>
        </GuideSection>
      </main>
    </div>
  )
}
