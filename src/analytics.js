// Mesure d'audience : Vercel Analytics pour le trafic, PostHog pour le produit.
//
// Trois règles tenues ici.
//
// Aucune clé dans le dépôt : tout passe par des variables d'environnement Vite. La
// clé de projet PostHog est publique par construction — elle ne sert qu'à envoyer
// des événements, jamais à en lire — mais elle reste un réglage de déploiement.
//
// Pas de bannière de consentement, parce qu'il n'y a rien à consentir : PostHog
// tourne sans cookie ni stockage local (`persistence: "memory"`), donc la mesure
// est anonyme et agrégée et personne n'est suivi d'une visite à l'autre. Aucun
// profil n'est créé, l'enregistrement de session est explicitement coupé, et
// Vercel Analytics est sans cookie par construction. Un carnet de voyage sans
// compte ni panier n'a aucune raison d'en demander plus.
//
// Et la mesure ne pèse pas sur le chargement : `posthog-js` fait plus de 200 ko,
// soit un tiers du bundle. Il est donc importé à la demande, dans son propre
// morceau, et seulement quand une clé existe.

const key = import.meta.env.VITE_POSTHOG_KEY;

// Cloud européen par défaut. À basculer sur `https://us.i.posthog.com` si le
// projet PostHog vit aux États-Unis : sinon les événements partent dans le vide,
// sans erreur visible.
const host = import.meta.env.VITE_POSTHOG_HOST ?? "https://eu.i.posthog.com";

// Sans clé — développement local, fork, déploiement sans mesure — rien ne démarre
// et `track` reste muet. L'app doit tourner entièrement sans la mesure, et le
// développement ne doit pas polluer les chiffres de production.
const enabled = Boolean(key) && import.meta.env.PROD;

let client = null;
let loading = null;
// Ce qui s'est produit avant la fin du chargement du client attend ici plutôt
// que de se perdre.
const pending = [];

export function startAnalytics() {
  if (!enabled || loading) return;
  loading = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        defaults: "2026-06-25",
        persistence: "memory",
        person_profiles: "identified_only",
        disable_session_recording: true,
      });
      client = posthog;
      for (const [event, properties] of pending) posthog.capture(event, properties);
      pending.length = 0;
    })
    .catch(() => {
      // Bloqueur de traceurs, réseau coupé : la mesure échoue, l'app continue.
    });
}

// Les quelques moments qui disent si le produit fonctionne — composer un
// itinéraire, ouvrir une ville, lire un chapitre. Le reste (clics, pages) est
// déjà couvert par la capture automatique : inutile de le doubler à la main.
export function track(event, properties) {
  if (!enabled) return;
  if (client) client.capture(event, properties);
  else pending.push([event, properties]);
}
