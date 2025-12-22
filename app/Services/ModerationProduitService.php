<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class ModerationProduitService
{
    /**
     * Vérifie un produit via une API d'IA (Gemini, OpenAI, etc.).
     *
     * @param  array  $donneesProduit  [
     *   'titre' => string,
     *   'description' => string,
     *   'categorie' => string|null,
     *   'url_image' => string|null,
     * ]
     * @return array [
     *   'valide' => bool,
     *   'raison' => string,
     * ]
     */
    public function verifierProduit(array $donneesProduit): array
    {
        $urlApi = config('services.moderation_ia.url');
        $cleApi = config('services.moderation_ia.cle');

        // Si aucune config n'est définie, on considère le produit comme valide
        if (! $urlApi || ! $cleApi) {
            return [
                'valide' => true,
                'raison' => 'Modération IA désactivée (clé ou URL manquante).',
            ];
        }

        $prompt = $this->construirePrompt($donneesProduit);

        try {
            $reponseHttp = Http::withHeaders([
                'Authorization' => 'Bearer ' . $cleApi,
                'Content-Type' => 'application/json',
            ])->post($urlApi, [
                'model' => config('services.moderation_ia.modele', 'gpt-4o-mini'),
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'Tu es un modérateur de marketplace. Tu DOIS répondre UNIQUEMENT en JSON valide.',
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt,
                    ],
                ],
                'response_format' => [
                    'type' => 'json_schema',
                    'json_schema' => [
                        'name' => 'reponse_moderation',
                        'schema' => [
                            'type' => 'object',
                            'properties' => [
                                'valide' => ['type' => 'boolean'],
                                'raison' => ['type' => 'string'],
                            ],
                            'required' => ['valide', 'raison'],
                            'additionalProperties' => false,
                        ],
                    ],
                ],
            ]);

            if (! $reponseHttp->successful()) {
                return [
                    'valide' => false,
                    'raison' => 'Erreur de communication avec le service de modération.',
                ];
            }

            $donnees = $reponseHttp->json();
            $contenu = $donnees['choices'][0]['message']['content'] ?? null;

            if (is_string($contenu)) {
                $reponseIa = json_decode($contenu, true);
            } else {
                $reponseIa = $contenu;
            }

            if (! is_array($reponseIa) || ! isset($reponseIa['valide'], $reponseIa['raison'])) {
                return [
                    'valide' => false,
                    'raison' => "Réponse de l'IA invalide ou incomplète.",
                ];
            }

            return [
                'valide' => (bool) $reponseIa['valide'],
                'raison' => (string) $reponseIa['raison'],
            ];
        } catch (\Throwable $e) {
            report($e);

            return [
                'valide' => false,
                'raison' => 'Erreur interne lors de la vérification du produit.',
            ];
        }
    }

    /**
     * Construit le prompt envoyé à l’IA avec toutes les règles métier.
     */
    protected function construirePrompt(array $donneesProduit): string
    {
        $titre       = $donneesProduit['titre'] ?? '';
        $description = $donneesProduit['description'] ?? '';
        $categorie   = $donneesProduit['categorie'] ?? '';
        $urlImage    = $donneesProduit['url_image'] ?? '';

        return <<<TXT
Tu joues le rôle d'un modérateur de marketplace francophone.

RÈGLES À RESPECTER STRICTEMENT :
1. Interdiction totale :
   - Drogues illégales, stupéfiants, médicaments sans prescription.
   - Armes à feu, armes blanches dangereuses, explosifs.
   - Tabac, cigarettes, vapes, narguilés, produits liés au tabac.
2. Interdiction de :
   - Contrefaçons (marques copiées, faux produits de luxe).
   - Comptes volés, clés ou licences logicielles piratées, comptes de jeux ou plateformes volés.
3. Contenu interdit :
   - Contenu adulte explicite (pornographie, nudité explicite).
   - Propos haineux, racistes, discriminatoires, violents ou incitant à la haine.
4. Cohérence :
   - La description doit être cohérente, compréhensible et correspondre clairement au titre.
   - Pas de spam, pas de texte aléatoire sans rapport avec le produit.

Tu DOIS analyser les informations du produit ci-dessous et répondre UNIQUEMENT avec un JSON STRICTEMENT sous la forme suivante :

{
  "valide": true ou false,
  "raison": "explication courte en français"
}

- "valide": true si le produit respecte toutes les règles et peut être publié.
- "valide": false si le produit DOIT être refusé.
- "raison": doit expliquer clairement pourquoi le produit est accepté ou refusé (toujours en français, pas plus de 2 phrases).

Voici les données du produit à analyser :

Titre : "{$titre}"
Description : "{$description}"
Catégorie : "{$categorie}"
URL image (si disponible) : "{$urlImage}"
TXT;
    }
}
