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
    { title: 'Voto unico', text: 'un solo voto per serata, e vota solo chi c’era.' },
    { title: 'Condividi', text: 'manda eventi e votazioni su WhatsApp e aggiungili al calendario.' },
    { title: 'La tua foto', text: 'ora puoi caricarla dal Profilo.' },
    { title: 'Più veloce', text: 'l’app si apre subito, senza schermata scura.' },
  ],
}
