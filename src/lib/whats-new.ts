export interface WhatsNew {
  // Change it to show the banner again, once, to everyone.
  id: string
  items: { title: string; text: string }[]
}

// What members see when they open the app after a release. Replace the items at
// each release, and leave out what only admins can see.
export const WHATS_NEW: WhatsNew = {
  id: '2026-12-16',
  items: [
    {
      title: 'Un solo voto',
      text: 'Niente più categorie: dai un voto unico da 0 a 10. Apri l’evento, scegli il voto e tocca Salva voto. Può votare solo chi c’era: se manchi dalla lista, tocca Partecipo.',
    },
    {
      title: 'Classifica più giusta',
      text: 'Gli zero di chi non era alla serata non contano più nella media. Chi non vota non la cambia.',
    },
    {
      title: 'Condividi su WhatsApp',
      text: 'Nell’evento tocca Condividi per mandarlo al gruppo. Quando crei una votazione o confermi la data, l’app te lo propone da sola.',
    },
    {
      title: 'Aggiungi al calendario',
      text: 'Nei prossimi eventi c’è Aggiungi al calendario: funziona con Google, Apple e Outlook.',
    },
    {
      title: 'Turni',
      text: 'In arrivo: ogni mese toccherà a una persona creare la votazione. In alto nella pagina Eventi vedrai a chi tocca e chi viene dopo.',
    },
    {
      title: 'Nome delle pizzerie',
      text: 'Nome e indirizzo arrivano da Google. Se il nome manca lo scrivi tu, e puoi correggerlo dopo con Modifica pizzeria.',
    },
    {
      title: 'La tua foto',
      text: 'Vai in Profilo e tocca Cambia foto. Resta la tua anche quando rifai l’accesso.',
    },
    {
      title: 'Avvio più veloce',
      text: 'Al posto della schermata scura vedi subito Pizzoni. Quando esce una versione nuova compare un avviso: tocca Aggiorna.',
    },
    {
      title: 'Feedback più ordinati',
      text: 'I più urgenti stanno in alto e quelli già fatti spariscono dalla lista: li trovi sotto Fatti. Scrivi pure le tue idee!',
    },
  ],
}
